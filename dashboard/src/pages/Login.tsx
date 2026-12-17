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
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#3d295a] px-4 py-8 text-white">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <img
            src={`${import.meta.env.BASE_URL}app-icon.jpg`}
            alt="Social Bingo"
            className="mb-4 h-24 w-24 rounded-2xl object-cover shadow-lg"
          />
          <p className="text-sm uppercase tracking-[0.2em] text-white/70">Organizer access</p>
          <h1 className="mt-2 text-3xl font-semibold text-white">Social Bingo Dashboard</h1>
          <p className="mt-2 text-sm text-white/80">
            Sign in with your organizer account to monitor the live scoreboard and photo gallery.
          </p>
        </div>

        {!isSupabaseConfigured && (
          <p className="mb-4 rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-sm text-white/90">
            Supabase is not configured. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to `.env`.
          </p>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>
          <label className="block space-y-2">
            <span className="text-sm text-white/90">Email</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-lg border border-white/25 bg-white/10 px-3 py-2 text-white placeholder-white/40 outline-none ring-white focus:ring-2"
              autoComplete="email"
              required
            />
          </label>

          <label className="block space-y-2">
            <span className="text-sm text-white/90">Password</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-lg border border-white/25 bg-white/10 px-3 py-2 text-white placeholder-white/40 outline-none ring-white focus:ring-2"
              autoComplete="current-password"
              required
            />
          </label>

          {error && (
            <p className="rounded-lg border border-red-300/40 bg-red-500/20 px-3 py-2 text-sm text-red-100">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || !isSupabaseConfigured}
            className="w-full rounded-lg bg-white px-4 py-2 font-medium text-[#3d295a] transition hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  )
}
