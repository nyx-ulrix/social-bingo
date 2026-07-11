import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { isSupabaseConfigured } from '../lib/supabase'

export function LoginPage() {
  const { session, signIn, loading } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (!loading && session) {
    return <Navigate to="/" replace />
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)

    const message = await signIn(email.trim(), password)
    if (message) setError(message)

    setSubmitting(false)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-soft px-4">
      <div className="w-full max-w-md rounded-2xl border border-brand-muted bg-white p-8 shadow-xl shadow-brand/10">
        <p className="text-sm uppercase tracking-[0.2em] text-brand">Organizer access</p>
        <h1 className="mt-2 text-3xl font-semibold text-brand-dark">Social Bingo Dashboard</h1>
        <p className="mt-2 text-sm text-brand-dark/70">
          Sign in with your organizer account to monitor the live scoreboard and photo gallery.
        </p>

        {!isSupabaseConfigured && (
          <p className="mt-4 rounded-lg border border-brand/30 bg-brand-soft px-3 py-2 text-sm text-brand-dark">
            Supabase is not configured. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to `.env`.
          </p>
        )}

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <label className="block space-y-2">
            <span className="text-sm text-brand-dark">Email</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-lg border border-brand-muted bg-white px-3 py-2 text-brand-dark outline-none ring-brand focus:ring-2"
              autoComplete="email"
              required
            />
          </label>

          <label className="block space-y-2">
            <span className="text-sm text-brand-dark">Password</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-lg border border-brand-muted bg-white px-3 py-2 text-brand-dark outline-none ring-brand focus:ring-2"
              autoComplete="current-password"
              required
            />
          </label>

          {error && (
            <p className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || !isSupabaseConfigured}
            className="w-full rounded-lg bg-brand px-4 py-2 font-medium text-white transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  )
}
