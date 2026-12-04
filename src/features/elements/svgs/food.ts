import type { StickerElement } from '../catalog'
import { C, O, face, svg } from './shared'

const ring = (cx: number, cy: number, r1: number, r2: number) =>
  `M${cx - r1} ${cy} A${r1} ${r1} 0 1 0 ${cx + r1} ${cy} A${r1} ${r1} 0 1 0 ${cx - r1} ${cy} Z ` +
  `M${cx - r2} ${cy} A${r2} ${r2} 0 1 1 ${cx + r2} ${cy} A${r2} ${r2} 0 1 1 ${cx - r2} ${cy} Z`

export const food: StickerElement[] = [
  {
    id: 'food-onigiri',
    category: 'food',
    name: 'Onigiri',
    svg: svg(
      `<path d="M50 10 C60 10 92 66 88 80 C85 90 15 90 12 80 C8 66 40 10 50 10 Z" fill="${C.white}" ${O}/>` +
        `<rect x="34" y="64" width="32" height="24" rx="3" fill="${C.ink}"/>` +
        face(50, 50, 1.3),
    ),
  },
  {
    id: 'food-boba',
    category: 'food',
    name: 'Boba tea',
    svg: svg(
      `<rect x="56" y="4" width="8" height="34" rx="3" fill="${C.pinkDeep}" ${O} transform="rotate(12 60 20)"/>` +
        `<path d="M24 34 L76 34 L68 92 L32 92 Z" fill="${C.peach}" ${O}/>` +
        `<ellipse cx="50" cy="34" rx="28" ry="7" fill="${C.lavender}" ${O}/>` +
        `<circle cx="40" cy="84" r="4" fill="${C.ink}"/><circle cx="50" cy="86" r="4" fill="${C.ink}"/><circle cx="60" cy="84" r="4" fill="${C.ink}"/><circle cx="45" cy="77" r="4" fill="${C.ink}"/><circle cx="56" cy="77" r="4" fill="${C.ink}"/>` +
        face(50, 56, 1.2),
    ),
  },
  {
    id: 'food-strawberry',
    category: 'food',
    name: 'Strawberry',
    svg: svg(
      `<path d="M50 94 C20 82 12 48 24 34 C34 24 66 24 76 34 C88 48 80 82 50 94 Z" fill="${C.red}" ${O}/>` +
        `<path d="M30 30 L40 26 L42 14 L50 24 L58 14 L60 26 L70 30 L56 34 L50 30 L44 34 Z" fill="${C.green}" ${O}/>` +
        `<g fill="${C.yellow}"><ellipse cx="32" cy="48" rx="1.6" ry="2.4"/><ellipse cx="68" cy="48" rx="1.6" ry="2.4"/><ellipse cx="36" cy="72" rx="1.6" ry="2.4"/><ellipse cx="64" cy="72" rx="1.6" ry="2.4"/><ellipse cx="50" cy="82" rx="1.6" ry="2.4"/></g>` +
        face(50, 56, 1.2),
    ),
  },
  {
    id: 'food-donut',
    category: 'food',
    name: 'Donut',
    svg: svg(
      `<path d="${ring(50, 52, 40, 12)}" fill="${C.tan}" fill-rule="evenodd" ${O}/>` +
        `<path d="M18 46 C16 30 32 16 50 16 C70 16 86 30 82 48 C80 56 74 52 70 58 C66 64 60 56 56 62 C52 66 46 60 42 64 C36 68 32 58 26 60 C20 62 18 54 18 46 Z M38 52 A12 12 0 1 0 62 52 A12 12 0 1 0 38 52 Z" fill="${C.pink}" fill-rule="evenodd" ${O}/>` +
        `<g stroke-width="3" stroke-linecap="round"><path d="M30 34 l4 -3" stroke="${C.blue}"/><path d="M66 30 l4 3" stroke="${C.yellow}"/><path d="M48 24 l4 1" stroke="${C.mint}"/><path d="M72 44 l3 -4" stroke="${C.lavender}"/><path d="M26 48 l2 4" stroke="${C.yellow}"/></g>` +
        face(50, 79, 0.8, { blush: false }),
    ),
  },
  {
    id: 'food-cupcake',
    category: 'food',
    name: 'Cupcake',
    svg: svg(
      `<path d="M24 56 L76 56 L68 92 L32 92 Z" fill="${C.mint}" ${O}/>` +
        `<path d="M38 58 L40 90 M50 58 L50 90 M62 58 L60 90" stroke="${C.ink}" stroke-width="2" opacity="0.35"/>` +
        `<path d="M18 58 C12 46 24 36 32 38 C32 24 48 18 56 26 C66 20 80 30 76 40 C88 42 88 58 80 58 Z" fill="${C.pink}" ${O}/>` +
        `<circle cx="56" cy="18" r="7" fill="${C.red}" ${O}/><path d="M56 11 Q58 4 64 4" fill="none" ${O}/>` +
        face(50, 74, 1.1),
    ),
  },
  {
    id: 'food-ice-cream',
    category: 'food',
    name: 'Ice cream',
    svg: svg(
      `<path d="M30 54 L70 54 L50 96 Z" fill="${C.tan}" ${O}/>` +
        `<path d="M38 62 L58 80 M48 58 L64 66 M62 62 L44 82" stroke="${C.ink}" stroke-width="2" opacity="0.35"/>` +
        `<path d="M24 52 C20 30 34 16 50 16 C66 16 80 30 76 52 C74 60 68 54 64 60 C60 66 56 56 50 62 C44 66 40 56 36 60 C30 64 26 60 24 52 Z" fill="${C.mint}" ${O}/>` +
        face(50, 38, 1.2),
    ),
  },
]
