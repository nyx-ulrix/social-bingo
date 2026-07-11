import type { BingoTile } from '../types/database'

type BingoTileProps = {
  tile: BingoTile
  completed: boolean
  isWinning?: boolean
  photoUrl?: string
  onSelect: (tile: BingoTile) => void
}

export function BingoTile({ tile, completed, isWinning = false, photoUrl, onSelect }: BingoTileProps) {
  return (
    <button
      type="button"
      className={`bingo-tile${completed ? ' bingo-tile--completed' : ''}${isWinning ? ' bingo-tile--winning' : ''}`}
      onClick={() => onSelect(tile)}
      aria-label={`Tile ${tile.position}: ${tile.prompt_text}${completed ? ' (tap to retake photo)' : ''}`}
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
