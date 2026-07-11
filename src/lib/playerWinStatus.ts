import {
  describeWinType,
  findWinningLines,
  getWinningPositions,
  hasBingo,
} from './bingoWin'
import { isSupabaseConfigured, supabase } from './supabase'

export type TimestampedTile = {
  position: number
  captured_at: string
}

export type PlayerWinStatus = {
  hasWon: boolean
  wonAt: string | null
  winningLines: number[][]
  winningPositions: Set<number>
  winDescription: string | null
}

const EMPTY_WIN_STATUS: PlayerWinStatus = {
  hasWon: false,
  wonAt: null,
  winningLines: [],
  winningPositions: new Set(),
  winDescription: null,
}

function latestCaptureInLine(line: number[], positionToTime: Map<number, string>) {
  return line
    .map((position) => positionToTime.get(position))
    .filter((value): value is string => Boolean(value))
    .sort()
    .at(-1)!
}

export function computePlayerWinStatus(submissions: TimestampedTile[]): PlayerWinStatus {
  const positionToTime = new Map<number, string>()

  for (const submission of submissions) {
    positionToTime.set(submission.position, submission.captured_at)
  }

  const completed = new Set(positionToTime.keys())
  const winningLines = findWinningLines(completed)

  if (!hasBingo(completed)) {
    return EMPTY_WIN_STATUS
  }

  let wonAt: string | null = null
  let earliestWinLine = winningLines[0]

  for (const line of winningLines) {
    const lineCompletedAt = latestCaptureInLine(line, positionToTime)
    if (wonAt === null || lineCompletedAt < wonAt) {
      wonAt = lineCompletedAt
      earliestWinLine = line
    }
  }

  return {
    hasWon: true,
    wonAt,
    winningLines,
    winningPositions: getWinningPositions(winningLines),
    winDescription: describeWinType(earliestWinLine),
  }
}

/** @deprecated Use computePlayerWinStatus with timestamps when available. */
export function getPlayerWinStatus(completedPositions: number[]): PlayerWinStatus {
  const positionSet = new Set(completedPositions)
  const winningLines = findWinningLines(positionSet)

  return {
    hasWon: hasBingo(positionSet),
    wonAt: null,
    winningLines,
    winningPositions: getWinningPositions(winningLines),
    winDescription: winningLines.length > 0 ? describeWinType(winningLines[0]) : null,
  }
}

export function getWinStatusForPlayer(
  winMap: Map<string, PlayerWinStatus>,
  playerId: string,
): PlayerWinStatus {
  return winMap.get(playerId) ?? EMPTY_WIN_STATUS
}

export async function fetchPlayerWinMap(): Promise<Map<string, PlayerWinStatus>> {
  if (!isSupabaseConfigured) {
    return new Map()
  }

  const { data, error } = await supabase
    .from('submissions')
    .select('player_id, captured_at, bingo_tiles ( position )')

  if (error) {
    throw new Error(error.message)
  }

  const submissionsByPlayer = new Map<string, TimestampedTile[]>()

  for (const row of data ?? []) {
    const tile = row.bingo_tiles as { position: number } | null
    const position = tile?.position
    if (position == null) continue

    const existing = submissionsByPlayer.get(row.player_id) ?? []
    existing.push({ position, captured_at: row.captured_at })
    submissionsByPlayer.set(row.player_id, existing)
  }

  const winMap = new Map<string, PlayerWinStatus>()
  for (const [playerId, submissions] of submissionsByPlayer) {
    winMap.set(playerId, computePlayerWinStatus(submissions))
  }

  return winMap
}

export function submissionsToTimestampedTiles(
  submissions: Array<{ captured_at: string; bingo_tiles: { position: number } | null }>,
): TimestampedTile[] {
  return submissions
    .map((submission) => {
      const position = submission.bingo_tiles?.position
      if (position == null) return null
      return { position, captured_at: submission.captured_at }
    })
    .filter((value): value is TimestampedTile => value != null)
}
