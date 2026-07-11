import type { BingoTile } from '../types/database'

type BingoTileProps = {
  tile: BingoTile
  completed: boolean
  photoUrl?: string
  onSelect: (tile: BingoTile) => void
}

export function BingoTile({ tile, completed, photoUrl, onSelect }: BingoTileProps) {
  return (
    <button
      type="button"
      className={`bingo-tile${completed ? ' bingo-tile--completed' : ''}`}
      onClick={() => onSelect(tile)}
      disabled={completed}
      aria-label={`Tile ${tile.position}: ${tile.prompt_text}${completed ? ' (completed)' : ''}`}
    >
      {completed && photoUrl ? (
        <img className="bingo-tile__photo" src={photoUrl} alt="" />
      ) : null}
      <span className="bingo-tile__position">{tile.position}</span>
      <span className="bingo-tile__prompt">{tile.prompt_text}</span>
      {completed ? <span className="bingo-tile__check" aria-hidden="true">✓</span> : null}
    </button>
  )
}
