type WinnerBadgeProps = {
  hasWon: boolean
  winDescription?: string | null
  compact?: boolean
}

export function WinnerBadge({ hasWon, winDescription, compact = false }: WinnerBadgeProps) {
  if (!hasWon) {
    return <span className="text-brand-dark/60">Playing</span>
  }

  if (compact) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-900">
        🏆 Winner
      </span>
    )
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-900">
      🏆 Winner
      {winDescription ? <span className="text-amber-800/80">· {winDescription}</span> : null}
    </span>
  )
}
