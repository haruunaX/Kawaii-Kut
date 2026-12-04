import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { Slider } from './Slider'

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver
})

afterEach(cleanup)

describe('Slider', () => {
  it('exposes a labelled slider and reports keyboard changes as a number', () => {
    const onValueChange = vi.fn()
    render(<Slider aria-label="Volume" value={5} min={0} max={10} onValueChange={onValueChange} />)
    const thumb = screen.getByRole('slider', { name: 'Volume' })
    expect(thumb.getAttribute('aria-valuenow')).toBe('5')
    thumb.focus()
    fireEvent.keyDown(thumb, { key: 'ArrowLeft' })
    expect(onValueChange).toHaveBeenCalledWith(4)
  })
})
