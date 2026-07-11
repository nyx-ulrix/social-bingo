import { useState, type FormEvent } from 'react'
import { adminResetEvent, isResetConfirmationValid, RESET_CONFIRMATION_CODE } from '../lib/adminReset'

export function SettingsPage() {
  const [confirmationCode, setConfirmationCode] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<string | null>(null)

  const codeValid = isResetConfirmationValid(confirmationCode)

  async function handleReset(event: FormEvent) {
    event.preventDefault()
    if (!codeValid || submitting) return

    setSubmitting(true)
    setError(null)
    setResult(null)

    try {
      const summary = await adminResetEvent(confirmationCode)
      setConfirmationCode('')
      setResult(
        `Reset complete: ${summary.deleted_players} player(s), ${summary.deleted_submissions} submission(s), and ${summary.deleted_storage} photo file(s) removed.`,
      )
    } catch (resetError) {
      setError(resetError instanceof Error ? resetError.message : 'Reset failed.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-brand-dark">Settings</h2>
        <p className="mt-1 text-sm text-brand-dark/70">Event administration and data management.</p>
      </div>

      <div className="max-w-2xl rounded-xl border border-red-200 bg-red-50/50 p-6">
        <h3 className="text-lg font-semibold text-red-900">Reset event data</h3>
        <p className="mt-2 text-sm text-red-900/80">
          Permanently deletes all players, photo submissions, and uploaded photos. Bingo tile prompts
          are kept. Organizer login accounts are not affected.
        </p>

        <ul className="mt-3 list-inside list-disc text-sm text-red-900/70">
          <li>All player accounts</li>
          <li>All submission records</li>
          <li>All photos in the submissions storage bucket</li>
        </ul>

        <form className="mt-6 space-y-4" onSubmit={handleReset}>
          <label className="block space-y-2 text-sm">
            <span className="font-medium text-red-900">
              Type <code className="rounded bg-red-100 px-1.5 py-0.5 font-mono">{RESET_CONFIRMATION_CODE}</code> to
              confirm
            </span>
            <input
              type="text"
              value={confirmationCode}
              onChange={(event) => setConfirmationCode(event.target.value)}
              className="w-full rounded-lg border border-red-200 bg-white px-3 py-2 font-mono text-brand-dark outline-none ring-red-400 focus:ring-2"
              autoComplete="off"
              spellCheck={false}
              placeholder={RESET_CONFIRMATION_CODE}
            />
          </label>

          {error && (
            <p className="rounded-lg border border-red-300 bg-red-100 px-3 py-2 text-sm text-red-800">
              {error}
            </p>
          )}

          {result && (
            <p className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
              {result}
            </p>
          )}

          <button
            type="submit"
            disabled={!codeValid || submitting}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? 'Resetting…' : 'Reset database'}
          </button>
        </form>
      </div>
    </section>
  )
}
