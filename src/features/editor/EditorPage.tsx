import { useCallback, useEffect, useRef, useState } from 'react'
import { useToast } from '../../components/Toast'
import { ActionBar } from './ActionBar'
import { DieCutPreview } from './DieCutPreview'
import { ElementsPanel } from './ElementsPanel'
import { type BorderSettings, downloadCanvas, exportSticker } from './exportSticker'
import { fileNameFor } from './fileName'
import { ToolsPanel } from './ToolsPanel'
import { useStickerEditor } from './useStickerEditor'

const DEFAULT_BORDER: BorderSettings = { enabled: true, size: 'medium' }

type EditorPageProps = {
  /** Called with whether the canvas has something on it (for the leave-page warning). */
  onHasContentChange: (hasContent: boolean) => void
}

export function EditorPage({ onHasContentChange }: EditorPageProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const { editor, state } = useStickerEditor(containerRef)
  const toast = useToast()
  const [border, setBorder] = useState<BorderSettings>(DEFAULT_BORDER)
  const [busy, setBusy] = useState(false)

  const hasContent = !!state && !state.isEmpty
  useEffect(() => onHasContentChange(hasContent), [hasContent, onHasContentChange])

  // download finishes any text being typed first
  const render = useCallback((scale: number) => editor!.renderArtboard(scale, { commitText: true }), [editor])

  const handleDownload = async () => {
    if (!editor) return
    setBusy(true)
    try {
      const png = await exportSticker(render, border, 2)
      if (png) await downloadCanvas(png, fileNameFor('', new Date()))
    } catch {
      toast.show("Couldn't create the PNG. Please try again.", 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-3 p-3 lg:grid lg:grid-cols-[260px_minmax(0,1fr)_280px] lg:items-start">
      <aside className="rounded-3xl bg-white p-3">
        <ElementsPanel onPick={(el) => void editor?.addElement(el)} />
      </aside>
      <section className="flex flex-col items-center gap-3">
        <div className="w-full max-w-[min(100%,calc(100vh-12rem))] overflow-hidden rounded-3xl border-2 border-ink bg-white">
          <div ref={containerRef} className="aspect-square w-full touch-none" />
        </div>
        {editor && state && (
          <ActionBar editor={editor} state={state} busy={busy} onDownload={() => void handleDownload()} />
        )}
      </section>
      <aside className="flex flex-col gap-3">
        {editor && state && (
          <>
            <DieCutPreview editor={editor} revision={state.revision} border={border} />
            <ToolsPanel editor={editor} state={state} border={border} onBorderChange={setBorder} />
          </>
        )}
      </aside>
    </div>
  )
}
