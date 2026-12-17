import { useCallback, useEffect, useMemo, useState } from 'react'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import type { BingoTile, GallerySubmission, PlayerScore } from '../types/database'
import { computePlayerWinStatus, toTimestampedTiles } from '../lib/playerWinStatus'
import { boardLayout } from '../../../src/lib/boardLayout'

export function usePlayerBoard(playerId: string | undefined) {
  const [player, setPlayer] = useState<PlayerScore | null>(null)
  const [tiles, setTiles] = useState<BingoTile[]>([])
  const [submissions, setSubmissions] = useState<GallerySubmission[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured || !playerId) {
      setLoading(false)
      return
    }

    setError(null)

    const [scoreResult, tilesResult, submissionsResult] = await Promise.all([
      supabase.from('player_scores').select('*').eq('player_id', playerId).maybeSingle(),
      supabase.from('bingo_tiles').select('*').order('position'),
      supabase
        .from('submissions')
        .select(`
          id,
          player_id,
          tile_id,
          storage_path,
          captured_at,
          players ( display_name, suballiance_number ),
          bingo_tiles ( position, prompt_text )
        `)
        .eq('player_id', playerId),
    ])

    if (scoreResult.error || tilesResult.error || submissionsResult.error) {
      setError(
        scoreResult.error?.message ??
          tilesResult.error?.message ??
          submissionsResult.error?.message ??
          'Failed to load player board.',
      )
      setLoading(false)
      return
    }

    setPlayer(scoreResult.data)
    setTiles(tilesResult.data ?? [])
    setSubmissions((submissionsResult.data ?? []) as GallerySubmission[])
    setLoading(false)
  }, [playerId])

  useEffect(() => {
    setLoading(true)
    refresh()
  }, [refresh])

  useEffect(() => {
    if (!isSupabaseConfigured || !playerId) return

    const channel = supabase
      .channel(`dashboard-player-${playerId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'submissions',
          filter: `player_id=eq.${playerId}`,
        },
        () => refresh(),
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [playerId, refresh])

  const submissionByTileId = new Map(submissions.map((submission) => [submission.tile_id, submission]))

  // Same seeded order the player sees on their phone.
  const boardTiles = useMemo(() => {
    if (!playerId) return tiles
    const tileById = new Map(tiles.map((tile) => [tile.id, tile]))
    return boardLayout(playerId, tiles).map((tileId) => tileById.get(tileId)!)
  }, [playerId, tiles])

  const winStatus = useMemo(
    () =>
      computePlayerWinStatus(
        toTimestampedTiles(submissions, boardTiles.map((tile) => tile.id)),
      ),
    [submissions, boardTiles],
  )

  return {
    player,
    tiles: boardTiles,
    submissions,
    submissionByTileId,
    winStatus,
    loading,
    error,
    refresh,
  }
}
