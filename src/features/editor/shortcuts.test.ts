import { describe, expect, it } from 'vitest'
import { shouldHandleShortcut } from './shortcuts'

describe('shouldHandleShortcut', () => {
  const body = document.createElement('div')
  it('ignores keys while the editor is hidden', () => {
    expect(shouldHandleShortcut({ active: false, target: body, editingText: false })).toBe(false)
  })
  it('ignores keys typed into form fields', () => {
    expect(shouldHandleShortcut({ active: true, target: document.createElement('input'), editingText: false })).toBe(false)
  })
  it('ignores keys while typing on the canvas', () => {
    expect(shouldHandleShortcut({ active: true, target: body, editingText: true })).toBe(false)
  })
  it('handles keys in the visible editor', () => {
    expect(shouldHandleShortcut({ active: true, target: body, editingText: false })).toBe(true)
  })
})
