const GRID_SIZE = 5

/** All 12 winning lines on a 5×5 board (positions 1–25, row-major). */
export const WIN_LINES: number[][] = [
  ...Array.from({ length: GRID_SIZE }, (_, row) =>
    Array.from({ length: GRID_SIZE }, (_, col) => row * GRID_SIZE + col + 1),
  ),
  ...Array.from({ length: GRID_SIZE }, (_, col) =>
    Array.from({ length: GRID_SIZE }, (_, row) => row * GRID_SIZE + col + 1),
  ),
  [1, 7, 13, 19, 25],
  [5, 9, 13, 17, 21],
]

export function findWinningLines(completedPositions: Set<number>): number[][] {
  return WIN_LINES.filter((line) => line.every((position) => completedPositions.has(position)))
}

export function getWinningPositions(lines: number[][]): Set<number> {
  return new Set(lines.flat())
}

export function describeWinType(line: number[]): string {
  const sorted = [...line].sort((a, b) => a - b)
  const row = Math.floor((sorted[0] - 1) / GRID_SIZE)
  const isHorizontal = sorted.every((pos, index) => pos === row * GRID_SIZE + index + 1)
  if (isHorizontal) return 'horizontal line'

  const col = (sorted[0] - 1) % GRID_SIZE
  const isVertical = sorted.every((pos, index) => pos === index * GRID_SIZE + col + 1)
  if (isVertical) return 'vertical line'

  return 'diagonal line'
}

export function hasBingo(completedPositions: Set<number>): boolean {
  return findWinningLines(completedPositions).length > 0
}
