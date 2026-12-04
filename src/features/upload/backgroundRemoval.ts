/** Background removal via @imgly/background-removal, loaded lazily on first use. */

const MESSAGE = "Couldn't remove the background. Check your internet connection and try again."

export class BackgroundRemovalError extends Error {
  constructor(options?: { cause?: unknown }) {
    super(MESSAGE, options)
    this.name = 'BackgroundRemovalError'
  }
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error ?? new Error('Could not read the result'))
    reader.readAsDataURL(blob)
  })
}

/**
 * Turns the library's per-asset progress (key, current, total) into one 0..1 fraction that never
 * goes backwards and stays below 1 until the work is done.
 */
function progressAggregator(onProgress: (fraction: number) => void) {
  const assets = new Map<string, { current: number; total: number }>()
  let last = 0
  return (key: string, current: number, total: number) => {
    const prev = assets.get(key)
    const safeTotal = Math.max(total, 0)
    const safeCurrent = Math.min(Math.max(current, prev?.current ?? 0, 0), safeTotal)
    assets.set(key, { current: safeCurrent, total: safeTotal })
    let sumCurrent = 0
    let sumTotal = 0
    for (const a of assets.values()) {
      sumCurrent += a.current
      sumTotal += a.total
    }
    const fraction = sumTotal > 0 ? Math.min(sumCurrent / sumTotal, 0.99) : 0
    if (fraction > last) last = fraction
    onProgress(last)
  }
}

/** Removes the background of `src` (any URL the browser can load) and returns a PNG data URL. */
export async function removeBackground(
  src: string,
  onProgress?: (fraction: number) => void,
): Promise<string> {
  try {
    const lib = await import('@imgly/background-removal')
    const blob = await lib.removeBackground(src, {
      model: 'isnet_quint8',
      output: { format: 'image/webp', quality: 0.92 },
      progress: onProgress ? progressAggregator(onProgress) : undefined,
    })
    const url = await blobToDataUrl(blob)
    onProgress?.(1)
    return url
  } catch (cause) {
    throw new BackgroundRemovalError({ cause })
  }
}
