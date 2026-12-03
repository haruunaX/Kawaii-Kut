import type { StickerElement } from '../catalog'
import { C, O, face, heartPath, starPath, svg } from './shared'

const sparkle = (cx: number, cy: number, r: number) =>
  `M${cx} ${cy - r} C${cx + r * 0.12} ${cy - r * 0.12} ${cx + r * 0.12} ${cy - r * 0.12} ${cx + r} ${cy} C${cx + r * 0.12} ${cy + r * 0.12} ${cx + r * 0.12} ${cy + r * 0.12} ${cx} ${cy + r} C${cx - r * 0.12} ${cy + r * 0.12} ${cx - r * 0.12} ${cy + r * 0.12} ${cx - r} ${cy} C${cx - r * 0.12} ${cy - r * 0.12} ${cx - r * 0.12} ${cy - r * 0.12} ${cx} ${cy - r} Z`

export const heartsStars: StickerElement[] = [
  {
    id: 'heart-cute',
    category: 'hearts-stars',
    name: 'Heart',
    svg: svg(
      `<path d="${heartPath(50, 50, 1.15)}" fill="${C.pinkDeep}" ${O}/>` +
        `<ellipse cx="30" cy="32" rx="7" ry="4" fill="${C.white}" opacity="0.6" transform="rotate(-35 30 32)"/>` +
        face(50, 48, 1.3),
    ),
  },
  {
    id: 'heart-double',
    category: 'hearts-stars',
    name: 'Two hearts',
    svg: svg(
      `<path d="${heartPath(36, 56, 0.85)}" fill="${C.pink}" ${O}/>` +
        `<path d="${heartPath(66, 40, 0.7)}" fill="${C.pinkDeep}" ${O}/>`,
    ),
  },
  {
    id: 'heart-plain',
    category: 'hearts-stars',
    name: 'Simple heart',
    svg: svg(
      `<path d="${heartPath(50, 50, 1.15)}" fill="${C.red}" ${O}/>` +
        `<ellipse cx="30" cy="32" rx="7" ry="4" fill="${C.white}" opacity="0.6" transform="rotate(-35 30 32)"/>`,
    ),
  },
  {
    id: 'star-sparkle',
    category: 'hearts-stars',
    name: 'Sparkles',
    svg: svg(
      `<path d="${sparkle(42, 54, 36)}" fill="${C.yellow}" ${O}/>` +
        `<path d="${sparkle(80, 20, 14)}" fill="${C.mint}" ${O}/>`,
    ),
  },
  {
    id: 'star-cute',
    category: 'hearts-stars',
    name: 'Star',
    svg: svg(`<path d="${starPath(50, 54, 44, 22, 5)}" fill="${C.yellow}" ${O}/>` + face(50, 58, 1.2)),
  },
  {
    id: 'star-shooting',
    category: 'hearts-stars',
    name: 'Shooting star',
    svg: svg(
      `<path d="M12 86 Q40 60 58 44" fill="none" stroke="${C.lavender}" stroke-width="8" stroke-linecap="round"/>` +
        `<path d="M8 72 Q34 52 52 36" fill="none" stroke="${C.mint}" stroke-width="6" stroke-linecap="round"/>` +
        `<path d="M26 94 Q50 70 66 52" fill="none" stroke="${C.pink}" stroke-width="6" stroke-linecap="round"/>` +
        `<path d="${starPath(68, 32, 28, 13, 5)}" fill="${C.yellow}" ${O}/>` +
        face(68, 35, 0.8, { blush: false }),
    ),
  },
]
