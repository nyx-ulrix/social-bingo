import { normalizeDisplayName } from './normalizeDisplayName'
import { normalizeSuballianceNumber } from './suballianceNumber'

export const PLAYER_ID_KEY = 'social_bingo_player_id'
export const PLAYER_NAME_KEY = 'social_bingo_player_name'
export const PLAYER_SUBALLIANCE_KEY = 'social_bingo_suballiance_number'

export type CachedPlayer = {
  id: string
  display_name: string
  suballiance_number: string
}

export function getCachedPlayer(): CachedPlayer | null {
  const id = localStorage.getItem(PLAYER_ID_KEY)
  const display_name = localStorage.getItem(PLAYER_NAME_KEY)
  const suballiance_number = localStorage.getItem(PLAYER_SUBALLIANCE_KEY)

  if (!id || !display_name || !suballiance_number) return null

  return {
    id,
    display_name: normalizeDisplayName(display_name),
    suballiance_number: normalizeSuballianceNumber(suballiance_number),
  }
}

export function setCachedPlayer(player: CachedPlayer) {
  localStorage.setItem(PLAYER_ID_KEY, player.id)
  localStorage.setItem(PLAYER_NAME_KEY, normalizeDisplayName(player.display_name))
  localStorage.setItem(
    PLAYER_SUBALLIANCE_KEY,
    normalizeSuballianceNumber(player.suballiance_number),
  )
}

export function clearCachedPlayer() {
  localStorage.removeItem(PLAYER_ID_KEY)
  localStorage.removeItem(PLAYER_NAME_KEY)
  localStorage.removeItem(PLAYER_SUBALLIANCE_KEY)
}
