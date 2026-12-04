import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import type { BorderSettings } from './exportSticker'
import type { EditorState, StickerEditor } from './StickerEditor'
import { ToolsPanel } from './ToolsPanel'

beforeAll(() => {
  // Radix Slider measures itself with ResizeObserver and uses pointer capture; jsdom has neither.
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver
  Element.prototype.hasPointerCapture ??= () => false
  Element.prototype.setPointerCapture ??= () => {}
  Element.prototype.releasePointerCapture ??= () => {}
  Element.prototype.scrollIntoView ??= () => {}
})

afterEach(cleanup)

const SWATCHES = [
  '#4A3540',
  '#FFFFFF',
  '#FF8FB8',
  '#F2669B',
  '#FFC4A3',
  '#FFE38A',
  '#A8E6CF',
  '#9ED8F5',
  '#C8B6FF',
  '#B08CFF',
  '#9BCB7F',
  '#FF6B81',
]

function setup(over: Partial<EditorState> = {}, border: BorderSettings = { enabled: true, size: 'medium' }) {
  const editor = { setBrush: vi.fn(), applyColor: vi.fn() }
  const onBorderChange = vi.fn()
  const state: EditorState = {
    tool: 'draw',
    brushColor: '#4a3540',
    brushSize: 8,
    hasSelection: false,
    selectionIsText: false,
    selectionIsPhoto: false,
    canUndo: false,
    canRedo: false,
    isEmpty: true,
    dirty: false,
    revision: 0,
    ...over,
  }
  render(
    <ToolsPanel
      editor={editor as unknown as StickerEditor}
      state={state}
      border={border}
      onBorderChange={onBorderChange}
    />,
  )
  return { editor, onBorderChange }
}

describe('ToolsPanel', () => {
  it('shows the brush size and raises it by 1 with ArrowRight on the slider', () => {
    const { editor } = setup()
    expect(screen.getByText('8 px')).toBeTruthy()
    const thumb = screen.getByRole('slider', { name: 'Brush size' })
    thumb.focus()
    fireEvent.keyDown(thumb, { key: 'ArrowRight' })
    expect(editor.setBrush).toHaveBeenCalledWith({ size: 9 })
  })

  it('labels the eraser size at 1.5x', () => {
    setup({ tool: 'erase' })
    expect(screen.getByText('Eraser 12 px')).toBeTruthy()
  })

  it('renders the 12 swatches in order plus a custom picker, and applies a color', () => {
    const { editor } = setup()
    const swatches = screen.getAllByRole('button', { name: /^Color #/ })
    expect(swatches.map((b) => b.getAttribute('aria-label'))).toEqual(SWATCHES.map((c) => `Color ${c}`))
    expect(screen.getByLabelText('Custom color')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Color #4A3540' }).getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(screen.getByRole('button', { name: 'Color #FF8FB8' }))
    expect(editor.applyColor).toHaveBeenCalledWith('#FF8FB8')
  })

  it('toggles the die-cut border off with the switch', () => {
    const { onBorderChange } = setup()
    const sw = screen.getByRole('switch')
    expect(sw.getAttribute('aria-checked')).toBe('true')
    fireEvent.click(sw)
    expect(onBorderChange).toHaveBeenCalledWith({ enabled: false, size: 'medium' })
  })

  it('picks a border thickness', () => {
    const { onBorderChange } = setup()
    fireEvent.click(screen.getByRole('radio', { name: 'Thick' }))
    expect(onBorderChange).toHaveBeenCalledWith({ enabled: true, size: 'thick' })
  })
})
