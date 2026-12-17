import { useCallback, useEffect, useState } from 'react'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import { fetchPlayerWinMap, type PlayerWinStatus } from '../lib/playerWinStatus'

export function usePlayerWinMap() {
  const [winMap, setWinMap] = useState<Map<string, PlayerWinStatus>>(new Map())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setWinMap(new Map())
      setLoading(false)
      return
    }

    setError(null)

    try {
      const map = await fetchPlayerWinMap()
      setWinMap(map)
    } catch (fetchError) {
      setError(fetchError instanceof Error ? fetchError.message : 'Failed to load win status.')
      setWinMap(new Map())
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    refresh()

    if (!isSupabaseConfigured) return

    const channel = supabase
      .channel('dashboard-wins')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'submissions' },
        () => refresh(),
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [refresh])

  return { winMap, loading, error, refresh }
}
