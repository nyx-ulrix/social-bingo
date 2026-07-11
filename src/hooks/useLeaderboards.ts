import { useCallback, useEffect, useState } from 'react'
import { normalizeSuballianceNumber } from '../lib/suballianceNumber'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import type { PlayerScore } from '../types/database'

export type LeaderboardRank = {
  rank: number
  total: number
}

export type Leaderboards = {
  suballiance: LeaderboardRank
  cirrus: LeaderboardRank
}

function sortScores(scores: PlayerScore[]) {
  return [...scores].sort((a, b) => {
    if (b.tiles_completed !== a.tiles_completed) {
      return b.tiles_completed - a.tiles_completed
    }
    const aTime = a.last_submission_at ?? a.joined_at
    const bTime = b.last_submission_at ?? b.joined_at
    return new Date(bTime).getTime() - new Date(aTime).getTime()
  })
}

function rankPlayer(scores: PlayerScore[], playerId: string): LeaderboardRank {
  const sorted = sortScores(scores)
  const index = sorted.findIndex((entry) => entry.player_id === playerId)
  return {
    rank: index === -1 ? sorted.length + 1 : index + 1,
    total: sorted.length,
  }
}

function filterSuballianceScores(scores: PlayerScore[], suballianceNumber: string) {
  const normalized = normalizeSuballianceNumber(suballianceNumber)
  return scores.filter(
    (entry) => normalizeSuballianceNumber(entry.suballiance_number) === normalized,
  )
}

export function useLeaderboards(playerId: string, suballianceNumber: string) {
  const [leaderboards, setLeaderboards] = useState<Leaderboards | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchLeaderboards = useCallback(async () => {
    if (!isSupabaseConfigured || !playerId) {
      setLeaderboards(null)
      setLoading(false)
      return
    }

    setLoading(true)

    const { data, error } = await supabase.from('player_scores').select('*')

    if (error || !data) {
      setLeaderboards(null)
      setLoading(false)
      return
    }

    const suballianceScores = filterSuballianceScores(data, suballianceNumber)

    setLeaderboards({
      suballiance: rankPlayer(suballianceScores, playerId),
      cirrus: rankPlayer(data, playerId),
    })
    setLoading(false)
  }, [playerId, suballianceNumber])

  useEffect(() => {
    fetchLeaderboards()

    if (!isSupabaseConfigured) return

    const channel = supabase
      .channel('leaderboard-updates')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'submissions' },
        () => {
          fetchLeaderboards()
        },
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'players' },
        () => {
          fetchLeaderboards()
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [fetchLeaderboards])

  return { leaderboards, loading, refresh: fetchLeaderboards }
}

export function formatOrdinal(value: number): string {
  const mod100 = value % 100
  if (mod100 >= 11 && mod100 <= 13) return `${value}th`

  switch (value % 10) {
    case 1:
      return `${value}st`
    case 2:
      return `${value}nd`
    case 3:
      return `${value}rd`
    default:
      return `${value}th`
  }
}
