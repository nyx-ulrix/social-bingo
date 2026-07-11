import { useEffect, useState } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import type { BingoTile } from '../types/database'

export function useBingoTiles() {
  const [tiles, setTiles] = useState<BingoTile[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false)
      return
    }

    let cancelled = false

    async function fetchTiles() {
      setLoading(true)
      setError(null)

      const { data, error: fetchError } = await supabase
        .from('bingo_tiles')
        .select('*')
        .eq('is_active', true)
        .order('position', { ascending: true })

      if (cancelled) return

      if (fetchError) {
        setError(fetchError.message)
        setTiles([])
      } else {
        setTiles(data ?? [])
      }

      setLoading(false)
    }

    fetchTiles()

    return () => {
      cancelled = true
    }
  }, [])

  return { tiles, loading, error }
}
