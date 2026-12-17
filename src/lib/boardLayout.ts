/**
 * Each player's board order, derived from their player id.
 * Shared by the player app and the dashboard (dashboard imports this file),
 * so both see the same board and agree on who has bingo.
 */

export const CENTER_POSITION = 13

type LayoutTile = { id: string; position: number }

/** 32-bit FNV-1a hash of the player id, used as the shuffle seed. */
function hashSeed(text: string): number {
  let hash = 0x811c9dc5
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193)
  }
  return hash >>> 0
}

/** mulberry32: tiny deterministic PRNG returning [0, 1). */
function seededRandom(seed: number): () => number {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Tile ids in display order (index 0 = top-left). The centre tile (position 13,
 * the "Free space") stays in the middle; the other tiles are shuffled with a
 * seed from the player id, so the same player always gets the same board.
 */
export function boardLayout(playerId: string, tiles: LayoutTile[]): string[] {
  const sorted = [...tiles].sort((a, b) => a.position - b.position)
  const center = sorted.find((tile) => tile.position === CENTER_POSITION)
  if (!center || sorted.length !== 25) return sorted.map((tile) => tile.id)

  const others = sorted.filter((tile) => tile !== center).map((tile) => tile.id)
  const random = seededRandom(hashSeed(playerId))
  for (let i = others.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[others[i], others[j]] = [others[j], others[i]]
  }

  others.splice(CENTER_POSITION - 1, 0, center.id)
  return others
}
