import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { buildRecordInput, canExport, thumbnailDataUrl } from './actions'
import type { StickerDoc } from './StickerEditor'

function makeCanvas(width: number, height: number): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = width
  c.height = height
  return c
}

let drawImage: ReturnType<typeof vi.fn>
let created: HTMLCanvasElement[]

beforeEach(() => {
  drawImage = vi.fn()
  created = []
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function (
    this: HTMLCanvasElement,
  ) {
    created.push(this)
    return { drawImage } as unknown as CanvasRenderingContext2D
  } as unknown as HTMLCanvasElement['getContext'])
  vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/png;base64,TEST')
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('canExport', () => {
  it('is false for an empty sticker and true otherwise', () => {
    expect(canExport(true)).toBe(false)
    expect(canExport(false)).toBe(true)
  })
})

describe('thumbnailDataUrl', () => {
  it('scales the longest side down to max', () => {
    const source = makeCanvas(1024, 512)
    const url = thumbnailDataUrl(source)
    expect(url.startsWith('data:image/png')).toBe(true)
    const thumb = created.at(-1)!
    expect(thumb).not.toBe(source)
    expect([thumb.width, thumb.height]).toEqual([256, 128])
    expect(drawImage).toHaveBeenCalledWith(source, 0, 0, 256, 128)
  })

  it('handles tall sources and a custom max', () => {
    thumbnailDataUrl(makeCanvas(300, 600), 100)
    const thumb = created.at(-1)!
    expect([thumb.width, thumb.height]).toEqual([50, 100])
  })

  it('never upscales small sources', () => {
    const url = thumbnailDataUrl(makeCanvas(100, 80))
    const thumb = created.at(-1)!
    expect([thumb.width, thumb.height]).toEqual([100, 80])
    expect(url.startsWith('data:image/png')).toBe(true)
  })
})

describe('buildRecordInput', () => {
  const doc: StickerDoc = { version: 1, objects: [] }
  const border = { enabled: true, size: 'medium' as const }

  it('passes id, name, doc and border through with a thumbnail', () => {
    const input = buildRecordInput({ id: 'abc', name: '  Bunny  ', doc, border, sticker: makeCanvas(64, 64) })
    expect(input).toEqual({
      id: 'abc',
      name: 'Bunny',
      canvasJson: doc,
      border,
      thumbnailDataUrl: 'data:image/png;base64,TEST',
    })
  })

  it('uses "Sticker" for a blank name and leaves id undefined for new stickers', () => {
    const input = buildRecordInput({ name: '   ', doc, border, sticker: makeCanvas(64, 64) })
    expect(input.name).toBe('Sticker')
    expect(input.id).toBeUndefined()
  })
})
