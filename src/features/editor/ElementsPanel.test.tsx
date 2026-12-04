import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { elementsBy } from '../elements/catalog'
import { ElementsPanel } from './ElementsPanel'

beforeAll(() => {
  // Radix Tooltip measures its trigger; jsdom has no ResizeObserver.
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver
})

afterEach(cleanup)

const tile = (name: string) => screen.queryByRole('button', { name: `Add ${name}` })

describe('ElementsPanel', () => {
  it('lists every category in one scrolling list, and the rail jumps between them', () => {
    render(<ElementsPanel onPick={() => {}} onAddPhoto={() => {}} />)
    for (const id of ['faces', 'animals', 'food', 'hearts-stars', 'nature', 'shapes'] as const) {
      expect(tile(elementsBy(id)[0].name)).toBeTruthy()
    }
    expect(screen.getByRole('button', { name: 'Faces' }).getAttribute('aria-pressed')).toBe('true')

    const animals = screen.getByRole('button', { name: 'Animals' })
    expect(animals.getAttribute('aria-pressed')).toBe('false')
    fireEvent.click(animals)
    expect(screen.getByRole('button', { name: 'Animals' }).getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByRole('button', { name: 'Faces' }).getAttribute('aria-pressed')).toBe('false')
  })

  it('calls onPick with the clicked element', () => {
    const onPick = vi.fn()
    render(<ElementsPanel onPick={onPick} onAddPhoto={() => {}} />)
    const el = elementsBy('faces')[1] ?? elementsBy('faces')[0]
    fireEvent.click(tile(el.name)!)
    expect(onPick).toHaveBeenCalledWith(el)
  })

  it('has an "Add a photo" tile that calls onAddPhoto', () => {
    const onAddPhoto = vi.fn()
    const onPick = vi.fn()
    render(<ElementsPanel onPick={onPick} onAddPhoto={onAddPhoto} />)
    fireEvent.click(screen.getByRole('button', { name: 'Add a photo' }))
    expect(onAddPhoto).toHaveBeenCalledTimes(1)
    expect(onPick).not.toHaveBeenCalled()
  })

  it('renders no emoji characters', () => {
    const { container } = render(<ElementsPanel onPick={() => {}} onAddPhoto={() => {}} />)
    expect(container.textContent ?? '').not.toMatch(/\p{Extended_Pictographic}/u)
  })
})
