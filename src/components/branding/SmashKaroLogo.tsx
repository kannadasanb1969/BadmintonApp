import type { CSSProperties } from 'react'

type Props = {
  className?: string
  style?: CSSProperties
  tagline?: boolean
}

/** Shared SmashKaro wordmark matching the Player mobile application's branding. */
export function SmashKaroLogo({ className = '', style, tagline = false }: Props) {
  return <span className={`sk-brand-lockup ${className}`.trim()} style={style} aria-label="SmashKaro">
    <span className="sk-brand-name">Smash<span>Karo</span></span>
    {tagline && <span className="sk-brand-tagline">PLAY · BOOK · COMPETE</span>}
  </span>
}
