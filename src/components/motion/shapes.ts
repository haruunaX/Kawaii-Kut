/** Shared hand-drawn doodle shapes (24px grid, cocoa outline, one pastel fill). */

export const COCOA = '#4A3540'

export const PALETTE = {
  pink: '#FF8FB8',
  pinkDeep: '#F2669B',
  lavender: '#C8B6FF',
  mint: '#A8E6CF',
  sky: '#9ED8F5',
  butter: '#FFE38A',
  peach: '#FFC4A3',
} as const

export const HEART_PATH =
  'M12 20.4C6.2 16.6 2.6 13.1 2.6 8.9 2.6 6.1 4.8 3.9 7.5 3.9c1.9 0 3.5 1 4.5 2.6 1-1.6 2.6-2.6 4.5-2.6 2.7 0 4.9 2.2 4.9 5 0 4.2-3.6 7.7-9.4 11.5Z'

export const SPARKLE_PATH =
  'M12 2.5c.7 5.3 3.7 8.3 9.5 9.5-5.8 1.2-8.8 4.2-9.5 9.5-.7-5.3-3.7-8.3-9.5-9.5 5.8-1.2 8.8-4.2 9.5-9.5Z'

export const CLOUD_PATH =
  'M7.2 18.6h10.2a3.9 3.9 0 0 0 .5-7.8 5.6 5.6 0 0 0-10.8-1.2A4.5 4.5 0 0 0 7.2 18.6Z'

function starPath(cx: number, cy: number, outer: number, inner: number): string {
  const pts: string[] = []
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner
    const a = (-90 + i * 36) * (Math.PI / 180)
    pts.push(`${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`)
  }
  return `M${pts.join('L')}Z`
}

export const STAR_PATH = starPath(12, 12.8, 9.6, 4.6)

export type DoodleKind = 'heart' | 'star' | 'cloud' | 'sparkle'

export const DOODLE_PATHS: Record<DoodleKind, string> = {
  heart: HEART_PATH,
  star: STAR_PATH,
  cloud: CLOUD_PATH,
  sparkle: SPARKLE_PATH,
}
