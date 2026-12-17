/** Strip leading zeros so "01", "001", and "1" are treated as the same number. */
export function normalizeSuballianceNumber(value: string): string {
  const trimmed = value.trim()
  if (!/^\d+$/.test(trimmed)) return trimmed
  return String(Number.parseInt(trimmed, 10))
}

export function isValidSuballianceNumber(value: string): boolean {
  const trimmed = value.trim()
  return /^\d+$/.test(trimmed) && trimmed.length > 0
}

export function suballianceNumbersMatch(a: string, b: string): boolean {
  return normalizeSuballianceNumber(a) === normalizeSuballianceNumber(b)
}
