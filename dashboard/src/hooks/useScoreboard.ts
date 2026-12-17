import { useCallback, useEffect, useState } from 'react'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import type { PlayerScore } from '../types/database'
import {
  getWinStatusForPlayer,
  type PlayerWinStatus,
} from '../lib/playerWinStatus'
import { usePlayerWinMap } from './usePlayerWinMap'

export type EnrichedPlayerScore = PlayerScore & PlayerWinStatus

export function useScoreboard() {
  const [scores, setScores] = useState<PlayerScore[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { winMap, loading: winsLoading } = usePlayerWinMap()

  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setScores([])
      setLoading(false)
      setError('Supabase is not configured.')
      return
    }

    setError(null)

    const { data, error: fetchError } = await supabase
      .from('player_scores')
      .select('*')
      .order('tiles_completed', { ascending: false })
      .order('last_submission_at', { ascending: false, nullsFirst: false })

    if (fetchError) {
      setError(fetchError.message)
      setScores([])
    } else {
      setScores(data ?? [])
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    refresh()

    if (!isSupabaseConfigured) return

    const channel = supabase
      .channel('dashboard-scores')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'submissions' },
        () => refresh(),
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'players' },
        () => refresh(),
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [refresh])

  const enrichedScores: EnrichedPlayerScore[] = scores.map((score) => ({
    ...score,
    ...getWinStatusForPlayer(winMap, score.player_id),
  }))

  return {
    scores: enrichedScores,
    loading: loading || winsLoading,
    error,
    refresh,
  }
}
