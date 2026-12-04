/** Photo upload helpers: validate, decode and downscale image files to PNG data URLs. */

export const MAX_IMAGE_SIDE = 1600
export const MAX_FILE_BYTES = 10 * 1024 * 1024
export const MAX_SOURCE_SIDE = 8000
/** SVGs without an intrinsic size are rasterized at this size. */
const SVG_FALLBACK_SIDE = 1024

export const ACCEPT_ATTR = 'image/png,image/jpeg,image/webp,image/gif,image/svg+xml,.svg'

const SUPPORTED_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml'])

export type UploadErrorReason = 'type' | 'file-size' | 'dimensions' | 'decode'

const TOO_BIG = 'That picture is too big — max 10 MB and 8000 px.'
const MESSAGES: Record<UploadErrorReason, string> = {
  type: "That file isn't a picture. Try a PNG, JPG, WebP, GIF or SVG.",
  'file-size': TOO_BIG,
  dimensions: TOO_BIG,
  decode: "We couldn't open that picture.",
}

export class UploadError extends Error {
  reason: UploadErrorReason
  constructor(reason: UploadErrorReason, options?: { cause?: unknown }) {
    super(MESSAGES[reason], options)
    this.name = 'UploadError'
    this.reason = reason
  }
}

const hasSvgName = (file: File) => /\.svg$/i.test(file.name)

export function isSupportedImage(file: File): boolean {
  if (SUPPORTED_TYPES.has(file.type)) return true
  return file.type === '' && hasSvgName(file)
}

const isSvg = (file: File) => file.type === 'image/svg+xml' || (file.type === '' && hasSvgName(file))

export function checkImageLimits(bytes: number, width: number, height: number): UploadErrorReason | null {
  if (bytes > MAX_FILE_BYTES) return 'file-size'
  if (width > MAX_SOURCE_SIDE || height > MAX_SOURCE_SIDE) return 'dimensions'
  return null
}

export function fitWithin(w: number, h: number, max: number): { width: number; height: number } {
  const scale = Math.min(1, max / Math.max(w, h))
  return { width: Math.max(1, Math.round(w * scale)), height: Math.max(1, Math.round(h * scale)) }
}

function decodeImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Image failed to decode'))
    img.src = url
  })
}

/**
 * Validates and decodes an image file, downscales it to fit `max` on its long side and returns a
 * PNG data URL. SVGs are rasterized through an <img>, so any scripts inside never run.
 */
export async function loadImageFile(file: File, max = MAX_IMAGE_SIDE): Promise<string> {
  if (!isSupportedImage(file)) throw new UploadError('type')
  if (checkImageLimits(file.size, 0, 0) === 'file-size') throw new UploadError('file-size')

  const url = URL.createObjectURL(file)
  try {
    let img: HTMLImageElement
    try {
      img = await decodeImage(url)
    } catch (cause) {
      throw new UploadError('decode', { cause })
    }

    let width = img.naturalWidth
    let height = img.naturalHeight
    if (!width || !height) {
      if (!isSvg(file)) throw new UploadError('decode')
      width = SVG_FALLBACK_SIDE
      height = SVG_FALLBACK_SIDE
    }

    const limit = checkImageLimits(file.size, width, height)
    if (limit) throw new UploadError(limit)

    const size = fitWithin(width, height, max)
    const canvas = document.createElement('canvas')
    canvas.width = size.width
    canvas.height = size.height
    try {
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error('No 2D canvas context')
      ctx.drawImage(img, 0, 0, size.width, size.height)
      // WebP keeps transparency and is far smaller than PNG for photos (history keeps copies)
      return canvas.toDataURL('image/webp', 0.92)
    } catch (cause) {
      throw new UploadError('decode', { cause })
    }
  } finally {
    URL.revokeObjectURL(url)
  }
}

const looksLikeImage = (file: File) => file.type.startsWith('image/') || hasSvgName(file)

function imageFromTransfer(data: DataTransfer | null | undefined): File | null {
  if (!data) return null
  for (const item of Array.from(data.items ?? [])) {
    if (item.kind !== 'file') continue
    const file = item.getAsFile()
    if (file && looksLikeImage(file)) return file
  }
  for (const file of Array.from(data.files ?? [])) {
    if (looksLikeImage(file)) return file
  }
  return null
}

export function imageFromClipboard(e: ClipboardEvent): File | null {
  return imageFromTransfer(e.clipboardData)
}

export function imageFromDrop(e: DragEvent): File | null {
  return imageFromTransfer(e.dataTransfer)
}
