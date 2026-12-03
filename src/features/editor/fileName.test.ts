import { describe, expect, it } from 'vitest'
import { fileNameFor } from './fileName'

describe('fileNameFor', () => {
  it('slugifies the sticker name', () => {
    expect(fileNameFor('My Bunny!', new Date())).toBe('kawaii-kut-my-bunny.png')
  })

  it('falls back to a timestamp when the name is empty', () => {
    expect(fileNameFor('', new Date(2026, 11, 3, 9, 5, 7))).toBe('kawaii-kut-20261203-090507.png')
  })

  it('falls back to a timestamp when the name has no letters or digits', () => {
    expect(fileNameFor('✨✨', new Date(2026, 0, 2, 3, 4, 5))).toBe('kawaii-kut-20260102-030405.png')
  })
})
