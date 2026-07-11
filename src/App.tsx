import { BingoGrid } from './components/BingoGrid'
import { PlayerNamePrompt } from './components/PlayerNamePrompt'
import { usePlayer } from './hooks/usePlayer'
import './styles/app.css'

function App() {
  const { player, loading, registering, error, register, signOut, invalidateSession } = usePlayer()

  if (loading) {
    return (
      <div className="app">
        <div className="status-message">Loading…</div>
      </div>
    )
  }

  if (!player) {
    return (
      <div className="app app--login">
        <PlayerNamePrompt
          onSubmit={register}
          registering={registering}
          error={error}
        />
      </div>
    )
  }

  return (
    <div className="app">
      <BingoGrid
        player={player}
        onSignOut={signOut}
        onSessionInvalid={() =>
          invalidateSession('Your session expired. Please sign in again with your name and suballiance number.')
        }
      />
    </div>
  )
}

export default App
