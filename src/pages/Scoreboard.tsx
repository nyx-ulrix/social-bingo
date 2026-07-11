import { useMemo, useState } from 'react'
import { DownloadGroupButton } from '../components/DownloadGroupButton'
import { useScoreboard } from '../hooks/useScoreboard'
import { ScoreboardRow } from '../components/ScoreboardRow'
import { sortGroupNumbers, suballianceNumbersMatch } from '../lib/groups'
import { sortScoreboardRows, type ScoreboardSort } from '../lib/scoreboardSort'

export function ScoreboardPage() {
  const { scores, loading, error, refresh } = useScoreboard()
  const [groupNumber, setGroupNumber] = useState('')
  const [sortMode, setSortMode] = useState<ScoreboardSort>('default')

  const groupNumbers = useMemo(
    () => sortGroupNumbers(scores.map((score) => score.suballiance_number)),
    [scores],
  )

  const filteredScores = useMemo(() => {
    const rows = groupNumber
      ? scores.filter((score) => suballianceNumbersMatch(score.suballiance_number, groupNumber))
      : scores

    return sortScoreboardRows(rows, sortMode)
  }, [scores, groupNumber, sortMode])

  const winnerCount = useMemo(() => scores.filter((score) => score.hasWon).length, [scores])

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-brand-dark">Scoreboard</h2>
          <p className="mt-1 text-sm text-brand-dark/70">
            Winners rank by who finished a line first; everyone else ranks by tiles completed.
            {winnerCount > 0 ? ` ${winnerCount} winner${winnerCount === 1 ? '' : 's'} so far.` : ''}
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

      <div className="grid gap-4 rounded-xl border border-brand-muted bg-brand-soft/40 p-4 md:grid-cols-2">
        <label className="space-y-2 text-sm">
          <span className="text-brand-dark/70">Group #</span>
          <select
            value={groupNumber}
            onChange={(event) => setGroupNumber(event.target.value)}
            className="w-full rounded-lg border border-brand-muted bg-white px-3 py-2 text-brand-dark"
          >
            <option value="">All groups</option>
            {groupNumbers.map((number) => (
              <option key={number} value={number}>
                Group {number}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-2 text-sm">
          <span className="text-brand-dark/70">Sort by</span>
          <select
            value={sortMode}
            onChange={(event) => setSortMode(event.target.value as ScoreboardSort)}
            className="w-full rounded-lg border border-brand-muted bg-white px-3 py-2 text-brand-dark"
          >
            <option value="default">Win time, then score</option>
            <option value="group">Group number, then win time</option>
          </select>
        </label>
      </div>

      {groupNumber && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-brand-muted bg-brand-soft p-4">
          <p className="text-sm text-brand-dark">
            Showing {filteredScores.length} player{filteredScores.length === 1 ? '' : 's'} in group{' '}
            {groupNumber}
          </p>
          <DownloadGroupButton groupNumber={groupNumber} />
        </div>
      )}

      {loading && <p className="text-brand-dark/70">Loading scoreboard…</p>}
      {error && (
        <p className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {!loading && !error && filteredScores.length === 0 && (
        <p className="rounded-xl border border-dashed border-brand-muted px-4 py-8 text-center text-brand-dark/70">
          {groupNumber
            ? `No players found in group ${groupNumber}.`
            : 'No players yet. They will appear here once someone joins the game.'}
        </p>
      )}

      {!loading && filteredScores.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-brand-muted">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-brand text-white">
              <tr>
                <th className="px-4 py-3 font-medium">Rank</th>
                <th className="px-4 py-3 font-medium">Group #</th>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Score</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Won at</th>
                <th className="px-4 py-3 font-medium">Last activity</th>
              </tr>
            </thead>
            <tbody className="bg-white">
              {filteredScores.map((score, index) => (
                <ScoreboardRow key={score.player_id} rank={index + 1} score={score} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
