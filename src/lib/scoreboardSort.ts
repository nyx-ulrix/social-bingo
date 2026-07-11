import { normalizeSuballianceNumber } from './suballianceNumber'
import type { EnrichedPlayerScore } from '../hooks/useScoreboard'

export type ScoreboardSort = 'default' | 'group'

function compareWinTime(a: EnrichedPlayerScore, b: EnrichedPlayerScore) {
  if (a.wonAt && b.wonAt) return a.wonAt.localeCompare(b.wonAt)
  if (a.wonAt) return -1
  if (b.wonAt) return 1
  return 0
}

function compareScore(a: EnrichedPlayerScore, b: EnrichedPlayerScore) {
  if (b.tiles_completed !== a.tiles_completed) return b.tiles_completed - a.tiles_completed
  return (b.last_submission_at ?? '').localeCompare(a.last_submission_at ?? '')
}

/** Winners first by earliest win time; non-winners by score. Win time beats score. */
export function sortScoreboardRows(rows: EnrichedPlayerScore[], sortMode: ScoreboardSort) {
  if (sortMode === 'group') {
    return [...rows].sort((a, b) => {
      if (a.hasWon !== b.hasWon) return a.hasWon ? -1 : 1

      if (a.hasWon && b.hasWon) {
        const winCompare = compareWinTime(a, b)
        if (winCompare !== 0) return winCompare
      }

      const groupCompare = normalizeSuballianceNumber(a.suballiance_number).localeCompare(
        normalizeSuballianceNumber(b.suballiance_number),
        undefined,
        { numeric: true },
      )
      if (groupCompare !== 0) return groupCompare

      if (a.hasWon && b.hasWon) return compareScore(a, b)
      return compareScore(a, b)
    })
  }

  return [...rows].sort((a, b) => {
    if (a.hasWon !== b.hasWon) return a.hasWon ? -1 : 1

    if (a.hasWon && b.hasWon) {
      const winCompare = compareWinTime(a, b)
      if (winCompare !== 0) return winCompare
    }

    return compareScore(a, b)
  })
}

export function sortWinners(rows: EnrichedPlayerScore[]) {
  return [...rows]
    .filter((row) => row.hasWon)
    .sort((a, b) => {
      const winCompare = compareWinTime(a, b)
      if (winCompare !== 0) return winCompare
      return compareScore(a, b)
    })
}
