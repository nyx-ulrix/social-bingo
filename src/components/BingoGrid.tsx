import { useMemo, useState } from 'react'
import { useLeaderboards } from '../hooks/useLeaderboards'
import { useBingoTiles } from '../hooks/useBingoTiles'
import { useSubmissions } from '../hooks/useSubmissions'
import { findWinningLines, getWinningPositions } from '../lib/bingoWin'
import { isSupabaseConfigured } from '../lib/supabase'
import type { CachedPlayer } from '../lib/playerStorage'
import { formatDisplayName } from '../lib/normalizeDisplayName'
import { getOrCreateDisplayTiles, type DisplayTile } from '../lib/tileShuffle'
import { AppLogo } from './AppLogo'
import { BingoTile } from './BingoTile'
import { CameraCapture } from './CameraCapture'
import { LeaderboardBar } from './LeaderboardBar'
import { WinOverlay } from './WinOverlay'

type BingoGridProps = {
  player: CachedPlayer
  onSignOut: () => void
  onSessionInvalid: () => void
}

export function BingoGrid({ player, onSignOut, onSessionInvalid }: BingoGridProps) {
  const { tiles, loading: tilesLoading, error: tilesError } = useBingoTiles()
  const {
    submissions,
    completedTileIds,
    loading: submissionsLoading,
    error: submissionsError,
    refresh,
    getSubmissionForTile,
    getPhotoUrl,
  } = useSubmissions(player.id)
  const { leaderboards, loading: leaderboardsLoading, refresh: refreshLeaderboards } =
    useLeaderboards(player.id, player.suballiance_number)

  const displayTiles = useMemo(() => {
    const completed = new Set(submissions.map((submission) => submission.tile_id))
    return getOrCreateDisplayTiles(player.id, tiles, completed)
  }, [player.id, tiles, submissions])

  const [selectedTile, setSelectedTile] = useState<DisplayTile | null>(null)
  const [winDismissed, setWinDismissed] = useState(false)

  const completedPositions = useMemo(() => {
    const positions = new Set<number>()
    for (const tile of displayTiles) {
      if (completedTileIds.has(tile.id)) {
        positions.add(tile.displayPosition)
      }
    }
    return positions
  }, [displayTiles, completedTileIds])

  const winningLines = useMemo(
    () => findWinningLines(completedPositions),
    [completedPositions],
  )

  const winningPositions = useMemo(
    () => getWinningPositions(winningLines),
    [winningLines],
  )

  const hasWon = winningLines.length > 0
  const primaryWinningLine = winningLines[0] ?? []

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
      <header className="player-bar">
        <div className="player-bar__left">
          <AppLogo variant="header" />
          <div className="player-bar__info">
            <span className="player-bar__name">
              #{player.suballiance_number} · {formatDisplayName(player.display_name)}
            </span>
            <span className={`player-bar__score${hasWon ? ' player-bar__score--winner' : ''}`}>
              {hasWon ? 'Winner!' : `${submissions.length}/25`}
            </span>
          </div>
        </div>
        <button type="button" className="player-bar__switch" onClick={onSignOut}>
          Switch player
        </button>
      </header>

      <LeaderboardBar
        suballianceNumber={player.suballiance_number}
        leaderboards={leaderboards}
        loading={leaderboardsLoading}
      />

      <div className="bingo-grid" role="grid" aria-label="Social bingo board">
        {displayTiles.map((tile) => {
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
              isWinning={winningPositions.has(tile.displayPosition)}
              photoUrl={photoUrl}
              onSelect={setSelectedTile}
            />
          )
        })}
      </div>

      <p className="bingo-hint">
        Unhappy with the photo? Try tapping on the cell to retake the photo.
      </p>

      {hasWon && !winDismissed && primaryWinningLine.length > 0 ? (
        <WinOverlay
          playerName={formatDisplayName(player.display_name)}
          winningLine={primaryWinningLine}
          onDismiss={() => setWinDismissed(true)}
        />
      ) : null}

      {selectedTile ? (
        <CameraCapture
          tile={selectedTile}
          playerId={player.id}
          existingSubmission={getSubmissionForTile(selectedTile.id) ?? null}
          onClose={() => setSelectedTile(null)}
          onSuccess={() => {
            setSelectedTile(null)
            refresh()
            refreshLeaderboards()
          }}
          onSessionInvalid={() => {
            setSelectedTile(null)
            onSessionInvalid()
          }}
        />
      ) : null}
    </>
  )
}
