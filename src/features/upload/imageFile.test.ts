import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ACCEPT_ATTR,
  MAX_FILE_BYTES,
  UploadError,
  checkImageLimits,
  fitWithin,
  imageFromClipboard,
  imageFromDrop,
  isSupportedImage,
  loadImageFile,
} from './imageFile'

const file = (name: string, type: string, bytes = 4) =>
  new File([new Uint8Array(bytes)], name, { type })

describe('fitWithin', () => {
  it('scales the long side down to max and rounds', () => {
    expect(fitWithin(6000, 4000, 1600)).toEqual({ width: 1600, height: 1067 })
    expect(fitWithin(4000, 6000, 1600)).toEqual({ width: 1067, height: 1600 })
  })
  it('never upscales', () => {
    expect(fitWithin(800, 600, 1600)).toEqual({ width: 800, height: 600 })
  })
})

describe('isSupportedImage', () => {
  it.each(['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml'])(
    'accepts %s',
    (type) => {
      expect(isSupportedImage(file('a', type))).toBe(true)
    },
  )
  it('accepts a .svg name with an empty type', () => {
    expect(isSupportedImage(file('Doodle.SVG', ''))).toBe(true)
  })
  it.each(['text/plain', 'application/pdf', 'image/bmp', 'image/heic', ''])('rejects "%s"', (type) => {
    expect(isSupportedImage(file('a.bin', type))).toBe(false)
  })
  it('exposes the accept attribute', () => {
    expect(ACCEPT_ATTR).toBe('image/png,image/jpeg,image/webp,image/gif,image/svg+xml,.svg')
  })
})

describe('checkImageLimits', () => {
  it('flags oversized files', () => {
    expect(checkImageLimits(11 * 1024 * 1024, 100, 100)).toBe('file-size')
  })
  it('flags oversized dimensions', () => {
    expect(checkImageLimits(1000, 9000, 100)).toBe('dimensions')
    expect(checkImageLimits(1000, 100, 9000)).toBe('dimensions')
  })
  it('allows the limits themselves', () => {
    expect(checkImageLimits(MAX_FILE_BYTES, 8000, 8000)).toBeNull()
    expect(checkImageLimits(1000, 8000, 8000)).toBeNull()
  })
})

describe('UploadError', () => {
  it('has friendly messages per reason', () => {
    expect(new UploadError('type').message).toBe(
      "That file isn't a picture. Try a PNG, JPG, WebP, GIF or SVG.",
    )
    expect(new UploadError('file-size').message).toBe('That picture is too big — max 10 MB and 8000 px.')
    expect(new UploadError('dimensions').message).toBe('That picture is too big — max 10 MB and 8000 px.')
    expect(new UploadError('decode').message).toBe("We couldn't open that picture.")
    expect(new UploadError('decode')).toBeInstanceOf(Error)
  })
})

/** Fake HTMLImageElement: "decodes" by reading a size from the fake registry. */
let nextImage: { width: number; height: number } | 'fail' = { width: 10, height: 10 }
const created: string[] = []
const revoked: string[] = []
class FakeImage {
  onload: (() => void) | null = null
  onerror: (() => void) | null = null
  naturalWidth = 0
  naturalHeight = 0
  decoding = ''
  set src(_v: string) {
    const spec = nextImage
    setTimeout(() => {
      if (spec === 'fail') this.onerror?.()
      else {
        this.naturalWidth = spec.width
        this.naturalHeight = spec.height
        this.onload?.()
      }
    }, 0)
  }
}

describe('loadImageFile', () => {
  let drawImage: ReturnType<typeof vi.fn>
  let canvasSize: { width: number; height: number }[]
  beforeEach(() => {
    created.length = 0
    revoked.length = 0
    canvasSize = []
    nextImage = { width: 10, height: 10 }
    vi.stubGlobal('Image', FakeImage)
    URL.createObjectURL = vi.fn(() => {
      const u = `blob:test/${created.length}`
      created.push(u)
      return u
    })
    URL.revokeObjectURL = vi.fn((u: string) => {
      revoked.push(u)
    })
    drawImage = vi.fn()
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function (
      this: HTMLCanvasElement,
    ) {
      canvasSize.push({ width: this.width, height: this.height })
      return { drawImage } as unknown as CanvasRenderingContext2D
    } as never)
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/png;base64,AAA')
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('rejects a non-image with reason "type" without decoding', async () => {
    await expect(loadImageFile(file('notes.txt', 'text/plain'))).rejects.toMatchObject({
      name: 'UploadError',
      reason: 'type',
    })
    expect(created).toHaveLength(0)
  })

  it('rejects an 11 MB png with reason "file-size" without decoding', async () => {
    const big = file('big.png', 'image/png', 11 * 1024 * 1024)
    const err = await loadImageFile(big).catch((e: unknown) => e)
    expect(err).toBeInstanceOf(UploadError)
    expect((err as UploadError).reason).toBe('file-size')
    expect(created).toHaveLength(0)
  })

  it('downscales and returns a PNG data URL, revoking the object URL', async () => {
    nextImage = { width: 6000, height: 4000 }
    const url = await loadImageFile(file('p.jpg', 'image/jpeg'))
    expect(url).toBe('data:image/png;base64,AAA')
    expect(canvasSize).toEqual([{ width: 1600, height: 1067 }])
    expect(drawImage).toHaveBeenCalledWith(expect.any(FakeImage), 0, 0, 1600, 1067)
    expect(HTMLCanvasElement.prototype.toDataURL).toHaveBeenCalledWith('image/webp', 0.92)
    expect(revoked).toEqual(created)
  })

  it('draws an SVG with no intrinsic size at 1024×1024', async () => {
    nextImage = { width: 0, height: 0 }
    await loadImageFile(file('d.svg', 'image/svg+xml'))
    expect(canvasSize).toEqual([{ width: 1024, height: 1024 }])
  })

  it('rejects oversized dimensions with reason "dimensions"', async () => {
    nextImage = { width: 9000, height: 100 }
    await expect(loadImageFile(file('p.png', 'image/png'))).rejects.toMatchObject({
      reason: 'dimensions',
    })
    expect(revoked).toEqual(created)
  })

  it('rejects an undecodable file with reason "decode"', async () => {
    nextImage = 'fail'
    await expect(loadImageFile(file('p.png', 'image/png'))).rejects.toMatchObject({
      reason: 'decode',
    })
    expect(revoked).toEqual(created)
  })

  it('rejects with reason "decode" when there is no 2D context', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    await expect(loadImageFile(file('p.png', 'image/png'))).rejects.toMatchObject({
      reason: 'decode',
    })
  })
})

type Item = { kind: string; type: string; getAsFile: () => File | null }
const transfer = (files: File[], extraItems: Item[] = []) => ({
  items: [
    ...extraItems,
    ...files.map((f) => ({ kind: 'file', type: f.type, getAsFile: () => f })),
  ],
  files,
})

describe('imageFromDrop / imageFromClipboard', () => {
  const png = file('a.png', 'image/png')
  const txt = file('a.txt', 'text/plain')
  const svg = file('a.svg', '')
  const textItem: Item = { kind: 'string', type: 'text/plain', getAsFile: () => null }

  it('picks the first image file from a drop', () => {
    const e = { dataTransfer: transfer([txt, png]) } as unknown as DragEvent
    expect(imageFromDrop(e)).toBe(png)
  })
  it('accepts an untyped .svg file', () => {
    const e = { dataTransfer: transfer([svg]) } as unknown as DragEvent
    expect(imageFromDrop(e)).toBe(svg)
  })
  it('returns null when a drop has no image', () => {
    expect(imageFromDrop({ dataTransfer: transfer([txt]) } as unknown as DragEvent)).toBeNull()
    expect(imageFromDrop({ dataTransfer: null } as unknown as DragEvent)).toBeNull()
  })
  it('picks the image from a paste', () => {
    const e = { clipboardData: transfer([png], [textItem]) } as unknown as ClipboardEvent
    expect(imageFromClipboard(e)).toBe(png)
  })
  it('returns null when a paste has only text', () => {
    const e = { clipboardData: transfer([], [textItem]) } as unknown as ClipboardEvent
    expect(imageFromClipboard(e)).toBeNull()
    expect(imageFromClipboard({ clipboardData: null } as unknown as ClipboardEvent)).toBeNull()
  })
})
