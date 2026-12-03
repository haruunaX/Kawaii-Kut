import type { StickerElement } from '../catalog'
import { C, O, face, starPath, svg } from './shared'

const rays = Array.from({ length: 8 }, (_, i) => {
  const a = (i * Math.PI) / 4
  const x1 = 50 + 32 * Math.cos(a)
  const y1 = 50 + 32 * Math.sin(a)
  const x2 = 50 + 44 * Math.cos(a)
  const y2 = 50 + 44 * Math.sin(a)
  return `M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}`
}).join(' ')

const petals = Array.from({ length: 5 }, (_, i) => {
  const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5
  return `<circle cx="${(50 + 21 * Math.cos(a)).toFixed(1)}" cy="${(44 + 21 * Math.sin(a)).toFixed(1)}" r="15" fill="${C.pink}" ${O}/>`
}).join('')

export const nature: StickerElement[] = [
  {
    id: 'nature-cloud',
    category: 'nature',
    name: 'Cloud',
    svg: svg(
      `<path d="M26 76 C10 76 6 56 22 52 C20 34 42 26 50 38 C56 22 82 26 80 46 C96 48 94 76 76 76 Z" fill="${C.white}" ${O}/>` +
        face(50, 58, 1.2),
    ),
  },
  {
    id: 'nature-rainbow',
    category: 'nature',
    name: 'Rainbow',
    svg: svg(
      `<path d="M10 74 A40 40 0 0 1 90 74" fill="none" stroke="${C.red}" stroke-width="8"/>` +
        `<path d="M18 74 A32 32 0 0 1 82 74" fill="none" stroke="${C.yellow}" stroke-width="8"/>` +
        `<path d="M26 74 A24 24 0 0 1 74 74" fill="none" stroke="${C.mint}" stroke-width="8"/>` +
        `<path d="M34 74 A16 16 0 0 1 66 74" fill="none" stroke="${C.lavender}" stroke-width="8"/>` +
        `<path d="M4 82 C0 74 8 66 16 70 C20 62 32 66 30 74 C36 76 34 86 26 86 L10 86 C6 86 4 84 4 82 Z" fill="${C.white}" ${O}/>` +
        `<path d="M70 82 C66 74 74 66 82 70 C86 62 98 66 96 74 C100 78 98 86 92 86 L76 86 C72 86 70 84 70 82 Z" fill="${C.white}" ${O}/>`,
    ),
  },
  {
    id: 'nature-flower',
    category: 'nature',
    name: 'Flower',
    svg: svg(
      `<path d="M50 62 L50 94" ${O}/><path d="M50 84 C40 76 30 80 28 86 C36 90 44 88 50 84 Z" fill="${C.green}" ${O}/>` +
        petals +
        `<circle cx="50" cy="44" r="15" fill="${C.yellow}" ${O}/>` +
        face(50, 45, 0.8),
    ),
  },
  {
    id: 'nature-leaf',
    category: 'nature',
    name: 'Leaf',
    svg: svg(
      `<path d="M16 86 C14 44 46 14 88 12 C90 54 58 86 16 86 Z" fill="${C.green}" ${O}/>` +
        `<path d="M16 86 Q46 56 74 26" fill="none" stroke="${C.ink}" stroke-width="2" opacity="0.4"/>` +
        face(54, 50, 1.1),
    ),
  },
  {
    id: 'nature-sun',
    category: 'nature',
    name: 'Sun',
    svg: svg(
      `<path d="${rays}" stroke="${C.orange}" stroke-width="7" stroke-linecap="round"/>` +
        `<circle cx="50" cy="50" r="26" fill="${C.yellow}" ${O}/>` +
        face(50, 52, 1.1),
    ),
  },
  {
    id: 'nature-moon',
    category: 'nature',
    name: 'Moon',
    svg: svg(
      `<path d="M60 8 A42 42 0 1 0 92 70 A32 32 0 1 1 60 8 Z" fill="${C.yellow}" ${O}/>` +
        face(40, 58, 1.1, { eyes: 'closed', mouth: 'small' }) +
        `<path d="${starPath(82, 22, 9, 4, 5)}" fill="${C.lavender}" ${O}/>`,
    ),
  },
]
