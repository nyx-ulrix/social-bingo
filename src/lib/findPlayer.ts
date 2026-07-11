import { supabase } from './supabase'
import type { Player } from '../types/database'
import { normalizeDisplayName } from './normalizeDisplayName'
import { isValidSuballianceNumber, normalizeSuballianceNumber } from './suballianceNumber'

type PlayerLookup = Pick<Player, 'id' | 'display_name' | 'suballiance_number'>

export async function findPlayerById(id: string): Promise<PlayerLookup | null> {
  const { data, error } = await supabase
    .from('players')
    .select('id, display_name, suballiance_number')
    .eq('id', id)
    .maybeSingle()

  if (error || !data) return null

  return data
}

/**
 * Find a player by name + suballiance number.
 * Multiple people can share a suballiance; each name gets its own board.
 */
export async function findPlayerByIdentity(
  displayName: string,
  rawNumber: string,
): Promise<PlayerLookup | null> {
  const normalizedName = normalizeDisplayName(displayName)
  const normalizedNumber = normalizeSuballianceNumber(rawNumber)
  const trimmedNumber = rawNumber.trim()

  const numberCandidates = new Set([normalizedNumber])
  if (trimmedNumber !== normalizedNumber) numberCandidates.add(trimmedNumber)

  for (const candidate of numberCandidates) {
    const { data } = await supabase
      .from('players')
      .select('id, display_name, suballiance_number')
      .eq('display_name', normalizedName)
      .eq('suballiance_number', candidate)
      .maybeSingle()

    if (data) return data
  }

  const { data: players, error } = await supabase
    .from('players')
    .select('id, display_name, suballiance_number')
    .eq('display_name', normalizedName)

  if (error || !players) return null

  return (
    players.find(
      (player) =>
        isValidSuballianceNumber(player.suballiance_number) &&
        normalizeSuballianceNumber(player.suballiance_number) === normalizedNumber,
    ) ?? null
  )
}

export function toCachedSuballianceNumber(rawNumber: string): string {
  return normalizeSuballianceNumber(rawNumber)
}
