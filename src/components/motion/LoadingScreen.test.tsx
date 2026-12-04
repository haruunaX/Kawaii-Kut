import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LoadingScreen } from './LoadingScreen'

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms)
  })
}

describe('LoadingScreen', () => {
  it('shows the cute loading text', () => {
    render(<LoadingScreen ready={false} onDone={() => {}} />)
    expect(screen.getByText('Cutting the cute…')).toBeTruthy()
  })

  it('waits at least 1200 ms when ready from the start, then calls onDone once', () => {
    const onDone = vi.fn()
    render(<LoadingScreen ready onDone={onDone} />)
    advance(1199)
    expect(onDone).not.toHaveBeenCalled()
    advance(301)
    expect(onDone).toHaveBeenCalledTimes(1)
    advance(5000)
    expect(onDone).toHaveBeenCalledTimes(1)
  })

  it('finishes once ready arrives after the minimum time', () => {
    const onDone = vi.fn()
    const { rerender } = render(<LoadingScreen ready={false} onDone={onDone} />)
    advance(1600)
    expect(onDone).not.toHaveBeenCalled()
    rerender(<LoadingScreen ready onDone={onDone} />)
    advance(300)
    expect(onDone).toHaveBeenCalledTimes(1)
    rerender(<LoadingScreen ready onDone={onDone} />)
    advance(3000)
    expect(onDone).toHaveBeenCalledTimes(1)
  })

  it('gives up waiting at 3000 ms when never ready', () => {
    const onDone = vi.fn()
    render(<LoadingScreen ready={false} onDone={onDone} />)
    advance(2999)
    expect(onDone).not.toHaveBeenCalled()
    advance(1)
    expect(onDone).toHaveBeenCalledTimes(1)
    advance(5000)
    expect(onDone).toHaveBeenCalledTimes(1)
  })
})
