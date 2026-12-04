import { animals } from './svgs/animals'
import { faces } from './svgs/faces'
import { food } from './svgs/food'
import { heartsStars } from './svgs/heartsStars'
import { nature } from './svgs/nature'
import { shapes } from './svgs/shapes'

export type ElementCategory = 'faces' | 'animals' | 'food' | 'hearts-stars' | 'nature' | 'shapes'

export type StickerElement = {
  id: string
  category: ElementCategory
  name: string
  /** Self-contained SVG markup, viewBox 0 0 100 100. */
  svg: string
}

export const CATEGORIES: { id: ElementCategory; label: string }[] = [
  { id: 'faces', label: 'Faces' },
  { id: 'animals', label: 'Animals' },
  { id: 'food', label: 'Food & Sweets' },
  { id: 'hearts-stars', label: 'Hearts & Stars' },
  { id: 'nature', label: 'Nature' },
  { id: 'shapes', label: 'Shapes & Bubbles' },
]

export const ELEMENTS: StickerElement[] = [
  ...faces,
  ...animals,
  ...food,
  ...heartsStars,
  ...nature,
  ...shapes,
]

export function elementsBy(category: ElementCategory): StickerElement[] {
  return ELEMENTS.filter((e) => e.category === category)
}
