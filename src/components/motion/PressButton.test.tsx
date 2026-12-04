import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { PressButton } from './PressButton'

afterEach(() => {
  cleanup()
})

describe('PressButton', () => {
  it('uses the primary look by default', () => {
    render(<PressButton>Download</PressButton>)
    const btn = screen.getByRole('button', { name: 'Download' })
    expect(btn.className).toContain('bg-pink-deep')
    expect(btn.className).toContain('text-white')
    expect(btn.className).toContain('border-ink')
    expect(btn.className).toContain('shadow-chunky')
    expect(btn.className).toContain('rounded-full')
    expect(btn.getAttribute('type')).toBe('button')
  })

  it('renders the soft and ghost variants and sizes', () => {
    render(
      <>
        <PressButton variant="soft" size="sm">Soft</PressButton>
        <PressButton variant="ghost" size="lg">Ghost</PressButton>
      </>,
    )
    const soft = screen.getByRole('button', { name: 'Soft' })
    expect(soft.className).toContain('bg-white')
    expect(soft.className).toContain('text-ink')
    expect(soft.className).toContain('min-h-9')
    const ghost = screen.getByRole('button', { name: 'Ghost' })
    expect(ghost.className).toContain('bg-transparent')
    expect(ghost.className).not.toContain('shadow-chunky')
    expect(ghost.className).toContain('min-h-12')
  })

  it('fires onClick and forwards props and ref', () => {
    const onClick = vi.fn()
    const ref = createRef<HTMLButtonElement>()
    render(
      <PressButton ref={ref} onClick={onClick} aria-label="Go" className="extra" data-x="1">
        Go
      </PressButton>,
    )
    const btn = screen.getByRole('button', { name: 'Go' })
    fireEvent.click(btn)
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(ref.current).toBe(btn)
    expect(btn.className).toContain('extra')
    expect(btn.getAttribute('data-x')).toBe('1')
  })

  it('blocks clicks when disabled', () => {
    const onClick = vi.fn()
    render(
      <PressButton disabled onClick={onClick}>
        Nope
      </PressButton>,
    )
    const btn = screen.getByRole('button', { name: 'Nope' }) as HTMLButtonElement
    expect(btn.disabled).toBe(true)
    expect(btn.className).toContain('disabled:opacity-50')
    fireEvent.click(btn)
    expect(onClick).not.toHaveBeenCalled()
  })
})
