import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ToastProvider, useToast } from './Toast'

function Trigger({ message, kind }: { message: string; kind?: 'info' | 'error' }) {
  const { show } = useToast()
  return <button onClick={() => show(message, kind)}>go</button>
}

function setup(message: string, kind?: 'info' | 'error') {
  render(
    <ToastProvider>
      <Trigger message={message} kind={kind} />
    </ToastProvider>,
  )
  fireEvent.click(screen.getByRole('button', { name: 'go' }))
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe('Toast', () => {
  it('shows an info toast with role status and dismisses it after 3.5s', () => {
    setup('Saved!')
    expect(screen.getByRole('status').textContent).toContain('Saved!')
    act(() => vi.advanceTimersByTime(3400))
    expect(screen.queryByText('Saved!')).not.toBeNull()
    act(() => vi.advanceTimersByTime(200))
    expect(screen.queryByText('Saved!')).toBeNull()
  })

  it('shows an error toast with role alert and keeps it for 6s', () => {
    setup('Oops', 'error')
    expect(screen.getByRole('alert').textContent).toContain('Oops')
    act(() => vi.advanceTimersByTime(5900))
    expect(screen.queryByText('Oops')).not.toBeNull()
    act(() => vi.advanceTimersByTime(200))
    expect(screen.queryByText('Oops')).toBeNull()
  })

  it('stacks several toasts', () => {
    setup('One')
    fireEvent.click(screen.getByRole('button', { name: 'go' }))
    expect(screen.getAllByText('One')).toHaveLength(2)
  })

  it('throws when used outside the provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<Trigger message="x" />)).toThrow(/ToastProvider/)
  })
})
