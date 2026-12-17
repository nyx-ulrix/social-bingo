import type { EnrichedPlayerScore } from '../hooks/useScoreboard'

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

/** Winners first by earliest win time; non-winners by score. */
export function sortScoreboardRows(rows: EnrichedPlayerScore[]) {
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
