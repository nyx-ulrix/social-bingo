import { useCallback, useEffect, useState } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import type { Submission } from '../types/database'

export function useSubmissions(playerId: string | null) {
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchSubmissions = useCallback(async () => {
    if (!isSupabaseConfigured || !playerId) {
      setSubmissions([])
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    const { data, error: fetchError } = await supabase
      .from('submissions')
      .select('*')
      .eq('player_id', playerId)
      .order('captured_at', { ascending: false })

    if (fetchError) {
      setError(fetchError.message)
      setSubmissions([])
    } else {
      setSubmissions(data ?? [])
    }

    setLoading(false)
  }, [playerId])

  useEffect(() => {
    if (!isSupabaseConfigured || !playerId) {
      setLoading(false)
      return
    }

    fetchSubmissions()

    const channel = supabase
      .channel(`submissions-${playerId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'submissions',
          filter: `player_id=eq.${playerId}`,
        },
        () => {
          fetchSubmissions()
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [fetchSubmissions, playerId])

  const completedTileIds = new Set(submissions.map((s) => s.tile_id))

  const getSubmissionForTile = (tileId: string) =>
    submissions.find((s) => s.tile_id === tileId)

  const getPhotoUrl = (storagePath: string) => {
    const { data } = supabase.storage.from('submissions').getPublicUrl(storagePath)
    return data.publicUrl
  }

  return {
    submissions,
    completedTileIds,
    loading,
    error,
    refresh: fetchSubmissions,
    getSubmissionForTile,
    getPhotoUrl,
  }
}
