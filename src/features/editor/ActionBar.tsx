import { DownloadIcon, RedoIcon, SaveIcon, SparkleIcon, UndoIcon } from './icons'
import type { EditorState, StickerEditor } from './StickerEditor'

const ghost =
  'flex min-h-10 items-center gap-1.5 rounded-full bg-white/80 px-3 text-sm font-semibold text-ink shadow-sm transition-colors hover:bg-pink/30 disabled:cursor-not-allowed disabled:opacity-40'
const primary =
  'flex min-h-10 items-center gap-1.5 rounded-full px-4 text-sm font-semibold shadow transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0'

export function ActionBar({
  editor,
  state,
  onSave,
  onDownload,
  busy,
}: {
  editor: StickerEditor
  state: EditorState
  onSave: () => void
  onDownload: () => void
  busy?: boolean
}) {
  const exportDisabled = state.isEmpty || !!busy
  const exportTitle = state.isEmpty ? 'Add something to your sticker first' : undefined

  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          aria-label="Undo"
          disabled={!state.canUndo}
          onClick={() => void editor.undo()}
          className={ghost}
        >
          <UndoIcon />
          <span className="hidden sm:inline">Undo</span>
        </button>
        <button
          type="button"
          aria-label="Redo"
          disabled={!state.canRedo}
          onClick={() => void editor.redo()}
          className={ghost}
        >
          <RedoIcon />
          <span className="hidden sm:inline">Redo</span>
        </button>
        <button
          type="button"
          aria-label="Clear"
          disabled={state.isEmpty}
          onClick={() => {
            if (window.confirm('Clear the whole sticker?')) editor.clear()
          }}
          className={ghost}
        >
          <SparkleIcon />
          <span className="hidden sm:inline">Clear</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={exportDisabled}
          title={exportTitle}
          aria-busy={busy || undefined}
          onClick={onSave}
          className={`${primary} bg-mint text-ink`}
        >
          <SaveIcon />
          Save
        </button>
        <button
          type="button"
          disabled={exportDisabled}
          title={exportTitle}
          aria-busy={busy || undefined}
          onClick={onDownload}
          className={`${primary} bg-pink-deep text-white`}
        >
          <DownloadIcon />
          Download
        </button>
      </div>
    </div>
  )
}
