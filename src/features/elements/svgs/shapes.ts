import type { StickerElement } from '../catalog'
import { C, O, heartPath, starPath, svg } from './shared'

const scallops = Array.from({ length: 12 }, (_, i) => {
  const a = (i * Math.PI) / 6
  return `<circle cx="${(50 + 36 * Math.cos(a)).toFixed(1)}" cy="${(50 + 36 * Math.sin(a)).toFixed(1)}" r="11" fill="${C.lavender}" ${O}/>`
}).join('')

export const shapes: StickerElement[] = [
  {
    id: 'shape-speech',
    category: 'shapes',
    name: 'Speech bubble',
    svg: svg(
      `<path d="M18 16 H82 Q92 16 92 26 V60 Q92 70 82 70 H46 L26 88 L30 70 H18 Q8 70 8 60 V26 Q8 16 18 16 Z" fill="${C.white}" ${O}/>`,
    ),
  },
  {
    id: 'shape-thought',
    category: 'shapes',
    name: 'Thought bubble',
    svg: svg(
      `<path d="M24 62 C8 62 6 42 20 38 C18 22 38 14 48 24 C56 10 80 14 80 30 C96 32 96 58 80 60 C76 72 56 72 50 64 C42 72 28 70 24 62 Z" fill="${C.white}" ${O}/>` +
        `<circle cx="24" cy="78" r="7" fill="${C.white}" ${O}/><circle cx="12" cy="90" r="4" fill="${C.white}" ${O}/>`,
    ),
  },
  {
    id: 'shape-badge',
    category: 'shapes',
    name: 'Badge',
    svg: svg(
      scallops +
        `<circle cx="50" cy="50" r="38" fill="${C.lavender}"/>` +
        `<circle cx="50" cy="50" r="27" fill="${C.cream}" ${O}/>` +
        `<path d="${starPath(50, 52, 16, 7, 5)}" fill="${C.yellow}" ${O}/>`,
    ),
  },
  {
    id: 'shape-bow',
    category: 'shapes',
    name: 'Bow',
    svg: svg(
      `<path d="M44 52 L36 86 L46 80 L52 88 L56 54 Z" fill="${C.pinkDeep}" ${O}/>` +
        `<path d="M50 46 C36 26 10 24 10 42 C10 62 36 62 50 50 Z" fill="${C.pinkDeep}" ${O}/>` +
        `<path d="M50 46 C64 26 90 24 90 42 C90 62 64 62 50 50 Z" fill="${C.pinkDeep}" ${O}/>` +
        `<rect x="42" y="38" width="16" height="20" rx="6" fill="${C.pink}" ${O}/>`,
    ),
  },
  {
    id: 'shape-wow',
    category: 'shapes',
    name: 'WOW burst',
    svg: svg(
      `<path d="${starPath(50, 50, 48, 36, 14)}" fill="${C.yellow}" ${O}/>` +
        `<text x="50" y="59" text-anchor="middle" font-family="Fredoka, 'Arial Rounded MT Bold', Arial, sans-serif" font-weight="700" font-size="26" fill="${C.pinkDeep}" stroke="${C.ink}" stroke-width="1.5">WOW!</text>`,
    ),
  },
  {
    id: 'shape-tag',
    category: 'shapes',
    name: 'Heart tag',
    svg: svg(
      `<path d="M14 30 H70 L90 50 L70 70 H14 Q8 70 8 64 V36 Q8 30 14 30 Z" fill="${C.mint}" ${O}/>` +
        `<circle cx="74" cy="50" r="4" fill="${C.white}" ${O}/>` +
        `<path d="${heartPath(36, 50, 0.32)}" fill="${C.pinkDeep}" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/>`,
    ),
  },
]
