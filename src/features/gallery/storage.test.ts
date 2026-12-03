import 'fake-indexeddb/auto'
import * as idb from 'idb-keyval'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('idb-keyval', async (importOriginal) => {
  const real = await importOriginal<typeof import('idb-keyval')>()
  return { ...real, set: vi.fn(real.set) }
})
import {
  StorageError,
  deleteSticker,
  getSticker,
  listStickers,
  nextDefaultName,
  saveSticker,
} from './storage'

const input = {
  name: 'Bunny',
  canvasJson: { objects: [{ type: 'rect' }] },
  border: { enabled: true, size: 'medium' as const },
  thumbnailDataUrl: 'data:image/png;base64,AAA',
}

beforeEach(async () => {
  for (const s of await listStickers()) await deleteSticker(s.id)
})

describe('sticker storage', () => {
  it('round-trips a saved sticker', async () => {
    const saved = await saveSticker(input)
    expect(saved.id).toBeTruthy()
    const loaded = await getSticker(saved.id)
    expect(loaded).toEqual(saved)
    expect(loaded?.canvasJson).toEqual(input.canvasJson)
    expect(loaded?.border).toEqual({ enabled: true, size: 'medium' })
  })

  it('keeps createdAt and bumps updatedAt on update', async () => {
    const first = await saveSticker(input)
    await new Promise((r) => setTimeout(r, 5))
    const second = await saveSticker({ ...input, id: first.id, name: 'Bunny 2' })
    expect(second.id).toBe(first.id)
    expect(second.createdAt).toBe(first.createdAt)
    expect(second.updatedAt).toBeGreaterThan(first.updatedAt)
    expect((await listStickers()).length).toBe(1)
  })

  it('lists newest first', async () => {
    const a = await saveSticker({ ...input, name: 'A' })
    await new Promise((r) => setTimeout(r, 5))
    const b = await saveSticker({ ...input, name: 'B' })
    expect((await listStickers()).map((s) => s.id)).toEqual([b.id, a.id])
  })

  it('deletes a sticker', async () => {
    const s = await saveSticker(input)
    await deleteSticker(s.id)
    expect(await getSticker(s.id)).toBeUndefined()
  })

  it('suggests the next default name', async () => {
    expect(await nextDefaultName()).toBe('Sticker 1')
    await saveSticker(input)
    expect(await nextDefaultName()).toBe('Sticker 2')
  })

  it('wraps storage failures in StorageError', async () => {
    vi.mocked(idb.set).mockRejectedValueOnce(new Error('QuotaExceededError'))
    await expect(saveSticker(input)).rejects.toBeInstanceOf(StorageError)
  })
})
