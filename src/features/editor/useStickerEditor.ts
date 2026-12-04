import { type RefObject, useEffect, useState, useSyncExternalStore } from 'react'
import { shouldHandleShortcut } from './shortcuts'
import { type EditorState, StickerEditor } from './StickerEditor'

const NO_STATE: EditorState | null = null
const noopSubscribe = () => () => {}

/**
 * Mount a StickerEditor inside `containerRef` (a square box) and keep it sized to it.
 * Returns the editor (null until mounted) and its live state.
 */
export function useStickerEditor(containerRef: RefObject<HTMLDivElement | null>, active = true) {
  const [editor, setEditor] = useState<StickerEditor | null>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const el = document.createElement('canvas')
    container.appendChild(el)
    const ed = new StickerEditor(el)
    setEditor(ed)

    const fit = () => {
      // skip while hidden (e.g. the gallery is showing) so the canvas never collapses to 0px
      if (container.clientWidth > 0) ed.resize(container.clientWidth)
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(container)

    return () => {
      observer.disconnect()
      ed.dispose()
      container.replaceChildren()
      setEditor(null)
    }
  }, [containerRef])

  const state = useSyncExternalStore(
    editor ? editor.subscribe : noopSubscribe,
    editor ? editor.getState : () => NO_STATE,
  )

  // keyboard shortcuts
  useEffect(() => {
    if (!editor) return
    const onKey = (e: KeyboardEvent) => {
      if (!shouldHandleShortcut({ active, target: e.target, editingText: editor.isEditingText() })) return
      const mod = e.ctrlKey || e.metaKey
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault()
        editor.deleteSelected()
      } else if (mod && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        void (e.shiftKey ? editor.redo() : editor.undo())
      } else if (mod && e.key.toLowerCase() === 'y') {
        e.preventDefault()
        void editor.redo()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [editor, active])

  return { editor, state }
}
