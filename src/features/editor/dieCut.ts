/** Border thickness in px at the 512px artboard scale. */
export const BORDER_SIZES = { thin: 8, medium: 14, thick: 22 } as const
export type BorderSize = keyof typeof BORDER_SIZES

/** Alpha at or above this counts as part of the artwork. */
const SOLID_ALPHA = 16
const INF = 1e20

/** 1-D squared Euclidean distance transform (Felzenszwalb & Huttenlocher). */
function edt1d(f: Float64Array, n: number, d: Float64Array, v: Int32Array, z: Float64Array) {
  let k = 0
  v[0] = 0
  z[0] = -INF
  z[1] = INF
  for (let q = 1; q < n; q++) {
    let s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k])
    while (s <= z[k]) {
      k--
      s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k])
    }
    k++
    v[k] = q
    z[k] = s
    z[k + 1] = INF
  }
  k = 0
  for (let q = 0; q < n; q++) {
    while (z[k + 1] < q) k++
    const dq = q - v[k]
    d[q] = dq * dq + f[v[k]]
  }
}

/** Grow the set pixels of `bin` by a disc of `radius`. */
function dilate(bin: Uint8Array, width: number, height: number, radius: number): Uint8Array {
  const out = new Uint8Array(width * height)
  if (radius <= 0) {
    out.set(bin)
    return out
  }
  const n = Math.max(width, height)
  const f = new Float64Array(n)
  const d = new Float64Array(n)
  const v = new Int32Array(n)
  const z = new Float64Array(n + 1)
  const grid = new Float64Array(width * height)

  for (let i = 0; i < grid.length; i++) grid[i] = bin[i] ? 0 : INF

  for (let x = 0; x < width; x++) {
    for (let y = 0; y < height; y++) f[y] = grid[y * width + x]
    edt1d(f, height, d, v, z)
    for (let y = 0; y < height; y++) grid[y * width + x] = d[y]
  }
  for (let y = 0; y < height; y++) {
    const row = y * width
    for (let x = 0; x < width; x++) f[x] = grid[row + x]
    edt1d(f, width, d, v, z)
    for (let x = 0; x < width; x++) grid[row + x] = d[x]
  }

  const r2 = radius * radius
  for (let i = 0; i < grid.length; i++) out[i] = grid[i] <= r2 ? 1 : 0
  return out
}

/** Shrink the set pixels by a disc of `radius` (pixels outside the image count as set). */
function erode(bin: Uint8Array, width: number, height: number, radius: number): Uint8Array {
  const inverse = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) inverse[i] = bin[i] ? 0 : 1
  const grown = dilate(inverse, width, height, radius)
  for (let i = 0; i < grown.length; i++) grown[i] = grown[i] ? 0 : 1
  return grown
}

/** Set every 0-pixel that can't reach the image edge through other 0-pixels. */
function fillHoles(bin: Uint8Array, width: number, height: number) {
  const outside = new Uint8Array(bin.length)
  const stack = new Int32Array(bin.length)
  let top = 0
  const seed = (i: number) => {
    if (!bin[i] && !outside[i]) {
      outside[i] = 1
      stack[top++] = i
    }
  }
  for (let x = 0; x < width; x++) {
    seed(x)
    seed((height - 1) * width + x)
  }
  for (let y = 0; y < height; y++) {
    seed(y * width)
    seed(y * width + width - 1)
  }
  while (top > 0) {
    const i = stack[--top]
    const x = i % width
    if (x > 0) seed(i - 1)
    if (x < width - 1) seed(i + 1)
    if (i >= width) seed(i - width)
    if (i < bin.length - width) seed(i + width)
  }
  for (let i = 0; i < bin.length; i++) if (!outside[i]) bin[i] = 1
}

/** How far (px) the border can reach beyond the artwork: pad export canvases by at least this. */
export function dieCutReach(radius: number): number {
  return radius + Math.round(radius / 2)
}

/**
 * Build the die-cut border shape from an artwork's alpha channel (one byte per pixel):
 * grow the silhouette by `radius`, smooth/merge nearby pieces, and fill enclosed holes.
 * Returns a 0/1 mask the same size as the input.
 */
export function dieCutMask(
  alpha: Uint8ClampedArray,
  width: number,
  height: number,
  radius: number,
): Uint8Array {
  const solid = new Uint8Array(width * height)
  for (let i = 0; i < solid.length; i++) solid[i] = alpha[i] >= SOLID_ALPHA ? 1 : 0

  const close = dieCutReach(radius) - radius
  let mask = dilate(solid, width, height, radius + close)
  if (close > 0) mask = erode(mask, width, height, close)
  fillHoles(mask, width, height)
  return mask
}

/** Bounding box of the set pixels, or null when the mask is empty. */
export function maskBounds(
  mask: Uint8Array,
  width: number,
  height: number,
): { x: number; y: number; w: number; h: number } | null {
  let minX = width
  let minY = height
  let maxX = -1
  let maxY = -1
  for (let y = 0; y < height; y++) {
    const row = y * width
    for (let x = 0; x < width; x++) {
      if (mask[row + x]) {
        if (x < minX) minX = x
        if (x > maxX) maxX = x
        if (y < minY) minY = y
        if (y > maxY) maxY = y
      }
    }
  }
  if (maxX < 0) return null
  return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 }
}
