type LogoMarkProps = {
  size?: number
  className?: string
}

/**
 * Kawaii Kut mark: a round pink sticker with a white die-cut border,
 * a kawaii face, a peeling corner and a tiny pair of scissors.
 */
export function LogoMark({ size = 40, className }: LogoMarkProps) {
  return (
    <svg
      role="img"
      aria-label="Kawaii Kut"
      viewBox="0 0 120 120"
      width={size}
      height={size}
      className={className}
    >
      {/* soft shadow */}
      <ellipse cx="60" cy="112" rx="34" ry="5" fill="#3b2f4a" opacity="0.12" />
      {/* white die-cut border */}
      <circle cx="58" cy="62" r="50" fill="#ffffff" stroke="#f3d9e6" strokeWidth="2" />
      {/* sticker body */}
      <circle cx="58" cy="62" r="41" fill="#ffb7d5" />
      <ellipse cx="44" cy="40" rx="12" ry="6" fill="#ffffff" opacity="0.45" transform="rotate(-25 44 40)" />
      {/* face */}
      <ellipse cx="44" cy="62" rx="4.5" ry="5.5" fill="#3b2f4a" />
      <ellipse cx="72" cy="62" rx="4.5" ry="5.5" fill="#3b2f4a" />
      <circle cx="45.5" cy="60" r="1.6" fill="#ffffff" />
      <circle cx="73.5" cy="60" r="1.6" fill="#ffffff" />
      <ellipse cx="36" cy="72" rx="6" ry="3.5" fill="#ff7eb6" opacity="0.7" />
      <ellipse cx="80" cy="72" rx="6" ry="3.5" fill="#ff7eb6" opacity="0.7" />
      <path
        d="M52 71 Q55 76 58 71 Q61 76 64 71"
        fill="none"
        stroke="#3b2f4a"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* peeling corner */}
      <path d="M80 106 Q98 102 104 84 L88 90 Z" fill="#e9e2f0" stroke="#d9c8ff" strokeWidth="1.5" strokeLinejoin="round" />
      {/* scissors */}
      <g transform="translate(98 22) rotate(-40)" stroke="#3b2f4a" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M-1 -1 L20 -9 L4 3 Z" fill="#b8f2e6" />
        <path d="M-1 1 L20 9 L4 -3 Z" fill="#b8f2e6" />
        <circle cx="-7" cy="-5" r="4.5" fill="#ff7eb6" />
        <circle cx="-7" cy="5" r="4.5" fill="#ff7eb6" />
        <circle cx="1" cy="0" r="1.2" fill="#3b2f4a" stroke="none" />
      </g>
    </svg>
  )
}

type LogoProps = {
  size?: number
  showWordmark?: boolean
  className?: string
}

export function Logo({ size = 40, showWordmark = false, className }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2 ${className ?? ''}`}>
      <LogoMark size={size} />
      {showWordmark && (
        <span
          className="font-bold tracking-wide whitespace-nowrap text-pink-deep"
          style={{ fontSize: size * 0.62 }}
        >
          Kawaii Kut
        </span>
      )}
    </span>
  )
}
