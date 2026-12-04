import { describe, expect, it } from 'vitest'
import { shouldHandlePaste } from './paste'

describe('shouldHandlePaste', () => {
  it('handles a paste on the page', () => {
    expect(shouldHandlePaste({ target: document.body, editingText: false })).toBe(true)
  })

  it('leaves a paste alone while typing into sticker text', () => {
    expect(shouldHandlePaste({ target: document.body, editingText: true })).toBe(false)
  })

  it('leaves a paste alone in form fields', () => {
    for (const tag of ['input', 'textarea', 'select']) {
      expect(shouldHandlePaste({ target: document.createElement(tag), editingText: false })).toBe(false)
    }
    const editable = document.createElement('div')
    editable.setAttribute('contenteditable', 'true')
    expect(shouldHandlePaste({ target: editable, editingText: false })).toBe(false)
  })
})
