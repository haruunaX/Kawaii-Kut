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

export const CATEGORIES: { id: ElementCategory; label: string; emoji: string }[] = [
  { id: 'faces', label: 'Faces', emoji: '😊' },
  { id: 'animals', label: 'Animals', emoji: '🐰' },
  { id: 'food', label: 'Food & Sweets', emoji: '🍩' },
  { id: 'hearts-stars', label: 'Hearts & Stars', emoji: '💖' },
  { id: 'nature', label: 'Nature', emoji: '🌈' },
  { id: 'shapes', label: 'Shapes & Bubbles', emoji: '💬' },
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
