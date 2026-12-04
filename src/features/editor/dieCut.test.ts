import { describe, expect, it } from 'vitest'
import { BORDER_SIZES, dieCutMask, dieCutReach, maskBounds } from './dieCut'

function blank(w: number, h: number) {
  return new Uint8ClampedArray(w * h)
}

function fillRect(a: Uint8ClampedArray, w: number, x: number, y: number, rw: number, rh: number) {
  for (let j = y; j < y + rh; j++) for (let i = x; i < x + rw; i++) a[j * w + i] = 255
}

describe('dieCutMask', () => {
  it('dilates a single pixel into a disc', () => {
    const w = 41
    const a = blank(w, w)
    a[20 * w + 20] = 255
    const m = dieCutMask(a, w, w, 5)
    expect(m[20 * w + 20]).toBe(1)
    expect(m[20 * w + 25]).toBe(1)
    expect(m[20 * w + 27]).toBe(0)
  })

  it('ignores nearly transparent pixels', () => {
    const w = 21
    const a = blank(w, w)
    a[10 * w + 10] = 10
    const m = dieCutMask(a, w, w, 3)
    expect(m.every((v) => v === 0)).toBe(true)
  })

  it('fills holes', () => {
    const w = 40
    const a = blank(w, w)
    for (let y = 0; y < w; y++)
      for (let x = 0; x < w; x++) {
        const d = Math.hypot(x - 20, y - 20)
        if (d >= 6 && d <= 10) a[y * w + x] = 255
      }
    const m = dieCutMask(a, w, w, 2)
    expect(m[20 * w + 20]).toBe(1)
  })

  it('merges close pieces', () => {
    const w = 40
    const a = blank(w, w)
    fillRect(a, w, 10, 18, 4, 4)
    fillRect(a, w, 20, 18, 4, 4) // gap of 6px between x=14 and x=20
    const m = dieCutMask(a, w, w, 4)
    expect(m[19 * w + 17]).toBe(1)
  })

  it('keeps pieces far apart separate', () => {
    const w = 100
    const a = blank(w, 40)
    fillRect(a, w, 10, 18, 4, 4)
    fillRect(a, w, 74, 18, 4, 4)
    const m = dieCutMask(a, w, 40, 4)
    expect(m[19 * w + 44]).toBe(0)
  })

  it('keeps a full ring around artwork when the canvas is padded by the radius', () => {
    const r = 6
    const w = 2 * r + 1
    const a = blank(w, w)
    a[r * w + r] = 255
    const m = dieCutMask(a, w, w, r)
    expect(m.length).toBe(w * w)
    expect(m[r * w + 0]).toBe(1)
    expect(m[r * w + (w - 1)]).toBe(1)
    expect(m[r]).toBe(1)
    expect(m[(w - 1) * w + r]).toBe(1)
  })

  it('handles a large canvas quickly', () => {
    const w = 1100
    const a = blank(w, w)
    fillRect(a, w, 300, 300, 500, 500)
    const t = performance.now()
    dieCutMask(a, w, w, 28)
    expect(performance.now() - t).toBeLessThan(5000)
  })
})

describe('maskBounds', () => {
  it('returns null for an empty mask', () => {
    expect(maskBounds(new Uint8Array(100), 10, 10)).toBeNull()
  })

  it('returns the bounding box of set pixels', () => {
    const w = 10
    const m = new Uint8Array(w * w)
    for (let y = 3; y < 8; y++) for (let x = 2; x < 6; x++) m[y * w + x] = 1
    expect(maskBounds(m, w, w)).toEqual({ x: 2, y: 3, w: 4, h: 5 })
  })
})

describe('BORDER_SIZES', () => {
  it('matches the spec', () => {
    expect(BORDER_SIZES).toEqual({ thin: 8, medium: 14, thick: 22 })
  })
})

describe('dieCutReach', () => {
  it('pads enough that a dot gets a round border', () => {
    const r = 10
    const reach = dieCutReach(r)
    const w = 2 * reach + 3
    const c = Math.floor(w / 2)
    const a = new Uint8ClampedArray(w * w)
    a[c * w + c] = 255
    const m = dieCutMask(a, w, w, r)
    expect(m[c * w + c + r]).toBe(1) // on the ring
    const d = Math.ceil(r * 0.85) // diagonal point ~1.2r away
    expect(m[(c + d) * w + (c + d)]).toBe(0)
    expect(m[0]).toBe(0) // corners stay transparent
  })
})
