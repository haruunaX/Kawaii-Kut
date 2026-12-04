/** Shared palette and helpers for the built-in element artwork (viewBox 0 0 100 100). */
export const C = {
  // House palette (see src/styles/global.css): cocoa outlines, candy pastels.
  ink: '#4A3540', // cocoa
  white: '#FFFFFF',
  cream: '#FFF4F8', // blush cream
  pink: '#FF8FB8', // candy pink
  pinkDeep: '#F2669B',
  mint: '#A8E6CF',
  lavender: '#C8B6FF',
  yellow: '#FFE38A', // butter
  blue: '#9ED8F5', // sky
  // Supporting tones, softened to sit with the pastels above.
  green: '#8FD9A8',
  orange: '#FFB385',
  red: '#FF7E8F',
  brown: '#C99A80',
  tan: '#F6D2A2',
  peach: '#FFC4A3',
} as const

/** Outline attributes used by every element. */
export const O = `stroke="${C.ink}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`

export const svg = (inner: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${inner}</svg>`

type FaceOptions = {
  eyes?: 'dot' | 'happy' | 'closed' | 'heart' | 'star' | 'wink'
  mouth?: 'smile' | 'w' | 'open' | 'tongue' | 'small' | 'none'
  blush?: boolean
  spread?: number
}

/** A kawaii face centered on (cx, cy). */
export function face(cx: number, cy: number, s = 1, opts: FaceOptions = {}): string {
  const { eyes = 'dot', mouth = 'w', blush = true, spread = 12 } = opts
  const lx = cx - spread * s
  const rx = cx + spread * s
  const ey = cy - 4 * s
  const parts: string[] = []

  const eye = (x: number, kind: FaceOptions['eyes']) => {
    switch (kind) {
      case 'happy':
        return `<path d="M${x - 4 * s} ${ey + 1 * s} Q${x} ${ey - 5 * s} ${x + 4 * s} ${ey + 1 * s}" fill="none" ${O}/>`
      case 'closed':
        return `<path d="M${x - 4 * s} ${ey} Q${x} ${ey + 4 * s} ${x + 4 * s} ${ey}" fill="none" ${O}/>`
      case 'heart':
        return `<path d="M${x} ${ey + 4 * s} C${x - 7 * s} ${ey - 1 * s} ${x - 4 * s} ${ey - 6 * s} ${x} ${ey - 2 * s} C${x + 4 * s} ${ey - 6 * s} ${x + 7 * s} ${ey - 1 * s} ${x} ${ey + 4 * s} Z" fill="${C.pinkDeep}" stroke="${C.ink}" stroke-width="1.5" stroke-linejoin="round"/>`
      case 'star':
        return `<path d="${starPath(x, ey, 6 * s, 2.6 * s, 5)}" fill="${C.yellow}" stroke="${C.ink}" stroke-width="1.5" stroke-linejoin="round"/>`
      case 'wink':
        return `<path d="M${x - 4 * s} ${ey - 3 * s} L${x + 3 * s} ${ey} L${x - 4 * s} ${ey + 3 * s}" fill="none" ${O}/>`
      default:
        return (
          `<ellipse cx="${x}" cy="${ey}" rx="${3.6 * s}" ry="${4.4 * s}" fill="${C.ink}"/>` +
          `<circle cx="${x + 1.2 * s}" cy="${ey - 1.6 * s}" r="${1.3 * s}" fill="${C.white}"/>`
        )
    }
  }

  parts.push(eye(lx, eyes))
  parts.push(eye(rx, eyes === 'wink' ? 'dot' : eyes))

  if (blush) {
    parts.push(
      `<ellipse cx="${lx - 5 * s}" cy="${cy + 5 * s}" rx="${4.5 * s}" ry="${2.6 * s}" fill="${C.pinkDeep}" opacity="0.55"/>`,
      `<ellipse cx="${rx + 5 * s}" cy="${cy + 5 * s}" rx="${4.5 * s}" ry="${2.6 * s}" fill="${C.pinkDeep}" opacity="0.55"/>`,
    )
  }

  const my = cy + 4 * s
  switch (mouth) {
    case 'smile':
      parts.push(`<path d="M${cx - 5 * s} ${my} Q${cx} ${my + 6 * s} ${cx + 5 * s} ${my}" fill="none" ${O}/>`)
      break
    case 'open':
      parts.push(
        `<path d="M${cx - 5 * s} ${my - 1 * s} Q${cx} ${my + 9 * s} ${cx + 5 * s} ${my - 1 * s} Z" fill="${C.red}" ${O}/>`,
      )
      break
    case 'tongue':
      parts.push(
        `<path d="M${cx - 5 * s} ${my} Q${cx} ${my + 5 * s} ${cx + 5 * s} ${my}" fill="none" ${O}/>`,
        `<path d="M${cx - 1 * s} ${my + 2.5 * s} Q${cx + 2 * s} ${my + 9 * s} ${cx + 4.5 * s} ${my + 1.5 * s}" fill="${C.red}" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/>`,
      )
      break
    case 'none':
      break
    case 'small':
      parts.push(`<path d="M${cx - 2 * s} ${my} Q${cx} ${my + 2.5 * s} ${cx + 2 * s} ${my}" fill="none" ${O}/>`)
      break
    default:
      parts.push(
        `<path d="M${cx - 5 * s} ${my} Q${cx - 2.5 * s} ${my + 4 * s} ${cx} ${my} Q${cx + 2.5 * s} ${my + 4 * s} ${cx + 5 * s} ${my}" fill="none" ${O}/>`,
      )
  }
  return parts.join('')
}

/** Path data for a star / burst with `points` spikes. */
export function starPath(cx: number, cy: number, outer: number, inner: number, points: number): string {
  const pts: string[] = []
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner
    const a = -Math.PI / 2 + (i * Math.PI) / points
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`)
  }
  return `M${pts.join(' L')} Z`
}

/** Heart path fitting roughly a 72×70 box centered on (cx, cy), scaled by s. */
export function heartPath(cx: number, cy: number, s = 1): string {
  const p = (x: number, y: number) => `${(cx + x * s).toFixed(1)} ${(cy + y * s).toFixed(1)}`
  return `M${p(0, 36)} C${p(-30, 16)} ${p(-42, -2)} ${p(-36, -18)} C${p(-30, -34)} ${p(-8, -36)} ${p(0, -20)} C${p(8, -36)} ${p(30, -34)} ${p(36, -18)} C${p(42, -2)} ${p(30, 16)} ${p(0, 36)} Z`
}
