import { useCallback, useEffect, useMemo, useState } from 'react'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import { sortGroupNumbers, suballianceNumbersMatch } from '../lib/groups'
import { getWinStatusForPlayer } from '../lib/playerWinStatus'
import { usePlayerWinMap } from './usePlayerWinMap'
import type { GallerySubmission, Player } from '../types/database'

export type GalleryFilters = {
  groupNumber: string
  playerId: string
  tilePosition: string
  sort: 'newest' | 'oldest'
  winnersOnly: boolean
}

const GALLERY_SELECT = `
  id,
  player_id,
  tile_id,
  storage_path,
  captured_at,
  players ( display_name, suballiance_number ),
  bingo_tiles ( position, prompt_text )
`

export function useGallery(filters: GalleryFilters) {
  const [submissions, setSubmissions] = useState<GallerySubmission[]>([])
  const [players, setPlayers] = useState<Pick<Player, 'id' | 'display_name' | 'suballiance_number'>[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { winMap } = usePlayerWinMap()

  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setSubmissions([])
      setLoading(false)
      setError('Supabase is not configured.')
      return
    }

    setError(null)

    const groupPlayerIds = filters.groupNumber
      ? players
          .filter((player) => suballianceNumbersMatch(player.suballiance_number, filters.groupNumber))
          .map((player) => player.id)
      : null

    if (filters.groupNumber && groupPlayerIds?.length === 0) {
      setSubmissions([])
      setLoading(false)
      return
    }

    let query = supabase
      .from('submissions')
      .select(GALLERY_SELECT)
      .order('captured_at', { ascending: filters.sort === 'oldest' })

    if (filters.playerId) {
      query = query.eq('player_id', filters.playerId)
    } else if (groupPlayerIds) {
      query = query.in('player_id', groupPlayerIds)
    }

    const { data, error: fetchError } = await query

    if (fetchError) {
      setError(fetchError.message)
      setSubmissions([])
      setLoading(false)
      return
    }

    let rows = (data ?? []) as GallerySubmission[]

    if (filters.tilePosition) {
      const position = Number(filters.tilePosition)
      rows = rows.filter((row) => row.bingo_tiles?.position === position)
    }

    if (filters.winnersOnly) {
      rows = rows.filter((row) => getWinStatusForPlayer(winMap, row.player_id).hasWon)
    }

    setSubmissions(rows)
    setLoading(false)
  }, [
    filters.groupNumber,
    filters.playerId,
    filters.tilePosition,
    filters.sort,
    filters.winnersOnly,
    players,
    winMap,
  ])

  const fetchPlayers = useCallback(async () => {
    if (!isSupabaseConfigured) return

    const { data } = await supabase
      .from('players')
      .select('id, display_name, suballiance_number')
      .order('suballiance_number')

    setPlayers(data ?? [])
  }, [])

  useEffect(() => {
    fetchPlayers()
  }, [fetchPlayers])

  useEffect(() => {
    setLoading(true)
    refresh()
  }, [refresh])

  useEffect(() => {
    if (!isSupabaseConfigured) return

    const channel = supabase
      .channel('dashboard-gallery')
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

  const tileOptions = useMemo(
    () => Array.from({ length: 25 }, (_, index) => index + 1),
    [],
  )

  const groupNumbers = useMemo(
    () => sortGroupNumbers(players.map((player) => player.suballiance_number)),
    [players],
  )

  const playersInGroup = useMemo(() => {
    if (!filters.groupNumber) return players
    return players.filter((player) =>
      suballianceNumbersMatch(player.suballiance_number, filters.groupNumber),
    )
  }, [filters.groupNumber, players])

  return { submissions, players, playersInGroup, groupNumbers, tileOptions, loading, error, refresh }
}
