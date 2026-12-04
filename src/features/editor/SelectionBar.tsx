import * as Tooltip from '@radix-ui/react-tooltip'
import { useEffect, useState } from 'react'
import {
  BackwardIcon,
  DeleteIcon,
  DuplicateIcon,
  FlipIcon,
  ForwardIcon,
  MagicIcon,
} from '../../components/icons'
import { DockButton, DockDivider } from './DockButton'
import type { EditorState, StickerEditor } from './StickerEditor'

type SelectionBarProps = {
  editor: StickerEditor
  state: EditorState
  /** CSS px per artboard px (canvas box width / ARTBOARD) */
  scale: number
  onRemoveBackground: () => void
}

const MOVING = ['object:moving', 'object:scaling', 'object:rotating'] as const

/** Little floating bar above the selected thing: duplicate, flip, layer, delete, remove background. */
export function SelectionBar({ editor, state, scale, onRemoveBackground }: SelectionBarProps) {
  const [dragging, setDragging] = useState(false)

  // hide while the selection is being moved, show again when it lands
  useEffect(() => {
    const start = () => setDragging(true)
    const end = () => setDragging(false)
    for (const ev of MOVING) editor.canvas.on(ev, start)
    editor.canvas.on('mouse:up', end)
    return () => {
      for (const ev of MOVING) editor.canvas.off(ev, start)
      editor.canvas.off('mouse:up', end)
    }
  }, [editor])

  if (!state.hasSelection || dragging || state.tool !== 'select') return null
  const active = editor.canvas.getActiveObject()
  if (!active) return null
  // state.revision is read so the bar re-renders (and re-positions) after every change
  void state.revision
  const box = active.getBoundingRect()
  const centerX = (box.left + box.width / 2) * scale
  const top = box.top * scale
  const above = top > 64

  return (
    <Tooltip.Provider delayDuration={300}>
      <div
        role="toolbar"
        aria-label="Selection"
        style={{ left: centerX, top: above ? top - 12 : (box.top + box.height) * scale + 12 }}
        className={`absolute z-10 flex -translate-x-1/2 items-center gap-0.5 rounded-full border-2 border-ink bg-white px-1.5 py-1 shadow-chunky ${
          above ? '-translate-y-full' : ''
        }`}
      >
        {state.selectionIsPhoto && (
          <>
            <DockButton label="Remove background" onClick={onRemoveBackground} className="bg-butter/60">
              <MagicIcon size={24} />
            </DockButton>
            <DockDivider />
          </>
        )}
        <DockButton label="Duplicate" onClick={() => void editor.duplicateSelected()}>
          <DuplicateIcon size={24} />
        </DockButton>
        <DockButton label="Flip" onClick={() => editor.flipSelected()}>
          <FlipIcon size={24} />
        </DockButton>
        <DockButton label="Bring forward" onClick={() => editor.bringForward()}>
          <ForwardIcon size={24} />
        </DockButton>
        <DockButton label="Send backward" onClick={() => editor.sendBackward()}>
          <BackwardIcon size={24} />
        </DockButton>
        <DockButton label="Delete" onClick={() => editor.deleteSelected()}>
          <DeleteIcon size={24} />
        </DockButton>
      </div>
    </Tooltip.Provider>
  )
}
