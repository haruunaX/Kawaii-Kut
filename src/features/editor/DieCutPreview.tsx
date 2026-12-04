import { useEffect, useRef, useState } from 'react'
import { type BorderSettings, exportSticker } from './exportSticker'
import type { StickerEditor } from './StickerEditor'

const DEBOUNCE_MS = 300

export function DieCutPreview({
  editor,
  revision,
  border,
}: {
  editor: StickerEditor
  revision: number
  border: BorderSettings
}) {
  const [url, setUrl] = useState<string | null>(null)
  const requestId = useRef(0)
  const { enabled, size } = border

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const id = ++requestId.current
      exportSticker((s) => editor.renderArtboard(s), { enabled, size }, 0.5)
        .then((canvas) => {
          if (id !== requestId.current) return
          setUrl(canvas ? canvas.toDataURL() : null)
        })
        .catch(() => {
          if (id === requestId.current) setUrl(null)
        })
    }, DEBOUNCE_MS)
    return () => window.clearTimeout(timer)
  }, [editor, revision, enabled, size])

  // Invalidate any in-flight request when unmounting.
  useEffect(
    () => () => {
      requestId.current++
    },
    [],
  )

  return (
    <section
      aria-label="Preview"
      className="flex flex-col gap-2 rounded-[28px] border-2 border-ink bg-white p-4 shadow-chunky"
    >
      <h3 className="font-display text-sm text-ink">Preview</h3>
      <div
        className="flex aspect-square items-center justify-center overflow-hidden rounded-2xl border-2 border-ink p-3"
        style={{
          backgroundColor: '#ffffff',
          backgroundImage:
            'conic-gradient(var(--color-peel) 25%, transparent 0 50%, var(--color-peel) 0 75%, transparent 0)',
          backgroundSize: '16px 16px',
        }}
      >
        {url ? (
          <img
            src={url}
            alt="Sticker preview"
            className="max-h-full max-w-full object-contain drop-shadow-[0_6px_10px_rgba(74,53,64,0.25)]"
          />
        ) : (
          <p className="rounded-full border-2 border-ink bg-white px-3 py-1 text-center text-sm font-semibold text-ink-soft">
            Your sticker shows up here ✦
          </p>
        )}
      </div>
    </section>
  )
}
