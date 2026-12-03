import { useCallback, useEffect, useRef, useState } from 'react'
import { NameDialog } from '../../components/NameDialog'
import { useToast } from '../../components/Toast'
import { type StickerRecord, StorageError, nextDefaultName, saveSticker } from '../gallery/storage'
import { ActionBar } from './ActionBar'
import { buildRecordInput } from './actions'
import { DieCutPreview } from './DieCutPreview'
import { ElementsPanel } from './ElementsPanel'
import { type BorderSettings, downloadCanvas, exportSticker } from './exportSticker'
import { fileNameFor } from './fileName'
import type { StickerDoc } from './StickerEditor'
import { ToolsPanel } from './ToolsPanel'
import { useStickerEditor } from './useStickerEditor'

const DEFAULT_BORDER: BorderSettings = { enabled: true, size: 'medium' }

type EditorPageProps = {
  /** Sticker to open for editing; omit for a blank sticker. */
  initialSticker?: StickerRecord
  onSaved: (record: StickerRecord) => void
  onDirtyChange: (dirty: boolean) => void
  /** Whether the editor is the visible view (keyboard shortcuts only work then). */
  active?: boolean
}

type MobileTab = 'elements' | 'tools' | 'preview'

const sameBorder = (a: BorderSettings, b: BorderSettings) => a.enabled === b.enabled && a.size === b.size

export function EditorPage({ initialSticker, onSaved, onDirtyChange, active = true }: EditorPageProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const { editor, state } = useStickerEditor(containerRef, active)
  const toast = useToast()

  const [border, setBorder] = useState<BorderSettings>(initialSticker?.border ?? DEFAULT_BORDER)
  const [savedBorder, setSavedBorder] = useState<BorderSettings>(initialSticker?.border ?? DEFAULT_BORDER)
  const [current, setCurrent] = useState<{ id: string; name: string } | null>(
    initialSticker ? { id: initialSticker.id, name: initialSticker.name } : null,
  )
  const [dialog, setDialog] = useState<{ defaultName: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const [tab, setTab] = useState<MobileTab>('elements')

  // open the initial sticker once the editor is ready
  useEffect(() => {
    if (editor && initialSticker) void editor.loadDoc(initialSticker.canvasJson as StickerDoc)
  }, [editor, initialSticker])

  const dirty = !!state?.dirty || !sameBorder(border, savedBorder)
  useEffect(() => onDirtyChange(dirty), [dirty, onDirtyChange])

  // save/download finish any text being typed first
  const render = useCallback((scale: number) => editor!.renderArtboard(scale, { commitText: true }), [editor])

  const handleDownload = async () => {
    if (!editor) return
    setBusy(true)
    try {
      const png = await exportSticker(render, border, 2)
      if (png) await downloadCanvas(png, fileNameFor(current?.name, new Date()))
    } catch {
      toast.show("Couldn't create the PNG. Please try again.", 'error')
    } finally {
      setBusy(false)
    }
  }

  const openSaveDialog = async () => {
    let defaultName = current?.name ?? 'Sticker'
    if (!current) {
      try {
        defaultName = await nextDefaultName()
      } catch {
        /* storage problems surface on save */
      }
    }
    setDialog({ defaultName })
  }

  const save = async (name: string, asNew: boolean) => {
    if (!editor) return
    setDialog(null)
    setBusy(true)
    try {
      const sticker = await exportSticker(render, border, 1)
      if (!sticker) return
      const record = await saveSticker(
        buildRecordInput({
          id: asNew ? undefined : current?.id,
          name,
          doc: editor.getDoc(),
          border,
          sticker,
        }),
      )
      setCurrent({ id: record.id, name: record.name })
      setSavedBorder(border)
      editor.markSaved()
      toast.show('Saved to My Stickers ✨')
      onSaved(record)
    } catch (err) {
      toast.show(
        err instanceof StorageError
          ? "Couldn't save — your browser storage may be full or blocked."
          : "Couldn't save the sticker. Please try again.",
        'error',
      )
    } finally {
      setBusy(false)
    }
  }

  const tabs: { id: MobileTab; label: string }[] = [
    { id: 'elements', label: 'Elements' },
    { id: 'tools', label: 'Draw & Tools' },
    { id: 'preview', label: 'Preview' },
  ]

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-3 p-3 sm:p-4 lg:grid lg:grid-cols-[260px_minmax(0,1fr)_280px] lg:items-start lg:gap-4">
      {/* left: elements (desktop) */}
      <aside className="hidden max-h-[calc(100vh-7rem)] overflow-y-auto rounded-3xl bg-white/80 p-3 shadow-sm lg:block">
        <ElementsPanel onPick={(el) => void editor?.addElement(el)} />
      </aside>

      {/* center: canvas + actions */}
      <section className="flex flex-col items-center gap-3">
        <p className="text-sm text-ink-soft">
          {current ? (
            <>
              Editing <span className="font-semibold text-ink">{current.name}</span>
              {dirty && ' · unsaved changes'}
            </>
          ) : (
            'New sticker'
          )}
        </p>
        <div
          className="w-full max-w-[min(100%,calc(100vh-14rem))] overflow-hidden rounded-3xl border-4 border-white shadow-lg"
          style={{
            backgroundImage:
              'repeating-conic-gradient(var(--color-peel) 0 25%, #ffffff 0 50%)',
            backgroundSize: '24px 24px',
          }}
        >
          <div ref={containerRef} className="aspect-square w-full touch-none" />
        </div>
        {editor && state && (
          <ActionBar
            editor={editor}
            state={state}
            busy={busy}
            onSave={() => void openSaveDialog()}
            onDownload={() => void handleDownload()}
          />
        )}

        {/* mobile / tablet panels */}
        <div className="w-full lg:hidden">
          <div role="tablist" className="mb-2 flex gap-1 rounded-full bg-white/80 p-1 shadow-sm">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`min-h-10 flex-1 rounded-full text-sm font-semibold ${
                  tab === t.id ? 'bg-pink-deep text-white' : 'text-ink-soft'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="rounded-3xl bg-white/80 p-3 shadow-sm">
            {tab === 'elements' && <ElementsPanel onPick={(el) => void editor?.addElement(el)} />}
            {tab === 'tools' && editor && state && (
              <ToolsPanel editor={editor} state={state} border={border} onBorderChange={setBorder} />
            )}
            {tab === 'preview' && editor && state && (
              <DieCutPreview editor={editor} revision={state.revision} border={border} />
            )}
          </div>
        </div>
      </section>

      {/* right: tools + preview (desktop) */}
      <aside className="hidden max-h-[calc(100vh-7rem)] flex-col gap-3 overflow-y-auto lg:flex">
        {editor && state && (
          <>
            <div className="rounded-3xl bg-white/80 p-3 shadow-sm">
              <DieCutPreview editor={editor} revision={state.revision} border={border} />
            </div>
            <div className="rounded-3xl bg-white/80 p-3 shadow-sm">
              <ToolsPanel editor={editor} state={state} border={border} onBorderChange={setBorder} />
            </div>
          </>
        )}
      </aside>

      <NameDialog
        open={!!dialog}
        title={current ? 'Save sticker' : 'Name your sticker'}
        defaultName={dialog?.defaultName ?? ''}
        confirmLabel="Save"
        onConfirm={(name) => void save(name, false)}
        onCancel={() => setDialog(null)}
        secondaryAction={
          current ? { label: 'Save as new', onClick: (name) => void save(name, true) } : undefined
        }
      />
    </div>
  )
}
