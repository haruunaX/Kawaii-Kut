import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { ALL_ICONS, CATEGORY_ICONS } from './index'

afterEach(cleanup)

const EXPECTED = [
  'SelectIcon',
  'DrawIcon',
  'EraseIcon',
  'TextIcon',
  'PhotoIcon',
  'UndoIcon',
  'RedoIcon',
  'ClearIcon',
  'DownloadIcon',
  'DuplicateIcon',
  'FlipIcon',
  'ForwardIcon',
  'BackwardIcon',
  'DeleteIcon',
  'MagicIcon',
  'BorderIcon',
  'SparkleIcon',
  'HeartIcon',
  'FacesIcon',
  'AnimalsIcon',
  'FoodIcon',
  'HeartsStarsIcon',
  'NatureIcon',
  'ShapesIcon',
]

describe('icon set', () => {
  it('exports every icon', () => {
    expect(Object.keys(ALL_ICONS).sort()).toEqual([...EXPECTED].sort())
  })

  it.each(EXPECTED)('%s renders a decorative 24px-grid svg by default', (name) => {
    const Icon = ALL_ICONS[name]
    const { container } = render(<Icon />)
    const svg = container.querySelector('svg')
    expect(svg).not.toBeNull()
    expect(svg!.getAttribute('viewBox')).toBe('0 0 24 24')
    expect(svg!.getAttribute('aria-hidden')).toBe('true')
    expect(svg!.getAttribute('width')).toBe('24')
    expect(svg!.getAttribute('role')).toBeNull()
  })

  it.each(EXPECTED)('%s is an accessible image when titled', (name) => {
    const Icon = ALL_ICONS[name]
    render(<Icon title={`${name} label`} size={32} className="x" />)
    const svg = screen.getByRole('img', { name: `${name} label` })
    expect(svg.getAttribute('aria-hidden')).toBeNull()
    expect(svg.getAttribute('width')).toBe('32')
    expect(svg.getAttribute('class')).toBe('x')
  })

  it('maps all six element categories', () => {
    expect(Object.keys(CATEGORY_ICONS).sort()).toEqual(
      ['animals', 'faces', 'food', 'hearts-stars', 'nature', 'shapes'].sort(),
    )
    render(<CATEGORY_ICONS.food title="Food" />)
    expect(screen.getByRole('img', { name: 'Food' })).toBeTruthy()
  })
})
