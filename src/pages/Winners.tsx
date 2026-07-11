import { Link } from 'react-router-dom'
import { WinnerBadge } from '../components/WinnerBadge'
import { useScoreboard } from '../hooks/useScoreboard'
import { formatDisplayNameForUi, formatGroupNumber, formatScore, formatWinTime } from '../lib/format'
import { sortWinners } from '../lib/scoreboardSort'

export function WinnersPage() {
  const { scores, loading, error, refresh } = useScoreboard()

  const winners = sortWinners(scores)

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-brand-dark">Winners</h2>
          <p className="mt-1 text-sm text-brand-dark/70">
            Ranked by win time — first to complete a line appears at the top.
          </p>
        </div>
        <button
          type="button"
          onClick={() => refresh()}
          className="rounded-lg border border-brand-muted px-3 py-2 text-sm text-brand-dark transition hover:border-brand hover:text-brand"
        >
          Refresh
        </button>
      </div>

      {loading && <p className="text-brand-dark/70">Loading winners…</p>}
      {error && (
        <p className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {!loading && !error && winners.length === 0 && (
        <p className="rounded-xl border border-dashed border-brand-muted px-4 py-8 text-center text-brand-dark/70">
          No winners yet. A player wins when they complete any full line on their board.
        </p>
      )}

      {!loading && winners.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {winners.map((winner, index) => (
            <article
              key={winner.player_id}
              className="rounded-xl border border-amber-200 bg-amber-50/60 p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-amber-900/70">#{index + 1} · Group {formatGroupNumber(winner.suballiance_number)}</p>
                  <Link
                    to={`/players/${winner.player_id}`}
                    className="text-xl font-semibold text-brand-dark hover:text-brand"
                  >
                    {formatDisplayNameForUi(winner.display_name)}
                  </Link>
                </div>
                <WinnerBadge hasWon winDescription={winner.winDescription} />
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-brand-dark/50">Won at</dt>
                  <dd className="font-medium text-amber-900">{formatWinTime(winner.wonAt)}</dd>
                </div>
                <div>
                  <dt className="text-brand-dark/50">Score at win</dt>
                  <dd className="font-medium text-brand-dark">{formatScore(winner.tiles_completed)}</dd>
                </div>
              </dl>

              <Link
                to={`/players/${winner.player_id}`}
                className="mt-4 inline-block text-sm font-medium text-brand hover:text-brand-hover"
              >
                View board →
              </Link>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
