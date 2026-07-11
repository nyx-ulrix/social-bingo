import { supabase } from './supabase'
import type { Player } from '../types/database'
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
 * Find a player by suballiance number, treating 01/001/1 as the same group.
 * Matching is done on the website — no database function required.
 */
export async function findPlayerBySuballianceNumber(
  rawNumber: string,
): Promise<PlayerLookup | null> {
  const normalized = normalizeSuballianceNumber(rawNumber)
  const trimmed = rawNumber.trim()

  const exactCandidates = new Set([normalized])
  if (trimmed !== normalized) exactCandidates.add(trimmed)

  for (const candidate of exactCandidates) {
    const { data } = await supabase
      .from('players')
      .select('id, display_name, suballiance_number')
      .eq('suballiance_number', candidate)
      .maybeSingle()

    if (data) return data
  }

  const { data: players, error } = await supabase
    .from('players')
    .select('id, display_name, suballiance_number')

  if (error || !players) return null

  return (
    players.find(
      (player) =>
        isValidSuballianceNumber(player.suballiance_number) &&
        normalizeSuballianceNumber(player.suballiance_number) === normalized,
    ) ?? null
  )
}

export function toCachedSuballianceNumber(rawNumber: string): string {
  return normalizeSuballianceNumber(rawNumber)
}
