import JSZip from 'jszip'
import { getPhotoUrl, isSupabaseConfigured, supabase } from './supabase'
import { buildDownloadPhotoFilename } from './groups'
import { formatDisplayNameForUi } from './format'
import { suballianceNumbersMatch } from './suballianceNumber'
import type { GallerySubmission } from '../types/database'

const GALLERY_SELECT = `
  id,
  player_id,
  tile_id,
  storage_path,
  captured_at,
  players ( display_name, suballiance_number ),
  bingo_tiles ( position, prompt_text )
`

export async function fetchGroupSubmissions(groupNumber: string) {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase is not configured.')
  }

  const { data: players, error: playersError } = await supabase
    .from('players')
    .select('id, suballiance_number')

  if (playersError) throw new Error(playersError.message)

  const playerIds =
    players
      ?.filter((player) => suballianceNumbersMatch(player.suballiance_number, groupNumber))
      .map((player) => player.id) ?? []
  if (playerIds.length === 0) {
    return []
  }

  const { data, error } = await supabase
    .from('submissions')
    .select(GALLERY_SELECT)
    .in('player_id', playerIds)
    .order('captured_at', { ascending: true })

  if (error) throw new Error(error.message)

  return (data ?? []) as GallerySubmission[]
}

export async function downloadGroupPhotos(
  groupNumber: string,
  onProgress?: (current: number, total: number) => void,
) {
  const submissions = await fetchGroupSubmissions(groupNumber)

  if (submissions.length === 0) {
    throw new Error(`No photos found for group ${groupNumber}.`)
  }

  const zip = new JSZip()
  const folder = zip.folder(`group-${groupNumber}`) ?? zip
  const usedNames = new Set<string>()

  for (let index = 0; index < submissions.length; index += 1) {
    const submission = submissions[index]
    const response = await fetch(getPhotoUrl(submission.storage_path))
    if (!response.ok) {
      throw new Error(`Failed to download a photo (${response.status}).`)
    }

    const blob = await response.blob()
    const playerName = formatDisplayNameForUi(submission.players?.display_name ?? 'player')
    const prompt =
      submission.bingo_tiles?.prompt_text ??
      `Tile ${submission.bingo_tiles?.position ?? index + 1}`
    const filename = buildDownloadPhotoFilename(
      playerName,
      prompt,
      submission.id,
      usedNames,
    )

    folder.file(filename, blob)
    onProgress?.(index + 1, submissions.length)
  }

  const content = await zip.generateAsync({ type: 'blob' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(content)
  link.download = `group-${groupNumber}-photos.zip`
  link.click()
  URL.revokeObjectURL(link.href)
}
