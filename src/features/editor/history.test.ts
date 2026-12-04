import { describe, expect, it } from 'vitest'
import { createHistory } from './history'

describe('createHistory', () => {
  it('undoes and redoes pushed states', () => {
    const h = createHistory('start')
    h.push('A')
    h.push('B')
    expect(h.undo()).toBe('A')
    expect(h.redo()).toBe('B')
    expect(h.current()).toBe('B')
  })

  it('clears redo after a new push', () => {
    const h = createHistory('start')
    h.push('A')
    h.undo()
    h.push('C')
    expect(h.canRedo()).toBe(false)
    expect(h.redo()).toBeNull()
  })

  it('returns null when there is nothing to undo', () => {
    const h = createHistory('start')
    expect(h.canUndo()).toBe(false)
    expect(h.undo()).toBeNull()
    expect(h.current()).toBe('start')
  })

  it('keeps only the last `limit` states', () => {
    const h = createHistory('s0', 3)
    h.push('s1')
    h.push('s2')
    h.push('s3')
    h.push('s4')
    expect(h.undo()).toBe('s3')
    expect(h.undo()).toBe('s2')
    expect(h.undo()).toBeNull()
  })

  it('reset clears both stacks', () => {
    const h = createHistory('start')
    h.push('A')
    h.push('B')
    h.undo()
    h.reset('fresh')
    expect(h.current()).toBe('fresh')
    expect(h.canUndo()).toBe(false)
    expect(h.canRedo()).toBe(false)
  })
})
