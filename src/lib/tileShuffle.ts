import { findWinningLines, WIN_LINES } from './bingoWin'
import type { BingoTile } from '../types/database'

export const CENTER_POSITION = 13
export const LAYOUT_VERSION = 2

export type DisplayTile = BingoTile & {
  displayPosition: number
}

function tileLayoutKey(playerId: string) {
  return `social_bingo_tile_layout_v${LAYOUT_VERSION}_${playerId}`
}

function legacyTileLayoutKey(playerId: string) {
  return `social_bingo_tile_layout_${playerId}`
}

function shuffleArray<T>(items: T[]): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

function createShuffledLayout(centerTileId: string, otherTileIds: string[]): string[] {
  const shuffled = shuffleArray(otherTileIds)
  const layout = new Array<string>(25)
  layout[CENTER_POSITION - 1] = centerTileId

  let shuffledIndex = 0
  for (let position = 1; position <= 25; position++) {
    if (position === CENTER_POSITION) continue
    layout[position - 1] = shuffled[shuffledIndex]
    shuffledIndex += 1
  }

  return layout
}

function isValidLayout(layout: string[], tiles: BingoTile[], centerTileId: string): boolean {
  if (layout.length !== 25) return false

  const tileIds = new Set(tiles.map((tile) => tile.id))
  const layoutIds = new Set(layout)

  if (layoutIds.size !== 25) return false
  if (layout[CENTER_POSITION - 1] !== centerTileId) return false

  for (const tileId of layout) {
    if (!tileIds.has(tileId)) return false
  }

  return true
}

function loadLayout(key: string): string[] | null {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) && parsed.every((id) => typeof id === 'string')
      ? parsed
      : null
  } catch {
    return null
  }
}

function saveLayout(playerId: string, layout: string[]) {
  localStorage.setItem(tileLayoutKey(playerId), JSON.stringify(layout))
}

function completedDisplayPositions(
  layout: string[],
  completedTileIds: Set<string>,
): Set<number> {
  const positions = new Set<number>()
  layout.forEach((tileId, index) => {
    if (completedTileIds.has(tileId)) {
      positions.add(index + 1)
    }
  })
  return positions
}

function getWinningTileIdsFromLayout(
  layout: string[],
  completedTileIds: Set<string>,
): string[] | null {
  const winningLines = findWinningLines(completedDisplayPositions(layout, completedTileIds))
  if (winningLines.length === 0) return null

  const line = winningLines[0]
  return line.map((position) => layout[position - 1])
}

function createLayoutPreservingWin(
  centerTileId: string,
  otherTileIds: string[],
  winningTileIds: string[],
): string[] {
  const eligibleLines = WIN_LINES.filter(
    (line) => !line.includes(CENTER_POSITION) || winningTileIds.includes(centerTileId),
  )
  const targetLine = eligibleLines[Math.floor(Math.random() * eligibleLines.length)]
  const layout: Array<string | null> = new Array(25).fill(null)
  layout[CENTER_POSITION - 1] = centerTileId

  const shuffledWinTiles = shuffleArray([...winningTileIds])
  for (let index = 0; index < targetLine.length; index++) {
    layout[targetLine[index] - 1] = shuffledWinTiles[index]
  }

  const placedIds = new Set(layout.filter((tileId): tileId is string => tileId !== null))
  const remaining = shuffleArray(otherTileIds.filter((tileId) => !placedIds.has(tileId)))

  let remainingIndex = 0
  for (let position = 1; position <= 25; position++) {
    if (layout[position - 1] === null) {
      layout[position - 1] = remaining[remainingIndex]
      remainingIndex += 1
    }
  }

  return layout as string[]
}

function layoutToDisplayTiles(layout: string[], tiles: BingoTile[]): DisplayTile[] {
  const tileById = new Map(tiles.map((tile) => [tile.id, tile]))

  return layout.map((tileId, index) => ({
    ...tileById.get(tileId)!,
    displayPosition: index + 1,
  }))
}

function defaultLayout(tiles: BingoTile[]): string[] {
  return [...tiles].sort((a, b) => a.position - b.position).map((tile) => tile.id)
}

export function getOrCreateDisplayTiles(
  playerId: string,
  tiles: BingoTile[],
  completedTileIds: Set<string> = new Set(),
): DisplayTile[] {
  if (tiles.length === 0) return []

  const centerTile = tiles.find((tile) => tile.position === CENTER_POSITION)
  if (!centerTile) {
    return tiles.map((tile) => ({ ...tile, displayPosition: tile.position }))
  }

  const otherTileIds = tiles
    .filter((tile) => tile.id !== centerTile.id)
    .map((tile) => tile.id)

  const savedLayout = loadLayout(tileLayoutKey(playerId))
  if (savedLayout && isValidLayout(savedLayout, tiles, centerTile.id)) {
    return layoutToDisplayTiles(savedLayout, tiles)
  }

  const storedLegacyLayout = loadLayout(legacyTileLayoutKey(playerId))
  const legacyLayout =
    storedLegacyLayout && isValidLayout(storedLegacyLayout, tiles, centerTile.id)
      ? storedLegacyLayout
      : defaultLayout(tiles)

  const winningTileIds =
    completedTileIds.size > 0
      ? getWinningTileIdsFromLayout(legacyLayout, completedTileIds)
      : null

  const layout =
    winningTileIds !== null
      ? createLayoutPreservingWin(centerTile.id, otherTileIds, winningTileIds)
      : createShuffledLayout(centerTile.id, otherTileIds)

  saveLayout(playerId, layout)
  return layoutToDisplayTiles(layout, tiles)
}

export function playerStillHasWin(
  layout: string[],
  completedTileIds: Set<string>,
): boolean {
  return findWinningLines(completedDisplayPositions(layout, completedTileIds)).length > 0
}
