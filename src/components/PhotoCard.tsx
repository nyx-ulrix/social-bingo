import { getPhotoUrl } from '../lib/supabase'
import { formatDisplayNameForUi, formatGroupNumber, formatTimestamp } from '../lib/format'
import type { GallerySubmission } from '../types/database'

type PhotoCardProps = {
  submission: GallerySubmission
  onOpen: (submission: GallerySubmission) => void
}

export function PhotoCard({ submission, onOpen }: PhotoCardProps) {
  const playerName = submission.players?.display_name ?? 'Unknown player'
  const groupNumber = submission.players?.suballiance_number ?? '?'
  const tilePosition = submission.bingo_tiles?.position ?? '?'
  const prompt = submission.bingo_tiles?.prompt_text ?? 'Unknown prompt'

  return (
    <button
      type="button"
      onClick={() => onOpen(submission)}
      className="group overflow-hidden rounded-xl border border-brand-muted bg-white text-left transition hover:border-brand hover:shadow-lg hover:shadow-brand/15"
    >
      <div className="aspect-square overflow-hidden bg-brand-soft">
        <img
          src={getPhotoUrl(submission.storage_path)}
          alt={`${playerName} tile ${tilePosition}`}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          loading="lazy"
        />
      </div>
      <div className="space-y-1 p-3">
        <p className="text-xs font-medium text-brand">Group {formatGroupNumber(groupNumber)}</p>
        <p className="font-medium text-brand-dark">{formatDisplayNameForUi(playerName)}</p>
        <p className="text-sm text-brand">Tile #{tilePosition}</p>
        <p className="line-clamp-2 text-sm text-brand-dark/70">{prompt}</p>
        <p className="text-xs text-brand-dark/50">{formatTimestamp(submission.captured_at)}</p>
      </div>
    </button>
  )
}
