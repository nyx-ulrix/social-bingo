import { useState } from 'react'
import { useBingoTiles } from '../hooks/useBingoTiles'
import { useSubmissions } from '../hooks/useSubmissions'
import { isSupabaseConfigured } from '../lib/supabase'
import type { BingoTile as BingoTileType } from '../types/database'
import { BingoTile } from './BingoTile'
import { CameraCapture } from './CameraCapture'

export function BingoGrid() {
  const { tiles, loading: tilesLoading, error: tilesError } = useBingoTiles()
  const {
    completedTileIds,
    loading: submissionsLoading,
    error: submissionsError,
    refresh,
    getSubmissionForTile,
    getPhotoUrl,
  } = useSubmissions()

  const [selectedTile, setSelectedTile] = useState<BingoTileType | null>(null)

  if (!isSupabaseConfigured) {
    return (
      <div className="status-message status-message--error">
        <p>Supabase is not configured.</p>
        <p className="status-message__detail">
          Copy .env.example to .env and add your Supabase URL and anon key.
        </p>
      </div>
    )
  }

  const loading = tilesLoading || submissionsLoading
  const error = tilesError ?? submissionsError

  if (loading) {
    return <div className="status-message">Loading bingo board…</div>
  }

  if (error) {
    return (
      <div className="status-message status-message--error">
        <p>Could not load the board.</p>
        <p className="status-message__detail">{error}</p>
      </div>
    )
  }

  if (tiles.length === 0) {
    return (
      <div className="status-message">
        <p>No bingo tiles found.</p>
        <p className="status-message__detail">
          Run the Supabase migration to seed the 25 prompts.
        </p>
      </div>
    )
  }

  return (
    <>
      <div className="bingo-grid" role="grid" aria-label="Social bingo board">
        {tiles.map((tile) => {
          const completed = completedTileIds.has(tile.id)
          const submission = getSubmissionForTile(tile.id)
          const photoUrl = submission
            ? getPhotoUrl(submission.storage_path)
            : undefined

          return (
            <BingoTile
              key={tile.id}
              tile={tile}
              completed={completed}
              photoUrl={photoUrl}
              onSelect={setSelectedTile}
            />
          )
        })}
      </div>

      {selectedTile ? (
        <CameraCapture
          tile={selectedTile}
          existingSubmission={getSubmissionForTile(selectedTile.id) ?? null}
          onClose={() => setSelectedTile(null)}
          onSuccess={() => {
            setSelectedTile(null)
            refresh()
          }}
        />
      ) : null}
    </>
  )
}
