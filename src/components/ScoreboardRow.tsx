import { Link } from 'react-router-dom'
import { WinnerBadge } from './WinnerBadge'
import { formatDisplayNameForUi, formatGroupNumber, formatRelativeTime, formatScore, formatWinTime, formatWinTimeShort, TOTAL_TILES } from '../lib/format'
import type { EnrichedPlayerScore } from '../hooks/useScoreboard'

type ScoreboardRowProps = {
  rank: number
  score: EnrichedPlayerScore
}

export function ScoreboardRow({ rank, score }: ScoreboardRowProps) {
  const progress = Math.min(100, (score.tiles_completed / TOTAL_TILES) * 100)
  const isTopThree = rank <= 3

  return (
    <tr
      className={`border-b border-brand-muted/60 ${
        score.hasWon
          ? 'bg-amber-50/80'
          : isTopThree
            ? 'bg-brand-soft/60'
            : 'hover:bg-brand-soft/30'
      }`}
    >
      <td className="px-4 py-3 font-semibold text-brand-dark">
        <span
          className={`inline-flex h-8 w-8 items-center justify-center rounded-full ${
            score.hasWon
              ? 'bg-amber-400 text-amber-950'
              : rank === 1
                ? 'bg-brand text-white'
                : rank === 2
                  ? 'bg-brand/70 text-white'
                  : rank === 3
                    ? 'bg-brand/40 text-brand-dark'
                    : 'bg-brand-soft text-brand-dark/70'
          }`}
        >
          {rank}
        </span>
      </td>
      <td className="px-4 py-3 text-brand-dark/80">{formatGroupNumber(score.suballiance_number)}</td>
      <td className="px-4 py-3">
        <Link
          to={`/players/${score.player_id}`}
          className="font-medium text-brand-dark hover:text-brand"
        >
          {formatDisplayNameForUi(score.display_name)}
        </Link>
      </td>
      <td className="px-4 py-3">
        <div className="flex min-w-[140px] flex-col gap-2">
          <span className="font-semibold text-brand">{formatScore(score.tiles_completed)}</span>
          <div className="h-2 overflow-hidden rounded-full bg-brand-muted">
            <div
              className={`h-full rounded-full transition-all ${score.hasWon ? 'bg-amber-400' : 'bg-brand'}`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </td>
      <td className="px-4 py-3">
        <WinnerBadge hasWon={score.hasWon} winDescription={score.winDescription} compact />
      </td>
      <td className="px-4 py-3 text-brand-dark/80" title={score.wonAt ? formatWinTime(score.wonAt) : undefined}>
        {score.hasWon ? (
          <span className="font-medium text-amber-900">{formatWinTimeShort(score.wonAt)}</span>
        ) : (
          <span className="text-brand-dark/40">—</span>
        )}
      </td>
      <td className="px-4 py-3 text-brand-dark/60">{formatRelativeTime(score.last_submission_at)}</td>
    </tr>
  )
}
