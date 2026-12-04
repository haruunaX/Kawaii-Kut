import 'vitest-canvas-mock'
import { ActiveSelection, IText, Rect } from 'fabric'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { BRUSH_MAX, BRUSH_MIN, StickerEditor } from './StickerEditor'

// jsdom never loads images: fire onload right after src is set, with a fixed size
const PNG_A = 'data:image/png;base64,AAAA'
const PNG_B = 'data:image/png;base64,BBBB'
beforeAll(() => {
  Object.defineProperty(HTMLImageElement.prototype, 'src', {
    configurable: true,
    get() {
      return this.getAttribute('src') ?? ''
    },
    set(v: string) {
      this.setAttribute('src', v)
      Object.defineProperty(this, 'naturalWidth', { configurable: true, value: 400 })
      Object.defineProperty(this, 'naturalHeight', { configurable: true, value: 200 })
      this.width = 400
      this.height = 200
      queueMicrotask(() => this.onload?.(new Event('load')))
    },
  })
})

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

  it('clamps the brush size to the slider range', () => {
    const ed = makeEditor()
    expect(ed.getState().brushSize).toBe(8)
    ed.setBrush({ size: 100 })
    expect(ed.getState().brushSize).toBe(BRUSH_MAX)
    ed.setBrush({ size: 0 })
    expect(ed.getState().brushSize).toBe(BRUSH_MIN)
    ed.setBrush({ size: 12.6 })
    expect(ed.getState().brushSize).toBe(13)
  })

  it('adds a photo at 60% of the artboard, selected and undoable', async () => {
    const ed = makeEditor()
    const img = await ed.addImage(PNG_A)
    expect(ed.canvas.getObjects()).toEqual([img])
    expect(img.getScaledWidth()).toBeCloseTo(307, 0)
    expect(ed.canvas.getActiveObject()).toBe(img)
    expect(ed.selectedPhoto()).toBe(img)
    expect(ed.getState().selectionIsPhoto).toBe(true)
    expect(ed.getState().canUndo).toBe(true)
    expect((img as unknown as { erasable: boolean }).erasable).toBe(true)
  })

  it('swaps a photo in place as one undo step, keeping erasing, and undo brings the original back', async () => {
    const ed = makeEditor()
    const img = await ed.addImage(PNG_A)
    img.set({ left: 120, top: 140, angle: 30 })
    const clip = new Rect({ width: 10, height: 10 })
    img.clipPath = clip
    ed.canvas.fire('object:modified', { target: img })
    const before = ed.getDoc()

    expect(await ed.replaceImageSource(img, PNG_B)).toBe(true)
    expect(img.getSrc()).toBe(PNG_B)
    expect([img.left, img.top, img.angle]).toEqual([120, 140, 30])
    expect(img.clipPath).toBe(clip)
    expect(ed.getDoc()).not.toEqual(before)

    await ed.undo()
    const restored = ed.canvas.getObjects()[0] as typeof img
    expect(restored.getSrc()).toBe(PNG_A)
    expect(ed.getDoc()).toEqual(before)
  })

  it('does nothing when the photo was removed before its new pixels arrive', async () => {
    const ed = makeEditor()
    const img = await ed.addImage(PNG_A)
    ed.deleteSelected()
    expect(await ed.replaceImageSource(img, PNG_B)).toBe(false)
    expect(ed.canvas.getObjects()).toEqual([])
  })

  it('selectedPhoto is null for non-photo selections', () => {
    const ed = makeEditor()
    const r = rect(10, 10)
    ed.canvas.add(r)
    ed.canvas.setActiveObject(r)
    expect(ed.selectedPhoto()).toBeNull()
    expect(ed.getState().selectionIsPhoto).toBe(false)
  })

  it('records final sizes in history even while new things are still popping in', () => {
    const ed = makeEditor()
    ed.setMotion(true)
    ed.addText('a')
    ed.addText('b')
    const doc = ed.getDoc()
    expect(doc.objects.map((o) => o.scaleX)).toEqual([1, 1])
  })
})
