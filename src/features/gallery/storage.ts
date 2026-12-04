import * as idb from 'idb-keyval'
import type { BorderSize } from '../editor/dieCut'

export type StickerRecord = {
  id: string
  name: string
  canvasJson: object
  border: { enabled: boolean; size: BorderSize }
  thumbnailDataUrl: string
  createdAt: number
  updatedAt: number
}

export type StickerInput = Omit<StickerRecord, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }

/** Thrown when the browser's storage can't be read or written (private mode, quota full…). */
export class StorageError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options)
    this.name = 'StorageError'
  }
}

let store: idb.UseStore | undefined
const getStore = () => (store ??= idb.createStore('kawaii-kut', 'stickers'))

async function guard<T>(action: string, run: () => Promise<T>): Promise<T> {
  try {
    return await run()
  } catch (cause) {
    throw new StorageError(`Could not ${action}`, { cause })
  }
}

export function listStickers(): Promise<StickerRecord[]> {
  return guard('load your stickers', async () => {
    const all = await idb.values<StickerRecord>(getStore())
    return all.sort((a, b) => b.updatedAt - a.updatedAt)
  })
}

export function getSticker(id: string): Promise<StickerRecord | undefined> {
  return guard('load the sticker', () => idb.get<StickerRecord>(id, getStore()))
}

export function saveSticker(input: StickerInput): Promise<StickerRecord> {
  return guard('save the sticker', async () => {
    const now = Date.now()
    const existing = input.id ? await idb.get<StickerRecord>(input.id, getStore()) : undefined
    const record: StickerRecord = {
      ...input,
      id: input.id ?? crypto.randomUUID(),
      createdAt: existing?.createdAt ?? now,
      // keep updatedAt strictly increasing even within the same millisecond
      updatedAt: existing ? Math.max(now, existing.updatedAt + 1) : now,
    }
    await idb.set(record.id, record, getStore())
    return record
  })
}

export function deleteSticker(id: string): Promise<void> {
  return guard('delete the sticker', () => idb.del(id, getStore()))
}

export async function nextDefaultName(): Promise<string> {
  const all = await listStickers()
  return `Sticker ${all.length + 1}`
}
