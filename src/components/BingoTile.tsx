import type { DisplayTile } from '../lib/tileShuffle'

type BingoTileProps = {
  tile: DisplayTile
  completed: boolean
  isWinning?: boolean
  photoUrl?: string
  onSelect: (tile: DisplayTile) => void
}

export function BingoTile({ tile, completed, isWinning = false, photoUrl, onSelect }: BingoTileProps) {
  return (
    <button
      type="button"
      className={`bingo-tile${completed ? ' bingo-tile--completed' : ''}${isWinning ? ' bingo-tile--winning' : ''}`}
      onClick={() => onSelect(tile)}
      aria-label={`Tile ${tile.displayPosition}: ${tile.prompt_text}${completed ? ' (tap to retake photo)' : ''}`}
    >
      {completed && photoUrl ? (
        <img className="bingo-tile__photo" src={photoUrl} alt="" />
      ) : null}
      <span className="bingo-tile__position">{tile.displayPosition}</span>
      <span className="bingo-tile__prompt">{tile.prompt_text}</span>
      {completed ? <span className="bingo-tile__check" aria-hidden="true">✓</span> : null}
    </button>
  )
}
