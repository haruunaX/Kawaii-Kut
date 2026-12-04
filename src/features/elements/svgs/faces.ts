import type { StickerElement } from '../catalog'
import { C, O, face, svg } from './shared'

const head = (fill: string) => `<circle cx="50" cy="50" r="40" fill="${fill}" ${O}/>`
const shine = `<ellipse cx="34" cy="26" rx="9" ry="4.5" fill="${C.white}" opacity="0.6" transform="rotate(-30 34 26)"/>`

export const faces: StickerElement[] = [
  {
    id: 'face-happy',
    category: 'faces',
    name: 'Happy',
    svg: svg(head(C.yellow) + shine + face(50, 52, 1.6, { mouth: 'w' })),
  },
  {
    id: 'face-blush',
    category: 'faces',
    name: 'Blushing',
    svg: svg(head(C.pink) + shine + face(50, 52, 1.6, { eyes: 'happy', mouth: 'small' })),
  },
  {
    id: 'face-wink',
    category: 'faces',
    name: 'Wink',
    svg: svg(head(C.mint) + shine + face(50, 52, 1.6, { eyes: 'wink', mouth: 'tongue' })),
  },
  {
    id: 'face-sleepy',
    category: 'faces',
    name: 'Sleepy',
    svg: svg(
      head(C.lavender) +
        shine +
        face(50, 54, 1.6, { eyes: 'closed', mouth: 'small' }) +
        `<path d="M70 14 H80 L70 24 H80" fill="none" ${O}/><path d="M84 4 H90 L84 10 H90" fill="none" stroke="${C.ink}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>`,
    ),
  },
  {
    id: 'face-star-eyes',
    category: 'faces',
    name: 'Starstruck',
    svg: svg(head(C.yellow) + shine + face(50, 52, 1.6, { eyes: 'star', mouth: 'open' })),
  },
  {
    id: 'face-love',
    category: 'faces',
    name: 'In love',
    svg: svg(head(C.pink) + shine + face(50, 52, 1.6, { eyes: 'heart', mouth: 'smile' })),
  },
  {
    id: 'face-happy-tears',
    category: 'faces',
    name: 'Happy tears',
    svg: svg(
      head(C.yellow) +
        shine +
        face(50, 52, 1.6, { eyes: 'happy', mouth: 'open' }) +
        `<path d="M24 50 Q20 60 24 64 Q28 60 24 50 Z" fill="${C.blue}" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/>` +
        `<path d="M76 50 Q72 60 76 64 Q80 60 76 50 Z" fill="${C.blue}" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/>`,
    ),
  },
]
