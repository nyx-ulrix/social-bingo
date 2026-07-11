/** Normalize player names so Malcolm / malcolm / mAlcolm are treated the same. */
export function normalizeDisplayName(name: string): string {
  return name.trim().toLowerCase()
}

export function displayNamesMatch(a: string, b: string): boolean {
  return normalizeDisplayName(a) === normalizeDisplayName(b)
}
