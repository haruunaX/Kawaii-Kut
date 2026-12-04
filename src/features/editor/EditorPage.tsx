import { type DragEvent, useCallback, useEffect, useRef, useState } from 'react'
import { AppHeader } from '../../components/AppHeader'
import { celebrate } from '../../components/motion/celebrate'
import type { MascotMood } from '../../components/motion/Mascot'
import { ProgressOverlay } from '../../components/motion/ProgressOverlay'
import { useMotionOK } from '../../components/motion/useMotionOK'
import { useToast } from '../../components/Toast'
import type { StickerElement } from '../elements/catalog'
import { removeBackground } from '../upload/backgroundRemoval'
import { ACCEPT_ATTR, UploadError, imageFromClipboard, imageFromDrop, loadImageFile } from '../upload/imageFile'
import { DieCutPreview } from './DieCutPreview'
import { guardWindowFileDrops } from './dropGuard'
import { ElementsPanel } from './ElementsPanel'
import { type BorderSettings, downloadCanvas, exportSticker } from './exportSticker'
import { fileNameFor } from './fileName'
import { shouldHandlePaste } from './paste'
import { SelectionBar } from './SelectionBar'
import { ARTBOARD } from './StickerEditor'
import { ToolDock } from './ToolDock'
import { ToolsPanel } from './ToolsPanel'
import { useStickerEditor } from './useStickerEditor'

const DEFAULT_BORDER: BorderSettings = { enabled: true, size: 'medium' }

type MobileTab = 'elements' | 'brush' | 'preview'
const MOBILE_TABS: { id: MobileTab; label: string }[] = [
  { id: 'elements', label: 'Elements' },
  { id: 'brush', label: 'Brush & colors' },
  { id: 'preview', label: 'Preview' },
]

type EditorPageProps = {
  /** Called with whether the canvas has something on it (for the leave-page warning). */
  onHasContentChange: (hasContent: boolean) => void
  /** Called once the editor is mounted and fonts are loaded. */
  onReady: () => void
}

export function EditorPage({ onHasContentChange, onReady }: EditorPageProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [bgProgress, setBgProgress] = useState<number | null | undefined>(undefined)
  const removing = bgProgress !== undefined
  const removingRef = useRef(false)
  // shortcuts pause while the background is being removed
  const { editor, state } = useStickerEditor(containerRef, !removing)
  const toast = useToast()
  const motionOK = useMotionOK()
  const [border, setBorder] = useState<BorderSettings>(DEFAULT_BORDER)
  const [busy, setBusy] = useState(false)
  const [mood, setMoodState] = useState<MascotMood>('idle')
  const moodTimer = useRef<number | undefined>(undefined)
  const [dropping, setDropping] = useState(false)
  const [scale, setScale] = useState(1)
  const [tab, setTab] = useState<MobileTab>('elements')

  const hasContent = !!state && !state.isEmpty
  useEffect(() => onHasContentChange(hasContent), [hasContent, onHasContentChange])

  useEffect(() => editor?.setMotion(motionOK), [editor, motionOK])

  // a file dropped outside the canvas must not make the browser open it (and leave the page)
  useEffect(() => guardWindowFileDrops(), [])

  // ready = editor mounted and fonts loaded
  useEffect(() => {
    if (!editor) return
    let alive = true
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts
    void (fonts?.ready ?? Promise.resolve()).then(() => alive && onReady())
    return () => {
      alive = false
    }
  }, [editor, onReady])

  // selection bar positioning: CSS px per artboard px
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const update = () => el.clientWidth > 0 && setScale(el.clientWidth / ARTBOARD)
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const setMood = useCallback((m: MascotMood, ms = 1400) => {
    window.clearTimeout(moodTimer.current)
    setMoodState(m)
    if (m !== 'idle' && m !== 'think') moodTimer.current = window.setTimeout(() => setMoodState('idle'), ms)
  }, [])

  // ---- adding things --------------------------------------------------

  const pickElement = (el: StickerElement) => {
    void editor?.addElement(el)
    setMood('hop', 700)
  }

  const addFile = useCallback(
    async (file: File) => {
      if (!editor) return
      try {
        const src = await loadImageFile(file)
        await editor.addImage(src)
        setMood('hop', 700)
      } catch (err) {
        toast.show(err instanceof UploadError ? err.message : "We couldn't open that picture.", 'error')
      }
    },
    [editor, toast, setMood],
  )

  const openFilePicker = () => fileInputRef.current?.click()

  // paste a picture anywhere on the page
  useEffect(() => {
    if (!editor) return
    const onPaste = (e: ClipboardEvent) => {
      if (removingRef.current) return
      if (!shouldHandlePaste({ target: e.target, editingText: editor.isEditingText() })) return
      const file = imageFromClipboard(e)
      if (!file) return
      e.preventDefault()
      void addFile(file)
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [editor, addFile])

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDropping(false)
    const file = imageFromDrop(e.nativeEvent)
    if (file) void addFile(file)
    else if (e.dataTransfer.files.length) toast.show(new UploadError('type').message, 'error')
  }

  // ---- remove background ----------------------------------------------

  const handleRemoveBackground = async () => {
    const photo = editor?.selectedPhoto()
    if (!editor || !photo || removingRef.current) return
    removingRef.current = true
    setBgProgress(0)
    setMood('think')
    try {
      const cutout = await removeBackground(photo.getSrc(), (p) => setBgProgress(p))
      if (await editor.replaceImageSource(photo, cutout)) {
        toast.show('Background snipped away ✦')
        setMood('cheer')
      } else {
        toast.show('That photo is gone, so nothing was changed.')
        setMood('idle')
      }
    } catch (err) {
      toast.show(err instanceof Error ? err.message : "Couldn't remove the background.", 'error')
      setMood('idle')
    } finally {
      removingRef.current = false
      setBgProgress(undefined)
    }
  }

  // ---- download -------------------------------------------------------

  // download finishes any text being typed first
  const render = useCallback((s: number) => editor!.renderArtboard(s, { commitText: true }), [editor])

  const handleDownload = async () => {
    if (!editor) return
    setBusy(true)
    try {
      const png = await exportSticker(render, border, 2)
      if (!png) return
      await downloadCanvas(png, fileNameFor('', new Date()))
      celebrate()
      setMood('cheer', 2200)
    } catch {
      toast.show("Couldn't create the PNG. Please try again.", 'error')
    } finally {
      setBusy(false)
    }
  }

  const pct = bgProgress == null ? null : Math.round(bgProgress * 100)

  return (
    <div className="flex min-h-dvh flex-col lg:h-dvh">
      <AppHeader
        mood={mood}
        onDownload={() => void handleDownload()}
        downloadDisabled={!hasContent || busy}
        busy={busy}
      />

      <main className="mx-auto grid w-full max-w-[1500px] flex-1 grid-cols-[minmax(0,1fr)] gap-4 p-3 sm:p-5 lg:min-h-0 lg:grid-cols-[minmax(250px,300px)_minmax(0,1fr)_minmax(250px,300px)]">
        {/* canvas first on phones */}
        <section
          aria-label="Sticker canvas"
          className="flex min-h-0 min-w-0 flex-col items-center justify-center gap-3 lg:order-2"
        >
          <div className="relative w-full max-w-[min(100%,calc(100dvh-11rem))] lg:max-w-[min(100%,calc(100dvh-12rem))]">
            <div
              onDragOver={(e) => {
                e.preventDefault()
                setDropping(true)
              }}
              onDragLeave={() => setDropping(false)}
              onDrop={onDrop}
              className={`relative overflow-hidden rounded-[28px] border-2 border-ink bg-white shadow-chunky transition-[outline-color] ${
                dropping ? 'outline-4 outline-offset-4 outline-pink-deep outline-dashed' : 'outline-transparent'
              }`}
              style={{
                backgroundImage: 'repeating-conic-gradient(var(--color-peel) 0 25%, #ffffff 0 50%)',
                backgroundSize: '24px 24px',
              }}
            >
              <div ref={containerRef} className="aspect-square w-full touch-none" />
              {state?.isEmpty && (
                <div className="pointer-events-none absolute inset-0 grid place-items-center p-6 text-center">
                  <p className="font-display text-lg text-ink-soft/80">
                    Tap an element, draw,
                    <br />
                    or drop a photo here ✦
                  </p>
                </div>
              )}
              {dropping && (
                <div className="pointer-events-none absolute inset-0 grid place-items-center bg-pink/20">
                  <p className="rounded-full border-2 border-ink bg-white px-4 py-2 font-display text-ink shadow-chunky-sm">
                    Drop it like it's cute
                  </p>
                </div>
              )}
            </div>
            {editor && state && (
              <SelectionBar
                editor={editor}
                state={state}
                scale={scale}
                onRemoveBackground={() => void handleRemoveBackground()}
              />
            )}
            {editor && state && (
              <div className="mt-4 flex justify-center lg:absolute lg:inset-x-0 lg:-bottom-7 lg:mt-0">
                <ToolDock editor={editor} state={state} onAddPhoto={openFilePicker} />
              </div>
            )}
          </div>
        </section>

        {/* phone tabs */}
        <div role="tablist" aria-label="Panels" className="flex gap-1.5 rounded-full border-2 border-ink bg-white p-1 shadow-chunky-sm lg:hidden">
          {MOBILE_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`min-h-10 flex-1 rounded-full text-sm font-semibold transition-colors ${
                tab === t.id ? 'bg-pink text-ink' : 'text-ink-soft'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <aside className={`min-h-0 lg:order-1 lg:block ${tab === 'elements' ? '' : 'hidden'}`}>
          <ElementsPanel onPick={pickElement} onAddPhoto={openFilePicker} />
        </aside>

        <aside className="flex min-h-0 flex-col gap-4 overflow-y-auto lg:order-3">
          {editor && state && (
            <>
              <div className={`lg:block ${tab === 'preview' ? '' : 'hidden'}`}>
                <DieCutPreview editor={editor} revision={state.revision} border={border} />
              </div>
              <div className={`lg:block ${tab === 'brush' ? '' : 'hidden'}`}>
                <ToolsPanel editor={editor} state={state} border={border} onBorderChange={setBorder} />
              </div>
            </>
          )}
        </aside>
      </main>

      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPT_ATTR}
        className="hidden"
        aria-hidden="true"
        tabIndex={-1}
        onChange={(e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (file) void addFile(file)
        }}
      />

      <ProgressOverlay
        open={removing}
        label={pct !== null && pct >= 100 ? 'Snipping out the background…' : 'Getting the scissors ready…'}
        progress={bgProgress ?? null}
      />
    </div>
  )
}
