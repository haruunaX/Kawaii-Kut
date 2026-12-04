import type { StickerInput } from '../gallery/storage'
import type { BorderSettings } from './exportSticker'
import type { StickerDoc } from './StickerEditor'

/** Exporting/saving only makes sense when there is something on the artboard. */
export function canExport(isEmpty: boolean): boolean {
  return !isEmpty
}

/** Downscale `source` so its longest side is at most `max` (never upscales) and return a PNG data URL. */
export function thumbnailDataUrl(source: HTMLCanvasElement, max = 256): string {
  const longest = Math.max(source.width, source.height, 1)
  const scale = Math.min(1, max / longest)
  const thumb = document.createElement('canvas')
  thumb.width = Math.max(1, Math.round(source.width * scale))
  thumb.height = Math.max(1, Math.round(source.height * scale))
  const ctx = thumb.getContext('2d')
  ctx?.drawImage(source, 0, 0, thumb.width, thumb.height)
  return thumb.toDataURL('image/png')
}

export function buildRecordInput(args: {
  id?: string
  name: string
  doc: StickerDoc
  border: BorderSettings
  sticker: HTMLCanvasElement
}): StickerInput {
  return {
    id: args.id,
    name: args.name.trim() || 'Sticker',
    canvasJson: args.doc,
    border: args.border,
    thumbnailDataUrl: thumbnailDataUrl(args.sticker),
  }
}
