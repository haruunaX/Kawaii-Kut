import type { StickerElement } from '../catalog'
import { C, O, face, svg } from './shared'

export const animals: StickerElement[] = [
  {
    id: 'animal-bunny',
    category: 'animals',
    name: 'Bunny',
    svg: svg(
      `<ellipse cx="36" cy="28" rx="9" ry="22" fill="${C.white}" ${O} transform="rotate(-10 36 28)"/>` +
        `<ellipse cx="36" cy="30" rx="4" ry="14" fill="${C.pink}" transform="rotate(-10 36 30)"/>` +
        `<ellipse cx="64" cy="28" rx="9" ry="22" fill="${C.white}" ${O} transform="rotate(10 64 28)"/>` +
        `<ellipse cx="64" cy="30" rx="4" ry="14" fill="${C.pink}" transform="rotate(10 64 30)"/>` +
        `<ellipse cx="50" cy="64" rx="32" ry="28" fill="${C.white}" ${O}/>` +
        face(50, 66, 1.3),
    ),
  },
  {
    id: 'animal-cat',
    category: 'animals',
    name: 'Kitty',
    svg: svg(
      `<path d="M20 50 L24 14 L46 32 Z" fill="${C.lavender}" ${O}/>` +
        `<path d="M80 50 L76 14 L54 32 Z" fill="${C.lavender}" ${O}/>` +
        `<path d="M26 40 L27 24 L38 33 Z" fill="${C.pink}"/><path d="M74 40 L73 24 L62 33 Z" fill="${C.pink}"/>` +
        `<ellipse cx="50" cy="60" rx="36" ry="30" fill="${C.lavender}" ${O}/>` +
        face(50, 62, 1.3, { mouth: 'w' }) +
        `<path d="M10 60 L24 62 M10 70 L24 67 M90 60 L76 62 M90 70 L76 67" ${O}/>`,
    ),
  },
  {
    id: 'animal-bear',
    category: 'animals',
    name: 'Bear',
    svg: svg(
      `<circle cx="24" cy="30" r="12" fill="${C.brown}" ${O}/><circle cx="24" cy="30" r="5" fill="${C.pink}"/>` +
        `<circle cx="76" cy="30" r="12" fill="${C.brown}" ${O}/><circle cx="76" cy="30" r="5" fill="${C.pink}"/>` +
        `<circle cx="50" cy="56" r="34" fill="${C.brown}" ${O}/>` +
        `<ellipse cx="50" cy="68" rx="14" ry="10" fill="${C.cream}" ${O}/>` +
        `<ellipse cx="50" cy="64" rx="4" ry="3" fill="${C.ink}"/>` +
        face(50, 54, 1.3, { mouth: 'none', spread: 13 }) +
        `<path d="M46 70 Q50 74 54 70" fill="none" ${O}/>`,
    ),
  },
  {
    id: 'animal-chick',
    category: 'animals',
    name: 'Chick',
    svg: svg(
      `<path d="M46 18 Q44 8 50 6 Q50 12 56 10 Q54 16 52 20" fill="${C.yellow}" ${O}/>` +
        `<circle cx="50" cy="56" r="36" fill="${C.yellow}" ${O}/>` +
        `<path d="M15 58 Q6 62 14 70" fill="none" ${O}/><path d="M85 58 Q94 62 86 70" fill="none" ${O}/>` +
        face(50, 52, 1.4, { mouth: 'small' }) +
        `<path d="M44 60 L56 60 L50 68 Z" fill="${C.orange}" ${O}/>`,
    ),
  },
  {
    id: 'animal-frog',
    category: 'animals',
    name: 'Froggy',
    svg: svg(
      `<circle cx="30" cy="34" r="14" fill="${C.green}" ${O}/><circle cx="70" cy="34" r="14" fill="${C.green}" ${O}/>` +
        `<ellipse cx="50" cy="62" rx="40" ry="28" fill="${C.green}" ${O}/>` +
        `<circle cx="30" cy="34" r="7" fill="${C.white}"/><circle cx="31" cy="35" r="4" fill="${C.ink}"/>` +
        `<circle cx="70" cy="34" r="7" fill="${C.white}"/><circle cx="71" cy="35" r="4" fill="${C.ink}"/>` +
        `<path d="M30 64 Q50 80 70 64" fill="none" ${O}/>` +
        `<ellipse cx="22" cy="62" rx="6" ry="3.5" fill="${C.pinkDeep}" opacity="0.55"/><ellipse cx="78" cy="62" rx="6" ry="3.5" fill="${C.pinkDeep}" opacity="0.55"/>`,
    ),
  },
  {
    id: 'animal-hamster',
    category: 'animals',
    name: 'Hamster',
    svg: svg(
      `<circle cx="26" cy="26" r="9" fill="${C.peach}" ${O}/><circle cx="74" cy="26" r="9" fill="${C.peach}" ${O}/>` +
        `<ellipse cx="50" cy="58" rx="38" ry="34" fill="${C.peach}" ${O}/>` +
        `<ellipse cx="50" cy="70" rx="22" ry="18" fill="${C.cream}"/>` +
        face(50, 54, 1.4, { mouth: 'w' }) +
        `<ellipse cx="40" cy="88" rx="6" ry="4" fill="${C.pink}" ${O}/><ellipse cx="60" cy="88" rx="6" ry="4" fill="${C.pink}" ${O}/>`,
    ),
  },
]
