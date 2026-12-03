import { describe, expect, it } from 'vitest'
import { CATEGORIES, ELEMENTS, elementsBy } from './catalog'

describe('element catalog', () => {
  it('has at least 30 elements', () => {
    expect(ELEMENTS.length).toBeGreaterThanOrEqual(30)
  })

  it('uses unique ids', () => {
    const ids = ELEMENTS.map((e) => e.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('has at least 4 elements in every category', () => {
    for (const c of CATEGORIES) expect(elementsBy(c.id).length).toBeGreaterThanOrEqual(4)
  })

  it('labels categories as in the spec', () => {
    expect(CATEGORIES.map((c) => c.label)).toEqual([
      'Faces',
      'Animals',
      'Food & Sweets',
      'Hearts & Stars',
      'Nature',
      'Shapes & Bubbles',
    ])
  })

  it.each(ELEMENTS.map((e) => [e.id, e.svg]))('%s is valid, self-contained svg', (_id, svg) => {
    const doc = new DOMParser().parseFromString(svg, 'image/svg+xml')
    expect(doc.querySelector('parsererror')).toBeNull()
    expect(doc.documentElement.getAttribute('viewBox')).toBe('0 0 100 100')
    expect(svg).not.toMatch(/<script/i)
    expect(svg).not.toMatch(/href="http/i)
  })
})
