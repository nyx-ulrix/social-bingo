import { useEffect } from 'react'
import { describeWinType } from '../lib/bingoWin'

type WinOverlayProps = {
  playerName: string
  winningLine: number[]
  onDismiss: () => void
}

export function WinOverlay({ playerName, winningLine, onDismiss }: WinOverlayProps) {
  const winType = describeWinType(winningLine)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onDismiss()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onDismiss])

  return (
    <div className="win-overlay" role="dialog" aria-modal="true" aria-label="You won">
      <div className="win-overlay__card">
        <p className="win-overlay__badge">Bingo!</p>
        <h2 className="win-overlay__title">You won!</h2>
        <p className="win-overlay__message">
          {playerName} completed a {winType}.
        </p>
        <button type="button" className="win-overlay__button" onClick={onDismiss}>
          Keep playing
        </button>
      </div>
    </div>
  )
}
