import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { ProgressOverlay } from './ProgressOverlay'

afterEach(cleanup)

describe('ProgressOverlay', () => {
  it('takes keyboard focus while open so nothing behind it can be pressed', () => {
    const behind = document.createElement('button')
    document.body.appendChild(behind)
    behind.focus()
    render(<ProgressOverlay open label="Working" progress={0.4} />)
    const dialog = screen.getByRole('dialog')
    expect(dialog.contains(document.activeElement)).toBe(true)
    behind.remove()
  })
})
