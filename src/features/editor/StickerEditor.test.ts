import 'vitest-canvas-mock'
import { ActiveSelection, IText, Rect } from 'fabric'
import { afterEach, describe, expect, it } from 'vitest'
import { StickerEditor } from './StickerEditor'

let editor: StickerEditor | undefined

function makeEditor() {
  const el = document.createElement('canvas')
  document.body.appendChild(el)
  editor = new StickerEditor(el)
  return editor
}

afterEach(() => {
  editor?.dispose()
  editor = undefined
  document.body.replaceChildren()
})

const rect = (left: number, top: number) => new Rect({ left, top, width: 40, height: 40, fill: '#ffb7d5' })

describe('StickerEditor', () => {
  it('saves absolute positions while several objects are selected', () => {
    const ed = makeEditor()
    const a = rect(100, 100)
    const b = rect(300, 300)
    ed.canvas.add(a, b)
    ed.canvas.setActiveObject(new ActiveSelection([a, b], { canvas: ed.canvas }))
    const lefts = ed.getDoc().objects.map((o) => Math.round(o.left as number))
    expect(lefts).toEqual([100, 300])
  })

  it('duplicates a multi-selection next to the originals', async () => {
    const ed = makeEditor()
    const a = rect(100, 100)
    const b = rect(300, 300)
    ed.canvas.add(a, b)
    ed.canvas.setActiveObject(new ActiveSelection([a, b], { canvas: ed.canvas }))
    await ed.duplicateSelected()
    ed.canvas.discardActiveObject()
    const lefts = ed.getDoc().objects.map((o) => Math.round(o.left as number)).sort((x, y) => x - y)
    expect(lefts).toEqual([100, 124, 300, 324])
  })

  it('keeps text in editing mode while the preview renders', () => {
    const ed = makeEditor()
    ed.addText()
    const text = ed.canvas.getActiveObject() as IText
    expect(text.isEditing).toBe(true)
    ed.renderArtboard(0.5)
    expect(text.isEditing).toBe(true)
  })

  it('commits text editing when exporting for save or download', () => {
    const ed = makeEditor()
    ed.addText()
    const text = ed.canvas.getActiveObject() as IText
    ed.renderArtboard(1, { commitText: true })
    expect(text.isEditing).toBe(false)
  })

  it('marks the sticker dirty as soon as text is typed', () => {
    const ed = makeEditor()
    ed.addText()
    ed.markSaved()
    expect(ed.getState().dirty).toBe(false)
    const text = ed.canvas.getActiveObject() as IText
    text.set('text', 'hello')
    ed.canvas.fire('text:changed', { target: text })
    expect(ed.getState().dirty).toBe(true)
  })

  it('runs rapid undos one after another without duplicating objects', async () => {
    const ed = makeEditor()
    ed.canvas.add(rect(10, 10))
    ed.canvas.add(rect(60, 60))
    ed.canvas.add(rect(120, 120))
    await Promise.all([ed.undo(), ed.undo()])
    expect(ed.canvas.getObjects()).toHaveLength(1)
    expect(ed.getState().canRedo).toBe(true)
  })
})
