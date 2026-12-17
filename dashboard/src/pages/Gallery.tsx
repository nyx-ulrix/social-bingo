import { useMemo, useState } from 'react'
import { DownloadGroupButton } from '../components/DownloadGroupButton'
import { PhotoCard } from '../components/PhotoCard'
import { PhotoLightbox } from '../components/PhotoLightbox'
import { useGallery, type GalleryFilters } from '../hooks/useGallery'
import { formatDisplayNameForUi, formatGroupNumber } from '../lib/format'
import { suballianceNumbersMatch } from '../lib/suballianceNumber'
import type { GallerySubmission } from '../types/database'

export function GalleryPage() {
  const [filters, setFilters] = useState<GalleryFilters>({
    groupNumber: '',
    playerId: '',
    tilePosition: '',
    sort: 'newest',
    winnersOnly: false,
  })
  const [selected, setSelected] = useState<GallerySubmission | null>(null)
  const {
    submissions,
    players,
    playersInGroup,
    groupNumbers,
    tileOptions,
    loading,
    error,
    refresh,
  } = useGallery(filters)

  const selectedGroupLabel = useMemo(() => {
    if (!filters.groupNumber) return null
    const count = playersInGroup.length
    return `Group ${filters.groupNumber} · ${count} player${count === 1 ? '' : 's'} · ${submissions.length} photo${submissions.length === 1 ? '' : 's'}`
  }, [filters.groupNumber, playersInGroup.length, submissions.length])

  function updateGroupNumber(groupNumber: string) {
    setFilters((current) => {
      const nextPlayers = groupNumber
        ? players.filter((player) => suballianceNumbersMatch(player.suballiance_number, groupNumber))
        : players

      return {
        ...current,
        groupNumber,
        playerId:
          current.playerId && nextPlayers.some((player) => player.id === current.playerId)
            ? current.playerId
            : '',
      }
    })
  }

  const visiblePlayers = filters.groupNumber ? playersInGroup : players

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-brand-dark">Photo gallery</h2>
          <p className="mt-1 text-sm text-brand-dark/70">
            Browse photos by group number, player, or tile.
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

      <div className="rounded-xl border border-brand-muted bg-brand-soft/40 p-4">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          <label className="space-y-2 text-sm">
            <span className="text-brand-dark/70">Group #</span>
            <select
              value={filters.groupNumber}
              onChange={(event) => updateGroupNumber(event.target.value)}
              className="w-full rounded-lg border border-brand-muted bg-white px-3 py-2 text-brand-dark"
            >
              <option value="">All groups</option>
              {groupNumbers.map((groupNumber) => (
                <option key={groupNumber} value={groupNumber}>
                  Group {groupNumber}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-2 text-sm">
            <span className="text-brand-dark/70">Player</span>
            <select
              value={filters.playerId}
              onChange={(event) =>
                setFilters((current) => ({ ...current, playerId: event.target.value }))
              }
              className="w-full rounded-lg border border-brand-muted bg-white px-3 py-2 text-brand-dark"
              disabled={Boolean(filters.groupNumber) && playersInGroup.length === 0}
            >
              <option value="">All players{filters.groupNumber ? ' in group' : ''}</option>
              {visiblePlayers.map((player) => (
                <option key={player.id} value={player.id}>
                  {formatDisplayNameForUi(player.display_name)} (
                  {formatGroupNumber(player.suballiance_number)})
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-2 text-sm">
            <span className="text-brand-dark/70">Tile</span>
            <select
              value={filters.tilePosition}
              onChange={(event) =>
                setFilters((current) => ({ ...current, tilePosition: event.target.value }))
              }
              className="w-full rounded-lg border border-brand-muted bg-white px-3 py-2 text-brand-dark"
            >
              <option value="">All tiles</option>
              {tileOptions.map((position) => (
                <option key={position} value={String(position)}>
                  Tile #{position}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-2 text-sm">
            <span className="text-brand-dark/70">Sort</span>
            <select
              value={filters.sort}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  sort: event.target.value as GalleryFilters['sort'],
                }))
              }
              className="w-full rounded-lg border border-brand-muted bg-white px-3 py-2 text-brand-dark"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </label>

          <label className="flex items-end gap-2 pb-2 text-sm text-brand-dark">
            <input
              type="checkbox"
              checked={filters.winnersOnly}
              onChange={(event) =>
                setFilters((current) => ({ ...current, winnersOnly: event.target.checked }))
              }
              className="h-4 w-4 rounded border-brand-muted text-brand"
            />
            Winners only
          </label>
        </div>

        {filters.groupNumber && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-brand-muted pt-4">
            <p className="text-sm text-brand-dark">{selectedGroupLabel}</p>
            <DownloadGroupButton
              groupNumber={filters.groupNumber}
              photoCount={submissions.length}
            />
          </div>
        )}
      </div>

      {loading && <p className="text-brand-dark/70">Loading gallery…</p>}
      {error && (
        <p className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {!loading && !error && submissions.length === 0 && (
        <p className="rounded-xl border border-dashed border-brand-muted px-4 py-8 text-center text-brand-dark/70">
          {filters.winnersOnly
            ? 'No photos from winners match the current filters.'
            : filters.groupNumber
              ? `No photos found for group ${filters.groupNumber}.`
              : 'No photos match the current filters.'}
        </p>
      )}

      {!loading && submissions.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {submissions.map((submission) => (
            <PhotoCard key={submission.id} submission={submission} onOpen={setSelected} />
          ))}
        </div>
      )}

      <PhotoLightbox submission={selected} onClose={() => setSelected(null)} />
    </section>
  )
}
