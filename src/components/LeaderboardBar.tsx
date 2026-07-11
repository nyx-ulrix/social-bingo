import { formatOrdinal, type Leaderboards } from '../hooks/useLeaderboards'

type LeaderboardBarProps = {
  suballianceNumber: string
  leaderboards: Leaderboards | null
  loading: boolean
}

export function LeaderboardBar({
  suballianceNumber,
  leaderboards,
  loading,
}: LeaderboardBarProps) {
  return (
    <section className="leaderboard-bar" aria-label="Leaderboard standings">
      <div className="leaderboard-bar__item">
        <span className="leaderboard-bar__label">
          Suballiance #{suballianceNumber}
        </span>
        <span className="leaderboard-bar__rank">
          {loading || !leaderboards
            ? '…'
            : `${formatOrdinal(leaderboards.suballiance.rank)} of ${leaderboards.suballiance.total}`}
        </span>
      </div>
      <div className="leaderboard-bar__item">
        <span className="leaderboard-bar__label">Cirrus Leaderboard</span>
        <span className="leaderboard-bar__rank">
          {loading || !leaderboards
            ? '…'
            : `${formatOrdinal(leaderboards.cirrus.rank)} of ${leaderboards.cirrus.total}`}
        </span>
      </div>
    </section>
  )
}
