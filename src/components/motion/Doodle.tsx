import { COCOA, DOODLE_PATHS, type DoodleKind } from './shapes'

export function Doodle({ kind, color, size = 24 }: { kind: DoodleKind; color: string; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false">
      <path
        d={DOODLE_PATHS[kind]}
        fill={color}
        stroke={COCOA}
        strokeWidth={kind === 'sparkle' ? 1.6 : 1.8}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {kind === 'heart' && (
        <path d="M6.4 7.6c.4-.9 1.1-1.4 2-1.5" fill="none" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" opacity="0.85" />
      )}
      {kind === 'cloud' && (
        <path d="M9.4 9.9c.6-.9 1.5-1.4 2.6-1.5" fill="none" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" opacity="0.85" />
      )}
    </svg>
  )
}
