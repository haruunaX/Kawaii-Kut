import { EraserBrush, type ErasingEvent } from '@erase2d/fabric'
import {
  ActiveSelection,
  Canvas,
  FabricImage,
  type FabricObject,
  IText,
  PencilBrush,
  loadSVGFromString,
  util,
} from 'fabric'
import type { StickerElement } from '../elements/catalog'
import { createHistory, type History } from './history'
import { STICKER_PROPS, type SerializedObject, reviveObjects } from './serialize'

/** Logical artboard size in px. */
export const ARTBOARD = 512
/** Brush size range for the slider, in artboard px. */
export const BRUSH_MIN = 2
export const BRUSH_MAX = 48
/** Photos are added this wide (60% of the artboard). */
export const PHOTO_WIDTH = Math.round(ARTBOARD * 0.6)
const DEFAULT_INK = '#4a3540'
const ACCENT = '#f2669b'
export type Tool = 'select' | 'draw' | 'erase'

export type StickerDoc = { version: 1; objects: SerializedObject[] }

export type EditorState = {
  tool: Tool
  brushColor: string
  brushSize: number
  hasSelection: boolean
  selectionIsText: boolean
  /** The single selected object is an uploaded photo. */
  selectionIsPhoto: boolean
  canUndo: boolean
  canRedo: boolean
  isEmpty: boolean
  dirty: boolean
  /** Bumps on every change to the artwork (used to refresh the preview). */
  revision: number
}

const CONTROL_STYLE = {
  cornerColor: ACCENT,
  cornerStrokeColor: '#ffffff',
  borderColor: ACCENT,
  cornerStyle: 'circle' as const,
  transparentCorners: false,
  cornerSize: 14,
  touchCornerSize: 32,
  padding: 6,
  borderScaleFactor: 2,
}

const EMPTY_DOC: StickerDoc = { version: 1, objects: [] }

export class StickerEditor {
  readonly canvas: Canvas
  private history: History<string>
  private savedSnapshot: string
  private restoring = false
  /** Undo/redo/load run one at a time, in order. */
  private queue: Promise<void> = Promise.resolve()
  private batching = false
  private motion = false
  /** Objects still popping in, with the size they are growing to. */
  private popping = new Map<FabricObject, { scaleX: number; scaleY: number }>()
  private listeners = new Set<() => void>()
  private state: EditorState = {
    tool: 'select',
    brushColor: DEFAULT_INK,
    brushSize: 8,
    hasSelection: false,
    selectionIsText: false,
    selectionIsPhoto: false,
    canUndo: false,
    canRedo: false,
    isEmpty: true,
    dirty: false,
    revision: 0,
  }

  constructor(el: HTMLCanvasElement) {
    this.canvas = new Canvas(el, {
      width: ARTBOARD,
      height: ARTBOARD,
      preserveObjectStacking: true,
      enableRetinaScaling: true,
      selectionColor: 'rgba(242, 102, 155, 0.12)',
      selectionBorderColor: ACCENT,
    })
    const empty = JSON.stringify(EMPTY_DOC)
    this.history = createHistory(empty)
    this.savedSnapshot = empty

    this.canvas.on('object:added', ({ target }) => {
      target.set({ ...CONTROL_STYLE, erasable: true })
      this.snapshot()
    })
    this.canvas.on('object:removed', () => this.snapshot())
    this.canvas.on('object:modified', () => this.snapshot())
    // typing isn't an undo step until editing ends, but it is an unsaved change right away
    this.canvas.on('text:changed', () =>
      this.setState({ dirty: true, revision: this.state.revision + 1 }),
    )
    this.canvas.on('selection:created', () => this.syncSelection())
    this.canvas.on('selection:updated', () => this.syncSelection())
    this.canvas.on('selection:cleared', () => this.syncSelection())
  }

  // ---- state plumbing -------------------------------------------------

  getState = (): EditorState => this.state

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  private setState(patch: Partial<EditorState>) {
    this.state = { ...this.state, ...patch }
    this.listeners.forEach((l) => l())
  }

  private syncSelection() {
    const active = this.canvas.getActiveObject()
    this.setState({
      hasSelection: !!active,
      selectionIsText: active instanceof IText,
      selectionIsPhoto: active instanceof FabricImage,
    })
  }

  private toDoc(): StickerDoc {
    // things still popping in are saved at the size they are growing to
    const growing = [...this.popping].map(([obj, final]) => {
      const now = { scaleX: obj.scaleX, scaleY: obj.scaleY }
      obj.set(final)
      return () => obj.set(now)
    })
    try {
      // canvas.toObject resolves positions of objects inside a multi-selection
      const { objects } = this.canvas.toObject(STICKER_PROPS) as { objects: SerializedObject[] }
      return { version: 1, objects }
    } finally {
      growing.forEach((restore) => restore())
    }
  }

  private enqueue(run: () => Promise<void>): Promise<void> {
    const next = this.queue.then(run, run)
    this.queue = next.catch(() => {})
    return next
  }

  /** Record the current artwork as an undo step. */
  private snapshot() {
    if (this.restoring || this.batching) return
    const json = JSON.stringify(this.toDoc())
    if (json === this.history.current()) return
    this.history.push(json)
    this.afterChange(json)
  }

  private afterChange(json: string) {
    this.setState({
      canUndo: this.history.canUndo(),
      canRedo: this.history.canRedo(),
      isEmpty: this.canvas.getObjects().length === 0,
      dirty: json !== this.savedSnapshot,
      revision: this.state.revision + 1,
    })
  }

  private batch(run: () => void) {
    this.batching = true
    try {
      run()
    } finally {
      this.batching = false
    }
    this.snapshot()
  }

  private async restore(json: string) {
    const doc = JSON.parse(json) as StickerDoc
    this.restoring = true
    try {
      this.popping.clear()
      this.canvas.discardActiveObject()
      this.canvas.remove(...this.canvas.getObjects())
      const objects = await reviveObjects(doc.objects)
      if (objects.length) this.canvas.add(...objects)
      this.canvas.requestRenderAll()
    } finally {
      this.restoring = false
    }
    this.syncSelection()
    this.afterChange(json)
  }

  // ---- tools ----------------------------------------------------------

  setTool(tool: Tool) {
    const c = this.canvas
    if (tool === 'select') {
      c.isDrawingMode = false
    } else {
      c.discardActiveObject()
      c.isDrawingMode = true
      c.freeDrawingBrush = tool === 'draw' ? this.makePencil() : this.makeEraser()
    }
    c.requestRenderAll()
    this.setState({ tool })
  }

  setBrush(patch: { color?: string; size?: number }) {
    const size =
      patch.size === undefined
        ? this.state.brushSize
        : Math.min(BRUSH_MAX, Math.max(BRUSH_MIN, Math.round(patch.size)))
    this.setState({ brushColor: patch.color ?? this.state.brushColor, brushSize: size })
    if (this.state.tool !== 'select') this.setTool(this.state.tool)
  }

  /** Apply a palette color: the brush color, and the fill of selected text. */
  applyColor(color: string) {
    const active = this.canvas.getActiveObject()
    if (active instanceof IText) {
      active.set('fill', color)
      this.canvas.requestRenderAll()
      this.snapshot()
    }
    this.setBrush({ color })
  }

  private makePencil() {
    const brush = new PencilBrush(this.canvas)
    brush.color = this.state.brushColor
    brush.width = this.state.brushSize
    brush.strokeLineCap = 'round'
    brush.strokeLineJoin = 'round'
    return brush
  }

  private makeEraser() {
    const eraser = new EraserBrush(this.canvas)
    eraser.width = this.state.brushSize * 1.5
    eraser.on('end', async (e: ErasingEvent<'end'>) => {
      e.preventDefault()
      await eraser.commit(e.detail)
      this.canvas.requestRenderAll()
      this.snapshot()
    })
    return eraser
  }

  // ---- adding things --------------------------------------------------

  private placeAndSelect(obj: FabricObject) {
    const jitter = () => (Math.random() - 0.5) * 80
    obj.set({
      originX: 'center',
      originY: 'center',
      left: ARTBOARD / 2 + jitter(),
      top: ARTBOARD / 2 + jitter(),
    })
    if (this.state.tool !== 'select') this.setTool('select')
    this.canvas.add(obj)
    this.canvas.setActiveObject(obj)
    this.popIn(obj)
    this.canvas.requestRenderAll()
  }

  /** Turn the little pop-in animation for new things on or off (off for reduced motion). */
  setMotion(enabled: boolean) {
    this.motion = enabled
  }

  /** Grow a just-added object from small to its size with a bounce. History already has its final size. */
  private popIn(obj: FabricObject) {
    if (!this.motion) return
    const { scaleX = 1, scaleY = 1 } = obj
    this.popping.set(obj, { scaleX, scaleY })
    obj.set({ scaleX: scaleX * 0.2, scaleY: scaleY * 0.2 })
    obj.animate(
      { scaleX, scaleY },
      {
        duration: 350,
        easing: util.ease.easeOutBack,
        onChange: () => this.canvas.requestRenderAll(),
        onComplete: () => {
          this.popping.delete(obj)
          obj.setCoords()
          this.canvas.requestRenderAll()
        },
      },
    )
  }

  async addElement(el: StickerElement) {
    const { objects, options } = await loadSVGFromString(el.svg)
    const parts = objects.filter((o): o is NonNullable<typeof o> => !!o)
    const group = util.groupSVGElements(parts, options)
    group.scaleToWidth(160)
    this.placeAndSelect(group)
  }

  addText(text = 'cute!') {
    const t = new IText(text, {
      fontFamily: 'Fredoka',
      fontWeight: 600,
      fontSize: 56,
      fill: this.state.brushColor === DEFAULT_INK ? ACCENT : this.state.brushColor,
    })
    this.placeAndSelect(t)
    t.enterEditing()
    t.selectAll()
  }

  /** Add an uploaded picture (a data URL), PHOTO_WIDTH wide, selected and erasable. */
  async addImage(src: string): Promise<FabricImage> {
    const img = await FabricImage.fromURL(src)
    img.scaleToWidth(PHOTO_WIDTH)
    this.placeAndSelect(img)
    return img
  }

  /** The selected photo, if exactly one photo is selected. */
  selectedPhoto(): FabricImage | null {
    const active = this.canvas.getActiveObject()
    return active instanceof FabricImage ? active : null
  }

  /**
   * Swap a photo's pixels (e.g. for its background-removed cutout) in place: position, size,
   * rotation, flip and any erasing stay. One undo step. Returns false (and does nothing) if the
   * photo is no longer on the canvas, e.g. it was deleted or undone meanwhile.
   * The eraser clip lines up because the cutout has the original's pixel size.
   */
  async replaceImageSource(img: FabricImage, src: string): Promise<boolean> {
    if (!this.canvas.getObjects().includes(img)) return false
    const { scaleX = 1, scaleY = 1, width, height } = img
    await img.setSrc(src)
    if (!this.canvas.getObjects().includes(img)) return false
    // a cutout the same size keeps the same look; otherwise keep the on-canvas size
    img.set({ scaleX: (scaleX * width) / img.width, scaleY: (scaleY * height) / img.height })
    img.setCoords()
    this.canvas.requestRenderAll()
    this.snapshot()
    return true
  }

  // ---- selection actions ----------------------------------------------

  private activeObjects(): FabricObject[] {
    return this.canvas.getActiveObjects()
  }

  deleteSelected() {
    const objs = this.activeObjects()
    if (!objs.length) return
    this.batch(() => {
      this.canvas.discardActiveObject()
      this.canvas.remove(...objs)
    })
    this.canvas.requestRenderAll()
  }

  async duplicateSelected() {
    const objs = this.activeObjects()
    if (!objs.length) return
    // leave the multi-selection first so the originals (and clones) use canvas coordinates
    this.canvas.discardActiveObject()
    const clones = await Promise.all(objs.map((o) => o.clone(STICKER_PROPS)))
    this.batch(() => {
      for (const c of clones) {
        c.set({ left: (c.left ?? 0) + 24, top: (c.top ?? 0) + 24 })
        this.canvas.add(c)
      }
    })
    const next = clones.length === 1 ? clones[0] : new ActiveSelection(clones, { canvas: this.canvas })
    this.canvas.setActiveObject(next)
    this.canvas.requestRenderAll()
  }

  flipSelected() {
    const active = this.canvas.getActiveObject()
    if (!active) return
    active.set('flipX', !active.flipX)
    this.canvas.requestRenderAll()
    this.snapshot()
  }

  bringForward() {
    const objs = this.activeObjects()
    if (!objs.length) return
    for (const o of [...objs].reverse()) this.canvas.bringObjectForward(o)
    this.snapshot()
  }

  sendBackward() {
    const objs = this.activeObjects()
    if (!objs.length) return
    for (const o of objs) this.canvas.sendObjectBackwards(o)
    this.snapshot()
  }

  clear() {
    if (this.canvas.getObjects().length === 0) return
    this.batch(() => {
      this.canvas.discardActiveObject()
      this.canvas.remove(...this.canvas.getObjects())
    })
    this.canvas.requestRenderAll()
  }

  // ---- history --------------------------------------------------------

  undo(): Promise<void> {
    return this.enqueue(async () => {
      const prev = this.history.undo()
      if (prev !== null) await this.restore(prev)
    })
  }

  redo(): Promise<void> {
    return this.enqueue(async () => {
      const next = this.history.redo()
      if (next !== null) await this.restore(next)
    })
  }

  // ---- documents ------------------------------------------------------

  getDoc(): StickerDoc {
    return this.toDoc()
  }

  /** Replace the artwork with a saved sticker (or a blank one) and start fresh history. */
  loadDoc(doc: StickerDoc = EMPTY_DOC): Promise<void> {
    return this.enqueue(async () => {
      const json = JSON.stringify(doc)
      this.history.reset(json)
      this.savedSnapshot = json
      await this.restore(json)
    })
  }

  markSaved() {
    this.savedSnapshot = this.history.current()
    this.setState({ dirty: false })
  }

  /**
   * Render the artwork (no selection handles, transparent background) at `scale`.
   * `commitText` finishes any text being typed first (for save/download; the preview leaves it alone).
   */
  renderArtboard(scale: number, opts: { commitText?: boolean } = {}): HTMLCanvasElement {
    const active = this.canvas.getActiveObject()
    if (opts.commitText && active instanceof IText && active.isEditing) active.exitEditing()
    return this.canvas.toCanvasElement(scale)
  }

  /** Is a text object being typed into right now? (keyboard shortcuts should stand back) */
  isEditingText(): boolean {
    const active = this.canvas.getActiveObject()
    return active instanceof IText && active.isEditing
  }

  resize(cssSize: number) {
    this.canvas.setDimensions({ width: cssSize, height: cssSize }, { cssOnly: true })
    this.canvas.calcOffset()
  }

  dispose() {
    this.listeners.clear()
    void this.canvas.dispose()
  }
}
