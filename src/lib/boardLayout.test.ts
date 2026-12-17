// Run: npm test  (Node 23+ runs .ts directly)
import assert from 'node:assert/strict'
import { boardLayout, CENTER_POSITION } from './boardLayout.ts'

const tiles = Array.from({ length: 25 }, (_, i) => ({ id: `t${i + 1}`, position: i + 1 }))
const a = boardLayout('player-a', tiles)

assert.equal(a.length, 25)
assert.equal(new Set(a).size, 25, 'every tile exactly once')
assert.equal(a[CENTER_POSITION - 1], 't13', 'centre stays the free space')
assert.deepEqual(boardLayout('player-a', [...tiles].reverse()), a, 'same player, same board')
assert.notDeepEqual(boardLayout('player-b', tiles), a, 'different players, different boards')
assert.deepEqual(boardLayout('x', tiles.slice(0, 24)), tiles.slice(0, 24).map((t) => t.id), 'incomplete board keeps order')
console.log('boardLayout ok')
