import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
    isActive
      ? 'bg-white/20 text-white'
      : 'text-white/80 hover:bg-white/10 hover:text-white'
  }`

export function Layout() {
  const { signOut } = useAuth()

  return (
    <div className="min-h-screen bg-white text-brand-dark">
      <header className="border-b border-brand-muted bg-brand text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <div className="flex items-center gap-3">
            <img
              src={`${import.meta.env.BASE_URL}app-icon.jpg`}
              alt="Social Bingo"
              className="h-10 w-10 rounded-lg object-cover"
            />
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-white/80">Live event</p>
              <h1 className="text-xl font-semibold">Social Bingo Dashboard</h1>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-2">
            <NavLink to="/" end className={navLinkClass}>
              Scoreboard
            </NavLink>
            <NavLink to="/gallery" className={navLinkClass}>
              Gallery
            </NavLink>
            <NavLink to="/winners" className={navLinkClass}>
              Winners
            </NavLink>
            <button
              type="button"
              onClick={() => signOut()}
              className="rounded-lg border border-white/30 px-3 py-2 text-sm text-white transition-colors hover:bg-white/10"
            >
              Logout
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
