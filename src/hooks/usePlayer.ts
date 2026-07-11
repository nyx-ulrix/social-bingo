import { useCallback, useEffect, useState } from 'react'
import { findPlayerById, findPlayerByIdentity, toCachedSuballianceNumber } from '../lib/findPlayer'
import { normalizeDisplayName } from '../lib/normalizeDisplayName'
import {
  clearCachedPlayer,
  getCachedPlayer,
  setCachedPlayer,
  type CachedPlayer,
} from '../lib/playerStorage'
import {
  isValidSuballianceNumber,
  normalizeSuballianceNumber,
} from '../lib/suballianceNumber'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

export type PlayerRegistration = {
  displayName: string
  suballianceNumber: string
}

function toCachedPlayer(
  id: string,
  display_name: string,
  suballiance_number: string,
): CachedPlayer {
  return {
    id,
    display_name: normalizeDisplayName(display_name),
    suballiance_number: toCachedSuballianceNumber(suballiance_number),
  }
}

export function usePlayer() {
  const [player, setPlayer] = useState<CachedPlayer | null>(null)
  const [loading, setLoading] = useState(true)
  const [registering, setRegistering] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function loadPlayer() {
      const cached = getCachedPlayer()

      if (!cached || !isSupabaseConfigured) {
        if (!cancelled) {
          setPlayer(cached)
          setLoading(false)
        }
        return
      }

      const existing = await findPlayerById(cached.id)

      if (cancelled) return

      if (!existing) {
        clearCachedPlayer()
        setPlayer(null)
        setError('Your session expired. Please sign in again with your name and suballiance number.')
        setLoading(false)
        return
      }

      const refreshed = toCachedPlayer(
        existing.id,
        existing.display_name,
        existing.suballiance_number,
      )
      setCachedPlayer(refreshed)
      setPlayer(refreshed)
      setLoading(false)
    }

    loadPlayer()

    return () => {
      cancelled = true
    }
  }, [])

  const register = useCallback(async ({ displayName, suballianceNumber }: PlayerRegistration) => {
    const normalizedName = normalizeDisplayName(displayName)
    const trimmedNumber = suballianceNumber.trim()

    if (!normalizedName) {
      setError('Please enter your name.')
      return false
    }

    if (!trimmedNumber) {
      setError('Please enter your suballiance number.')
      return false
    }

    if (!isValidSuballianceNumber(trimmedNumber)) {
      setError('Suballiance number must contain digits only.')
      return false
    }

    const normalizedNumber = normalizeSuballianceNumber(trimmedNumber)

    if (!isSupabaseConfigured) {
      setError('Supabase is not configured.')
      return false
    }

    setRegistering(true)
    setError(null)

    const existing = await findPlayerByIdentity(displayName, trimmedNumber)

    if (existing) {
      const cached = toCachedPlayer(
        existing.id,
        existing.display_name,
        existing.suballiance_number,
      )
      setCachedPlayer(cached)
      setPlayer(cached)
      setRegistering(false)
      return true
    }

    const { data, error: insertError } = await supabase
      .from('players')
      .insert({
        display_name: normalizedName,
        suballiance_number: normalizedNumber,
      })
      .select('id, display_name, suballiance_number')
      .single()

    if (insertError?.code === '23505') {
      const duplicate = await findPlayerByIdentity(displayName, trimmedNumber)
      if (duplicate) {
        const cached = toCachedPlayer(
          duplicate.id,
          duplicate.display_name,
          duplicate.suballiance_number,
        )
        setCachedPlayer(cached)
        setPlayer(cached)
        setRegistering(false)
        return true
      }
    }

    setRegistering(false)

    if (insertError || !data) {
      setError(insertError?.message ?? 'Could not create player.')
      return false
    }

    const cached = toCachedPlayer(data.id, data.display_name, data.suballiance_number)
    setCachedPlayer(cached)
    setPlayer(cached)
    return true
  }, [])

  const signOut = useCallback(() => {
    clearCachedPlayer()
    setPlayer(null)
    setError(null)
  }, [])

  const invalidateSession = useCallback((message?: string) => {
    clearCachedPlayer()
    setPlayer(null)
    setError(message ?? 'Your session expired. Please sign in again.')
  }, [])

  return { player, loading, registering, error, register, signOut, invalidateSession, setError }
}
