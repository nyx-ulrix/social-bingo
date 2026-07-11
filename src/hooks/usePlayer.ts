import { useCallback, useEffect, useState } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import {
  clearCachedPlayer,
  getCachedPlayer,
  setCachedPlayer,
  type CachedPlayer,
} from '../lib/playerStorage'

export type PlayerRegistration = {
  displayName: string
  suballianceNumber: string
}

export function usePlayer() {
  const [player, setPlayer] = useState<CachedPlayer | null>(null)
  const [loading, setLoading] = useState(true)
  const [registering, setRegistering] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setPlayer(getCachedPlayer())
    setLoading(false)
  }, [])

  const register = useCallback(async ({ displayName, suballianceNumber }: PlayerRegistration) => {
    const trimmedName = displayName.trim()
    const trimmedNumber = suballianceNumber.trim()

    if (!trimmedName) {
      setError('Please enter your name.')
      return false
    }

    if (!trimmedNumber) {
      setError('Please enter your suballiance number.')
      return false
    }

    if (!/^\d+$/.test(trimmedNumber)) {
      setError('Suballiance number must contain digits only.')
      return false
    }

    if (!isSupabaseConfigured) {
      setError('Supabase is not configured.')
      return false
    }

    setRegistering(true)
    setError(null)

    const { data: existing, error: lookupError } = await supabase
      .from('players')
      .select('id, display_name, suballiance_number')
      .eq('suballiance_number', trimmedNumber)
      .maybeSingle()

    if (lookupError) {
      setRegistering(false)
      setError(lookupError.message)
      return false
    }

    if (existing) {
      const nameMatches =
        existing.display_name.trim().toLowerCase() === trimmedName.toLowerCase()

      if (!nameMatches) {
        setRegistering(false)
        setError('This suballiance number is registered under a different name.')
        return false
      }

      const cached = {
        id: existing.id,
        display_name: existing.display_name,
        suballiance_number: existing.suballiance_number,
      }
      setCachedPlayer(cached)
      setPlayer(cached)
      setRegistering(false)
      return true
    }

    const { data, error: insertError } = await supabase
      .from('players')
      .insert({
        display_name: trimmedName,
        suballiance_number: trimmedNumber,
      })
      .select('id, display_name, suballiance_number')
      .single()

    setRegistering(false)

    if (insertError || !data) {
      if (insertError?.code === '23505') {
        setError('This suballiance number is already registered.')
        return false
      }
      setError(insertError?.message ?? 'Could not create player.')
      return false
    }

    const cached = {
      id: data.id,
      display_name: data.display_name,
      suballiance_number: data.suballiance_number,
    }
    setCachedPlayer(cached)
    setPlayer(cached)
    return true
  }, [])

  const signOut = useCallback(() => {
    clearCachedPlayer()
    setPlayer(null)
  }, [])

  return { player, loading, registering, error, register, signOut, setError }
}
