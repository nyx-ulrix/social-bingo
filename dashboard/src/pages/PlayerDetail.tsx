import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PhotoLightbox } from '../components/PhotoLightbox'
import { PlayerBoard } from '../components/PlayerBoard'
import { WinnerBadge } from '../components/WinnerBadge'
import { formatDisplayNameForUi, formatGroupNumber, formatScore, formatWinTime } from '../lib/format'
import { usePlayerBoard } from '../hooks/usePlayerBoard'
import type { GallerySubmission } from '../types/database'

export function PlayerDetailPage() {
  const { playerId } = useParams()
  const { player, tiles, submissionByTileId, winStatus, loading, error } = usePlayerBoard(playerId)
  const [selected, setSelected] = useState<GallerySubmission | null>(null)

  if (loading) {
    return <p className="text-brand-dark/70">Loading player board…</p>
  }

  if (error || !player) {
    return (
      <div className="space-y-4">
        <p className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error ?? 'Player not found.'}
        </p>
        <Link to="/" className="text-brand hover:text-brand-hover">
          Back to scoreboard
        </Link>
      </div>
    )
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link to="/" className="text-sm text-brand hover:text-brand-hover">
            ← Back to scoreboard
          </Link>
          <h2 className="mt-2 text-2xl font-semibold text-brand-dark">
            {formatDisplayNameForUi(player.display_name)}
          </h2>
          <p className="mt-1 text-sm text-brand-dark/70">
            Group #{formatGroupNumber(player.suballiance_number)} · {formatScore(player.tiles_completed)}
            {winStatus.hasWon && winStatus.wonAt ? (
              <> · Won {formatWinTime(winStatus.wonAt)}</>
            ) : null}
          </p>
        </div>
        <WinnerBadge hasWon={winStatus.hasWon} winDescription={winStatus.winDescription} />
      </div>

      <PlayerBoard
        tiles={tiles}
        submissionByTileId={submissionByTileId}
        winningPositions={winStatus.winningPositions}
        onSelectSubmission={setSelected}
      />

      {winStatus.hasWon && (
        <p className="text-center text-sm text-amber-800">
          Gold tiles highlight the winning line{winStatus.winDescription ? ` (${winStatus.winDescription})` : ''}.
        </p>
      )}

      <PhotoLightbox submission={selected} onClose={() => setSelected(null)} />
    </section>
  )
}
