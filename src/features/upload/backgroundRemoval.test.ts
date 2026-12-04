import { beforeEach, describe, expect, it, vi } from 'vitest'

const lib = vi.hoisted(() => ({ removeBackground: vi.fn() }))
vi.mock('@imgly/background-removal', () => ({ removeBackground: lib.removeBackground }))

import { BackgroundRemovalError, removeBackground } from './backgroundRemoval'

type Progress = (key: string, current: number, total: number) => void

describe('removeBackground', () => {
  beforeEach(() => {
    lib.removeBackground.mockReset()
  })

  it('runs the small PNG model and resolves to a PNG data URL', async () => {
    lib.removeBackground.mockResolvedValue(new Blob([new Uint8Array([1, 2, 3])], { type: 'image/png' }))
    const out = await removeBackground('data:image/png;base64,AAA')
    expect(out.startsWith('data:image/png')).toBe(true)
    const [src, config] = lib.removeBackground.mock.calls[0]
    expect(src).toBe('data:image/png;base64,AAA')
    expect(config.model).toBe('isnet_quint8')
    expect(config.output.format).toBe('image/webp')
  })

  it('aggregates per-asset progress into a monotonic 0..1 fraction ending at 1', async () => {
    lib.removeBackground.mockImplementation(async (_src: string, config: { progress: Progress }) => {
      config.progress('fetch:/models/isnet_quint8', 0, 100)
      config.progress('fetch:/onnxruntime-web/ort.wasm', 0, 300)
      config.progress('fetch:/models/isnet_quint8', 50, 100)
      config.progress('fetch:/onnxruntime-web/ort.wasm', 300, 300)
      config.progress('fetch:/models/isnet_quint8', 40, 100) // never goes backwards
      config.progress('compute:inference', 0, 1)
      return new Blob([new Uint8Array([1])], { type: 'image/png' })
    })
    const seen: number[] = []
    await removeBackground('data:x', (f) => seen.push(f))
    expect(seen.length).toBeGreaterThan(2)
    for (let i = 1; i < seen.length; i++) expect(seen[i]).toBeGreaterThanOrEqual(seen[i - 1])
    expect(seen.every((f) => f >= 0 && f <= 1)).toBe(true)
    expect(seen.at(-1)).toBe(1)
  })

  it('wraps library failures in BackgroundRemovalError keeping the cause', async () => {
    const boom = new Error('network down')
    lib.removeBackground.mockRejectedValue(boom)
    const err = await removeBackground('data:x').catch((e: unknown) => e)
    expect(err).toBeInstanceOf(BackgroundRemovalError)
    expect((err as Error).message).toBe(
      "Couldn't remove the background. Check your internet connection and try again.",
    )
    expect((err as Error).cause).toBe(boom)
  })

  it('wraps synchronous throws too', async () => {
    lib.removeBackground.mockImplementation(() => {
      throw new Error('sync')
    })
    await expect(removeBackground('data:x')).rejects.toBeInstanceOf(BackgroundRemovalError)
  })
})
