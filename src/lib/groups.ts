import { normalizeSuballianceNumber } from './suballianceNumber'

export function sortGroupNumbers(numbers: string[]) {
  const normalized = numbers.map((number) => normalizeSuballianceNumber(number))
  const unique = [...new Set(normalized.filter(Boolean))]
  return unique.sort((a, b) => Number(a) - Number(b))
}

export function sanitizeFilename(value: string) {
  return value.replace(/[^\w.-]+/g, '_').replace(/_+/g, '_') || 'unknown'
}

export { suballianceNumbersMatch } from './suballianceNumber'
