import { normalizeSuballianceNumber } from './suballianceNumber'

export function sortGroupNumbers(numbers: string[]) {
  const normalized = numbers.map((number) => normalizeSuballianceNumber(number))
  const unique = [...new Set(normalized.filter(Boolean))]
  return unique.sort((a, b) => Number(a) - Number(b))
}

export function sanitizeFilename(value: string) {
  return value.replace(/[^\w.-]+/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '') || 'unknown'
}

const MAX_PROMPT_FILENAME_LENGTH = 80

export function buildDownloadPhotoFilename(
  playerName: string,
  promptText: string,
  submissionId: string,
  usedNames: Set<string>,
) {
  const safeName = sanitizeFilename(playerName)
  const safePrompt = sanitizeFilename(promptText).slice(0, MAX_PROMPT_FILENAME_LENGTH)
  let filename = `${safeName}_${safePrompt}.jpg`

  if (usedNames.has(filename)) {
    filename = `${safeName}_${safePrompt}_${submissionId.slice(0, 8)}.jpg`
  }

  usedNames.add(filename)
  return filename
}

export { suballianceNumbersMatch } from './suballianceNumber'
