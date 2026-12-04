import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import type { EditorState, StickerEditor } from './StickerEditor'
import { ToolDock } from './ToolDock'
import { SelectionBar } from './SelectionBar'

afterEach(cleanup)

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver
})

const baseState: EditorState = {
  tool: 'select',
  brushColor: '#4a3540',
  brushSize: 8,
  hasSelection: false,
  selectionIsText: false,
  selectionIsPhoto: false,
  canUndo: false,
  canRedo: true,
  isEmpty: false,
  dirty: false,
  revision: 0,
}

function fakeEditor() {
  const handlers: Record<string, () => void> = {}
  return {
    setTool: vi.fn(),
    addText: vi.fn(),
    undo: vi.fn(),
    redo: vi.fn(),
    clear: vi.fn(),
    duplicateSelected: vi.fn(),
    flipSelected: vi.fn(),
    bringForward: vi.fn(),
    sendBackward: vi.fn(),
    deleteSelected: vi.fn(),
    canvas: {
      getActiveObject: () => ({ getBoundingRect: () => ({ left: 100, top: 200, width: 50, height: 50 }) }),
      on: (name: string, fn: () => void) => (handlers[name] = fn),
      off: vi.fn(),
    },
  }
}

describe('ToolDock', () => {
  it('switches tools, adds text and photos, and respects undo/redo availability', () => {
    const ed = fakeEditor()
    const onAddPhoto = vi.fn()
    render(<ToolDock editor={ed as unknown as StickerEditor} state={baseState} onAddPhoto={onAddPhoto} />)
    fireEvent.click(screen.getByRole('button', { name: 'Draw' }))
    expect(ed.setTool).toHaveBeenCalledWith('draw')
    fireEvent.click(screen.getByRole('button', { name: 'Add text' }))
    expect(ed.addText).toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Add a photo' }))
    expect(onAddPhoto).toHaveBeenCalled()
    expect((screen.getByRole('button', { name: 'Undo' }) as HTMLButtonElement).disabled).toBe(true)
    fireEvent.click(screen.getByRole('button', { name: 'Redo' }))
    expect(ed.redo).toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Select' }).getAttribute('aria-pressed')).toBe('true')
  })

  it('asks before clearing', () => {
    const ed = fakeEditor()
    render(<ToolDock editor={ed as unknown as StickerEditor} state={baseState} onAddPhoto={() => {}} />)
    fireEvent.click(screen.getByRole('button', { name: 'Clear everything' }))
    expect(ed.clear).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Yes, clear it' }))
    expect(ed.clear).toHaveBeenCalled()
  })
})

describe('SelectionBar', () => {
  const props = (state: Partial<EditorState>) => ({
    editor: fakeEditor() as unknown as StickerEditor,
    state: { ...baseState, hasSelection: true, ...state },
    scale: 1,
    onRemoveBackground: vi.fn(),
  })

  it('is hidden without a selection', () => {
    render(<SelectionBar {...props({ hasSelection: false })} />)
    expect(screen.queryByRole('toolbar')).toBeNull()
  })

  it('offers Remove background only for photos', () => {
    const p = props({ selectionIsPhoto: true })
    const { unmount } = render(<SelectionBar {...p} />)
    fireEvent.click(screen.getByRole('button', { name: 'Remove background' }))
    expect(p.onRemoveBackground).toHaveBeenCalled()
    unmount()
    render(<SelectionBar {...props({ selectionIsPhoto: false })} />)
    expect(screen.queryByRole('button', { name: 'Remove background' })).toBeNull()
  })

  it('runs selection actions', () => {
    const p = props({})
    render(<SelectionBar {...p} />)
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }))
    expect(p.editor.deleteSelected).toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Duplicate' }))
    expect(p.editor.duplicateSelected).toHaveBeenCalled()
  })
})
