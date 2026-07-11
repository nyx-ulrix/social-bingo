import type { PlayerRegistration } from '../hooks/usePlayer'
import { AppLogo } from './AppLogo'

type PlayerNamePromptProps = {
  onSubmit: (registration: PlayerRegistration) => Promise<boolean>
  registering: boolean
  error: string | null
}

export function PlayerNamePrompt({ onSubmit, registering, error }: PlayerNamePromptProps) {
  return (
    <div className="player-prompt">
      <div className="player-prompt__card">
        <AppLogo variant="login" />
        <h1 className="player-prompt__title">Cirrus Bingo</h1>
        <p className="player-prompt__subtitle">
          Enter your name and suballiance number to continue
        </p>
        <form
          className="player-prompt__form"
          onSubmit={async (event) => {
            event.preventDefault()
            const form = event.currentTarget
            const nameInput = form.elements.namedItem('name') as HTMLInputElement
            const numberInput = form.elements.namedItem('suballianceNumber') as HTMLInputElement
            await onSubmit({
              displayName: nameInput.value,
              suballianceNumber: numberInput.value,
            })
          }}
        >
          <input
            className="player-prompt__input"
            type="text"
            name="name"
            placeholder="Your name"
            autoComplete="name"
            autoFocus
            maxLength={50}
            disabled={registering}
            required
          />
          <input
            className="player-prompt__input"
            type="text"
            name="suballianceNumber"
            placeholder="Suballiance number (e.g. 1 or 01)"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={20}
            disabled={registering}
            required
          />
          {error ? <p className="player-prompt__error">{error}</p> : null}
          <button className="player-prompt__submit" type="submit" disabled={registering}>
            {registering ? 'Loading…' : 'Continue'}
          </button>
        </form>
      </div>
    </div>
  )
}
