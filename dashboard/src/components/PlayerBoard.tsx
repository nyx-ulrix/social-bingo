import { getPhotoUrl } from '../lib/supabase'
import type { BingoTile, GallerySubmission } from '../types/database'

type PlayerBoardProps = {
  /** In the player's board order (index 0 = top-left). */
  tiles: BingoTile[]
  submissionByTileId: Map<string, GallerySubmission>
  winningPositions: Set<number>
  onSelectSubmission: (submission: GallerySubmission) => void
}

export function PlayerBoard({
  tiles,
  submissionByTileId,
  winningPositions,
  onSelectSubmission,
}: PlayerBoardProps) {
  return (
    <div className="mx-auto grid max-w-2xl grid-cols-5 gap-2">
      {tiles.map((tile, index) => {
        const submission = submissionByTileId.get(tile.id)
        const completed = Boolean(submission)
        const isWinningTile = winningPositions.has(index + 1)

        return (
          <button
            key={tile.id}
            type="button"
            disabled={!completed}
            onClick={() => submission && onSelectSubmission(submission)}
            className={`relative aspect-square overflow-hidden rounded-lg border-2 p-1 text-left transition ${
              completed
                ? isWinningTile
                  ? 'border-amber-400 bg-amber-50 ring-2 ring-amber-200 hover:scale-[1.02]'
                  : 'border-brand bg-brand-soft hover:scale-[1.02]'
                : 'cursor-default border-brand-muted bg-white opacity-60'
            }`}
            title={tile.prompt_text}
          >
            {completed && submission ? (
              <img
                src={getPhotoUrl(submission.storage_path)}
                alt={`Tile ${index + 1}`}
                className="h-full w-full rounded-md object-cover"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <span className="text-xs font-semibold text-brand-dark/40">#{index + 1}</span>
              </div>
            )}
            <span
              className={`absolute left-1 top-1 rounded px-1 text-[10px] text-white ${
                isWinningTile ? 'bg-amber-500/90' : 'bg-brand/80'
              }`}
            >
              #{index + 1}
            </span>
          </button>
        )
      })}
    </div>
  )
}
