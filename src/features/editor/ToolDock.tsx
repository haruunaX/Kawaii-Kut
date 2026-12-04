import * as Dialog from '@radix-ui/react-dialog'
import * as Tooltip from '@radix-ui/react-tooltip'
import { useState } from 'react'
import {
  ClearIcon,
  DrawIcon,
  EraseIcon,
  PhotoIcon,
  RedoIcon,
  SelectIcon,
  TextIcon,
  UndoIcon,
} from '../../components/icons'
import { DockButton, DockDivider } from './DockButton'
import type { EditorState, StickerEditor, Tool } from './StickerEditor'

const TOOLS: { tool: Tool; label: string; Icon: typeof SelectIcon }[] = [
  { tool: 'select', label: 'Select', Icon: SelectIcon },
  { tool: 'draw', label: 'Draw', Icon: DrawIcon },
  { tool: 'erase', label: 'Erase', Icon: EraseIcon },
]

type ToolDockProps = { editor: StickerEditor; state: EditorState; onAddPhoto: () => void }

/** The floating pill of main tools over the bottom of the canvas. */
export function ToolDock({ editor, state, onAddPhoto }: ToolDockProps) {
  const [confirmClear, setConfirmClear] = useState(false)

  return (
    <Tooltip.Provider delayDuration={300}>
      <div
        role="toolbar"
        aria-label="Tools"
        className="flex max-w-full flex-wrap items-center justify-center gap-1 rounded-[26px] border-2 border-ink bg-white px-2 py-1.5 shadow-chunky sm:flex-nowrap sm:rounded-full"
      >
        {TOOLS.map(({ tool, label, Icon }) => (
          <DockButton key={tool} label={label} pressed={state.tool === tool} onClick={() => editor.setTool(tool)}>
            <Icon size={26} />
          </DockButton>
        ))}
        <DockButton label="Add text" onClick={() => editor.addText()}>
          <TextIcon size={26} />
        </DockButton>
        <DockButton label="Add a photo" onClick={onAddPhoto}>
          <PhotoIcon size={26} />
        </DockButton>
        <DockDivider breakOnPhones />
        <DockButton label="Undo" disabled={!state.canUndo} onClick={() => void editor.undo()}>
          <UndoIcon size={26} />
        </DockButton>
        <DockButton label="Redo" disabled={!state.canRedo} onClick={() => void editor.redo()}>
          <RedoIcon size={26} />
        </DockButton>
        <DockButton label="Clear everything" disabled={state.isEmpty} onClick={() => setConfirmClear(true)}>
          <ClearIcon size={26} />
        </DockButton>
      </div>

      <Dialog.Root open={confirmClear} onOpenChange={setConfirmClear}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-ink/30 backdrop-blur-sm" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[min(22rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-[28px] border-2 border-ink bg-white p-5 text-center shadow-chunky">
            <Dialog.Title className="font-display text-lg text-ink">Start over?</Dialog.Title>
            <Dialog.Description className="mt-1 text-sm text-ink-soft">
              This clears everything on your sticker. You can undo it right after.
            </Dialog.Description>
            <div className="mt-4 flex justify-center gap-2">
              <Dialog.Close className="min-h-11 rounded-full border-2 border-ink bg-white px-4 font-semibold shadow-chunky-sm active:translate-y-0.5 active:shadow-none">
                Keep it
              </Dialog.Close>
              <button
                type="button"
                onClick={() => {
                  editor.clear()
                  setConfirmClear(false)
                }}
                className="min-h-11 rounded-full border-2 border-ink bg-pink-deep px-4 font-semibold text-white shadow-chunky-sm active:translate-y-0.5 active:shadow-none"
              >
                Yes, clear it
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </Tooltip.Provider>
  )
}
