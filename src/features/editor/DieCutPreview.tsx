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
    <section aria-label="Preview" className="flex flex-col gap-2 rounded-3xl bg-cream p-3 shadow-sm">
      <h3 className="text-xs font-semibold tracking-wide text-ink-soft uppercase">Preview</h3>
      <div className="flex aspect-square items-center justify-center p-2">
        {url ? (
          <img
            src={url}
            alt="Sticker preview"
            className="max-h-full max-w-full object-contain drop-shadow-[0_6px_10px_rgba(59,47,74,0.25)]"
          />
        ) : (
          <p className="text-center text-sm font-medium text-ink-soft">Add something cute! ✨</p>
        )}
      </div>
    </section>
  )
}
