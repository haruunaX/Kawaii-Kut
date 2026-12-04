import { afterEach, describe, expect, it } from 'vitest'
import { guardWindowFileDrops } from './dropGuard'

let stop: (() => void) | undefined
afterEach(() => stop?.())

describe('guardWindowFileDrops', () => {
  it('stops the browser from opening a file dropped outside the canvas', () => {
    stop = guardWindowFileDrops()
    for (const type of ['dragover', 'drop']) {
      const e = new Event(type, { cancelable: true, bubbles: true })
      document.body.dispatchEvent(e)
      expect(e.defaultPrevented).toBe(true)
    }
  })

  it('can be removed', () => {
    guardWindowFileDrops()()
    const e = new Event('drop', { cancelable: true })
    window.dispatchEvent(e)
    expect(e.defaultPrevented).toBe(false)
  })
})
