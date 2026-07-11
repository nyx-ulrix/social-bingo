/** Normalize player names so Malcolm / malcolm / mAlcolm are treated the same. */
export function normalizeDisplayName(name: string): string {
  return name.trim().toLowerCase()
}

/** Title-case each word for display only — does not affect stored names. */
export function formatDisplayName(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
}

export function displayNamesMatch(a: string, b: string): boolean {
  return normalizeDisplayName(a) === normalizeDisplayName(b)
}
