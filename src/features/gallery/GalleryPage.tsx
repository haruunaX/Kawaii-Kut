import { useEffect, useState } from 'react'
import { LogoMark } from '../../components/Logo'
import { downloadCanvas, exportSticker, rendererForDoc } from '../editor/exportSticker'
import { fileNameFor } from '../editor/fileName'
import type { StickerDoc } from '../editor/StickerEditor'
import { deleteSticker, listStickers, StorageError, type StickerRecord } from './storage'

type GalleryPageProps = {
  onEdit: (record: StickerRecord) => void
  onCreate: () => void
  onError?: (message: string) => void
}

const STORAGE_NOTE = "Your browser storage isn't available right now."

const actionClass =
  'min-h-10 flex-1 rounded-full px-2 text-sm font-semibold shadow-sm transition-colors focus-visible:outline-2 focus-visible:outline-pink-deep disabled:opacity-50'

export function GalleryPage({ onEdit, onCreate, onError }: GalleryPageProps) {
  const [stickers, setStickers] = useState<StickerRecord[] | null>(null)
  const [storageDown, setStorageDown] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    listStickers()
      .then((list) => {
        if (alive) setStickers(list)
      })
      .catch((err: unknown) => {
        if (!alive) return
        setStickers([])
        setStorageDown(true)
        onError?.(err instanceof StorageError ? "Couldn't load your stickers" : 'Something went wrong')
      })
    return () => {
      alive = false
    }
    // load once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function handleDownload(record: StickerRecord) {
    setBusyId(record.id)
    try {
      const render = await rendererForDoc(record.canvasJson as StickerDoc)
      const png = await exportSticker(render, record.border, 2)
      if (png) await downloadCanvas(png, fileNameFor(record.name, new Date()))
    } catch {
      onError?.("Couldn't download that sticker")
    } finally {
      setBusyId(null)
    }
  }

  async function handleDelete(record: StickerRecord) {
    if (!window.confirm(`Delete "${record.name}"?`)) return
    setBusyId(record.id)
    try {
      await deleteSticker(record.id)
      setStickers((list) => (list ?? []).filter((s) => s.id !== record.id))
    } catch (err) {
      if (err instanceof StorageError) setStorageDown(true)
      onError?.("Couldn't delete that sticker")
    } finally {
      setBusyId(null)
    }
  }

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">
      <h1 className="mb-5 flex items-baseline gap-2 text-2xl font-bold text-ink sm:text-3xl">
        My Stickers
        {stickers && (
          <span className="rounded-full bg-lavender px-3 py-0.5 text-base font-semibold text-ink-soft">
            {stickers.length}
          </span>
        )}
      </h1>

      {storageDown && (
        <p role="status" className="mb-5 rounded-2xl bg-peel px-4 py-3 text-ink-soft">
          {STORAGE_NOTE}
        </p>
      )}

      {stickers === null ? (
        <p role="status" className="py-16 text-center text-lg text-ink-soft">
          Loading your stickers…
        </p>
      ) : stickers.length === 0 ? (
        !storageDown && (
          <div className="flex flex-col items-center gap-4 rounded-3xl bg-cream px-6 py-14 text-center shadow-inner">
            <LogoMark size={96} />
            <p className="text-xl font-semibold text-ink">No stickers yet</p>
            <button
              type="button"
              onClick={onCreate}
              className="min-h-11 rounded-full bg-pink-deep px-6 font-semibold text-white shadow transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-deep"
            >
              Make your first sticker
            </button>
          </div>
        )
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {stickers.map((s) => (
            <li
              key={s.id}
              className="flex flex-col gap-2 rounded-3xl border-2 border-pink/30 bg-cream p-3 shadow-sm"
            >
              <div className="flex aspect-square items-center justify-center rounded-2xl bg-white/60 p-2">
                <img
                  src={s.thumbnailDataUrl}
                  alt=""
                  className="max-h-full max-w-full object-contain drop-shadow-[0_4px_6px_rgba(59,47,74,0.18)]"
                />
              </div>
              <div className="min-w-0 px-1">
                <h2 className="truncate font-semibold text-ink" title={s.name}>
                  {s.name}
                </h2>
                <p className="text-xs text-ink-soft">{new Date(s.updatedAt).toLocaleDateString()}</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  aria-label={`Edit ${s.name}`}
                  onClick={() => onEdit(s)}
                  className={`${actionClass} bg-pink-deep text-white hover:brightness-110`}
                >
                  Edit
                </button>
                <button
                  type="button"
                  aria-label={`Download ${s.name}`}
                  disabled={busyId === s.id}
                  onClick={() => void handleDownload(s)}
                  className={`${actionClass} bg-mint text-ink hover:brightness-95`}
                >
                  Download
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${s.name}`}
                  disabled={busyId === s.id}
                  onClick={() => void handleDelete(s)}
                  className={`${actionClass} bg-white text-ink-soft hover:bg-pink/30`}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
