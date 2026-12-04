import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { Logo } from './Logo'

afterEach(cleanup)

describe('Logo', () => {
  it('renders an accessible svg mark', () => {
    render(<Logo />)
    const mark = screen.getByRole('img', { name: 'Kawaii Kut' })
    expect(mark.tagName.toLowerCase()).toBe('svg')
  })

  it('shows the wordmark when asked', () => {
    render(<Logo showWordmark />)
    expect(screen.getByText('Kawaii Kut')).toBeTruthy()
  })

  it('hides the wordmark by default', () => {
    render(<Logo />)
    expect(screen.queryByText('Kawaii Kut')).toBeNull()
  })
})
