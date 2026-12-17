import {
  describeWinType,
  findWinningLines,
  getWinningPositions,
  hasBingo,
} from './bingoWin'
import { boardLayout } from '../../../src/lib/boardLayout'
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

  const [tilesResult, submissionsResult] = await Promise.all([
    supabase.from('bingo_tiles').select('id, position'),
    supabase.from('submissions').select('player_id, tile_id, captured_at'),
  ])

  const error = tilesResult.error ?? submissionsResult.error
  if (error) {
    throw new Error(error.message)
  }

  const tiles = tilesResult.data ?? []
  const submissionsByPlayer = new Map<string, Array<{ tile_id: string; captured_at: string }>>()

  for (const row of submissionsResult.data ?? []) {
    const existing = submissionsByPlayer.get(row.player_id) ?? []
    existing.push(row)
    submissionsByPlayer.set(row.player_id, existing)
  }

  const winMap = new Map<string, PlayerWinStatus>()
  for (const [playerId, submissions] of submissionsByPlayer) {
    winMap.set(
      playerId,
      computePlayerWinStatus(toTimestampedTiles(submissions, boardLayout(playerId, tiles))),
    )
  }

  return winMap
}

/** Map submissions to positions on the player's own (shuffled) board. */
export function toTimestampedTiles(
  submissions: Array<{ tile_id: string; captured_at: string }>,
  layout: string[],
): TimestampedTile[] {
  return submissions
    .map((submission) => ({
      position: layout.indexOf(submission.tile_id) + 1,
      captured_at: submission.captured_at,
    }))
    .filter((tile) => tile.position > 0)
}
