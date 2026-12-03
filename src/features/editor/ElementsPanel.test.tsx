import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { elementsBy } from '../elements/catalog'
import { ElementsPanel } from './ElementsPanel'

afterEach(cleanup)

describe('ElementsPanel', () => {
  it('shows faces by default and switches the grid when a category is picked', () => {
    render(<ElementsPanel onPick={() => {}} />)
    const firstFace = elementsBy('faces')[0]
    const firstAnimal = elementsBy('animals')[0]
    expect(screen.getByTitle(firstFace.name)).toBeTruthy()
    expect(screen.queryByTitle(firstAnimal.name)).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: /Animals/ }))

    expect(screen.getByTitle(firstAnimal.name)).toBeTruthy()
    expect(screen.queryByTitle(firstFace.name)).toBeNull()
    expect(screen.getByRole('button', { name: /Animals/ }).getAttribute('aria-pressed')).toBe('true')
  })

  it('calls onPick with the clicked element', () => {
    const onPick = vi.fn()
    render(<ElementsPanel onPick={onPick} />)
    const el = elementsBy('faces')[1] ?? elementsBy('faces')[0]
    fireEvent.click(screen.getByTitle(el.name))
    expect(onPick).toHaveBeenCalledWith(el)
  })
})
