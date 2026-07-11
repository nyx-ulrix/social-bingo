type AppLogoProps = {
  variant?: 'login' | 'header'
}

export function AppLogo({ variant = 'login' }: AppLogoProps) {
  return (
    <img
      src="/app-icon.jpg"
      alt="Helix Cirrus"
      className={`app-logo app-logo--${variant}`}
      width={variant === 'header' ? 36 : 120}
      height={variant === 'header' ? 36 : 120}
    />
  )
}
