import { useEffect } from 'react'
import { getPhotoUrl } from '../lib/supabase'
import { formatDisplayNameForUi, formatGroupNumber, formatTimestamp } from '../lib/format'
import type { GallerySubmission } from '../types/database'

type PhotoLightboxProps = {
  submission: GallerySubmission | null
  onClose: () => void
}

export function PhotoLightbox({ submission, onClose }: PhotoLightboxProps) {
  const open = Boolean(submission)

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!submission) return null

  const playerName = submission.players?.display_name ?? 'Unknown player'
  const suballiance = submission.players?.suballiance_number ?? '—'
  const tilePosition = submission.bingo_tiles?.position ?? '?'
  const prompt = submission.bingo_tiles?.prompt_text ?? 'Unknown prompt'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-brand-dark/40 p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="grid max-h-[90vh] w-full max-w-5xl overflow-hidden rounded-2xl border border-brand-muted bg-white shadow-2xl lg:grid-cols-[1.2fr_0.8fr]"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Photo details"
      >
        <div className="flex items-center justify-center bg-brand-soft">
          <img
            src={getPhotoUrl(submission.storage_path)}
            alt={`${playerName} tile ${tilePosition}`}
            className="max-h-[70vh] w-full object-contain lg:max-h-[90vh]"
          />
        </div>

        <div className="space-y-4 overflow-y-auto p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm uppercase tracking-wide text-brand">Submission</p>
              <h2 className="text-2xl font-semibold text-brand-dark">
                {formatDisplayNameForUi(playerName)}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-brand-muted px-3 py-1 text-sm text-brand-dark hover:bg-brand-soft"
            >
              Close
            </button>
          </div>

          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-brand-dark/50">Group #</dt>
              <dd className="text-brand-dark">{formatGroupNumber(suballiance)}</dd>
            </div>
            <div>
              <dt className="text-brand-dark/50">Tile</dt>
              <dd className="text-brand-dark">#{tilePosition}</dd>
            </div>
            <div>
              <dt className="text-brand-dark/50">Prompt</dt>
              <dd className="text-brand-dark">{prompt}</dd>
            </div>
            <div>
              <dt className="text-brand-dark/50">Captured</dt>
              <dd className="text-brand-dark">{formatTimestamp(submission.captured_at)}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  )
}
