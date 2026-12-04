import { StaticCanvas } from 'fabric'
import { BORDER_SIZES, type BorderSize, dieCutMask, dieCutReach, maskBounds } from './dieCut'
import { reviveObjects } from './serialize'
import { ARTBOARD, type StickerDoc } from './StickerEditor'

export type BorderSettings = { enabled: boolean; size: BorderSize }
/** Renders the artwork (transparent background) at the given scale of the 512px artboard. */
export type ArtRenderer = (scale: number) => HTMLCanvasElement

/** Transparent margin around the cut-out sticker in the exported image (px at 1× scale). */
const MARGIN = 6

/**
 * Render a finished sticker: artwork + white die-cut border, cropped to the sticker.
 * Returns null when there is nothing to export.
 */
export async function exportSticker(
  render: ArtRenderer,
  border: BorderSettings,
  scale: number,
): Promise<HTMLCanvasElement | null> {
  if (typeof document !== 'undefined' && document.fonts) await document.fonts.ready

  const art = render(scale)
  const radius = border.enabled ? Math.round(BORDER_SIZES[border.size] * scale) : 0
  const pad = dieCutReach(radius) + Math.ceil(MARGIN * scale)
  const w = art.width + pad * 2
  const h = art.height + pad * 2

  const work = document.createElement('canvas')
  work.width = w
  work.height = h
  const ctx = work.getContext('2d', { willReadFrequently: true })
  if (!ctx) return null
  ctx.drawImage(art, pad, pad)

  const pixels = ctx.getImageData(0, 0, w, h)
  const alpha = new Uint8ClampedArray(w * h)
  for (let i = 0; i < alpha.length; i++) alpha[i] = pixels.data[i * 4 + 3]

  const mask = dieCutMask(alpha, w, h, radius)
  const bounds = maskBounds(mask, w, h)
  if (!bounds) return null

  if (radius > 0) {
    const white = ctx.createImageData(w, h)
    for (let i = 0; i < mask.length; i++) {
      if (mask[i]) {
        const p = i * 4
        white.data[p] = 255
        white.data[p + 1] = 255
        white.data[p + 2] = 255
        white.data[p + 3] = 255
      }
    }
    ctx.putImageData(white, 0, 0)
    ctx.drawImage(art, pad, pad)
  }

  const m = Math.ceil(MARGIN * scale)
  const out = document.createElement('canvas')
  out.width = bounds.w + m * 2
  out.height = bounds.h + m * 2
  out.getContext('2d')?.drawImage(work, bounds.x - m, bounds.y - m, out.width, out.height, 0, 0, out.width, out.height)
  return out
}

/** A renderer for a saved sticker document, without mounting an editor. */
export async function rendererForDoc(doc: StickerDoc): Promise<ArtRenderer> {
  const el = document.createElement('canvas')
  const sc = new StaticCanvas(el, { width: ARTBOARD, height: ARTBOARD, enableRetinaScaling: false })
  const objects = await reviveObjects(doc.objects)
  if (objects.length) sc.add(...objects)
  sc.renderAll()
  return (scale) => sc.toCanvasElement(scale)
}

export function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not create PNG'))), 'image/png'),
  )
}

export function downloadCanvas(canvas: HTMLCanvasElement, fileName: string): Promise<void> {
  return canvasToBlob(canvas).then((blob) => {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = fileName
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  })
}
