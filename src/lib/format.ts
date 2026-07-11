const TOTAL_TILES = 25

export { TOTAL_TILES }

export function formatScore(tilesCompleted: number) {
  return `${tilesCompleted}/${TOTAL_TILES}`
}

export function formatRelativeTime(isoDate: string | null) {
  if (!isoDate) return '—'

  const date = new Date(isoDate)
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000)

  if (seconds < 60) return 'just now'
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
  return date.toLocaleString()
}

export function formatTimestamp(isoDate: string) {
  return new Date(isoDate).toLocaleString()
}

export function formatWinTime(isoDate: string | null) {
  if (!isoDate) return '—'
  return formatTimestamp(isoDate)
}

/** Short label for tables: relative if recent, otherwise time. */
export function formatWinTimeShort(isoDate: string | null) {
  if (!isoDate) return '—'

  const date = new Date(isoDate)
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000)

  if (seconds < 86400) return formatRelativeTime(isoDate)
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
}

/** Title-case stored lowercase names for display (malcolm → Malcolm). */
export function formatDisplayNameForUi(name: string) {
  return name
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export { normalizeSuballianceNumber as formatGroupNumber } from './suballianceNumber'
