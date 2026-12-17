import { boardLayout } from './boardLayout'
import type { BingoTile } from '../types/database'

export type DisplayTile = BingoTile & {
  displayPosition: number
}

/** The player's board: tiles in their seeded order (see boardLayout). */
export function getDisplayTiles(playerId: string, tiles: BingoTile[]): DisplayTile[] {
  const tileById = new Map(tiles.map((tile) => [tile.id, tile]))
  return boardLayout(playerId, tiles).map((tileId, index) => ({
    ...tileById.get(tileId)!,
    displayPosition: index + 1,
  }))
}
