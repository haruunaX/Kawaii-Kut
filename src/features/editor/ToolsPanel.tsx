import type { ReactNode } from 'react'
import { BORDER_SIZES, type BorderSize } from './dieCut'
import type { BorderSettings } from './exportSticker'
import {
  BackwardIcon,
  DrawIcon,
  DuplicateIcon,
  EraseIcon,
  FlipIcon,
  ForwardIcon,
  SelectIcon,
  TextIcon,
  TrashIcon,
} from './icons'
import { BRUSH_SIZES, type BrushSize, type EditorState, type StickerEditor, type Tool } from './StickerEditor'

const SWATCHES = ['#3b2f4a', '#ff7eb6', '#ffb7d5', '#b8f2e6', '#d9c8ff', '#ffffff', '#ffd56b', '#7ec8ff']

const TOOLS: { id: Tool; label: string; icon: ReactNode }[] = [
  { id: 'select', label: 'Select', icon: <SelectIcon /> },
  { id: 'draw', label: 'Draw', icon: <DrawIcon /> },
  { id: 'erase', label: 'Erase', icon: <EraseIcon /> },
]

const BORDER_LABELS: Record<BorderSize, string> = { thin: 'Thin', medium: 'Medium', thick: 'Thick' }

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="flex flex-col gap-2">
      <h3 className="text-xs font-semibold tracking-wide text-ink-soft uppercase">{title}</h3>
      {children}
    </section>
  )
}

const pill = (active: boolean) =>
  `flex min-h-10 items-center justify-center gap-1.5 rounded-full px-3 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
    active ? 'bg-pink-deep text-white shadow' : 'bg-cream text-ink hover:bg-pink/30'
  }`

export function ToolsPanel({
  editor,
  state,
  border,
  onBorderChange,
}: {
  editor: StickerEditor
  state: EditorState
  border: BorderSettings
  onBorderChange: (b: BorderSettings) => void
}) {
  const brushColor = state.brushColor.toLowerCase()
  const disabled = !state.hasSelection

  const actions: { label: string; icon: ReactNode; run: () => void; danger?: boolean }[] = [
    { label: 'Duplicate', icon: <DuplicateIcon />, run: () => void editor.duplicateSelected() },
    { label: 'Flip', icon: <FlipIcon />, run: () => editor.flipSelected() },
    { label: 'Forward', icon: <ForwardIcon />, run: () => editor.bringForward() },
    { label: 'Backward', icon: <BackwardIcon />, run: () => editor.sendBackward() },
    { label: 'Delete', icon: <TrashIcon />, run: () => editor.deleteSelected(), danger: true },
  ]

  return (
    <div className="flex flex-col gap-4 rounded-3xl bg-white/80 p-3 shadow-sm">
      <Section title="Tools">
        <div className="grid grid-cols-2 gap-2">
          {TOOLS.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={state.tool === t.id}
              onClick={() => editor.setTool(t.id)}
              className={pill(state.tool === t.id)}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
          <button type="button" onClick={() => editor.addText()} className={pill(false)}>
            <TextIcon />
            Add text
          </button>
        </div>
      </Section>

      <Section title="Color">
        <div className="flex flex-wrap items-center gap-2">
          {SWATCHES.map((c) => {
            const active = brushColor === c
            return (
              <button
                key={c}
                type="button"
                aria-label={`Color ${c}`}
                aria-pressed={active}
                onClick={() => editor.applyColor(c)}
                style={{ backgroundColor: c }}
                className={`size-10 rounded-full border-2 border-peel transition-transform hover:scale-110 ${
                  active ? 'ring-3 ring-pink-deep ring-offset-2' : ''
                }`}
              />
            )
          })}
          <label
            className="relative flex size-10 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-ink-soft/50 bg-[conic-gradient(#ff7eb6,#ffd56b,#b8f2e6,#7ec8ff,#d9c8ff,#ff7eb6)]"
            title="Pick any color"
          >
            <span className="sr-only">Custom color</span>
            <input
              type="color"
              value={/^#[0-9a-f]{6}$/.test(brushColor) ? brushColor : '#3b2f4a'}
              onChange={(e) => editor.applyColor(e.target.value)}
              className="absolute inset-0 size-full cursor-pointer opacity-0"
            />
          </label>
        </div>
      </Section>

      <Section title="Brush size">
        <div className="grid grid-cols-4 gap-2">
          {(Object.keys(BRUSH_SIZES) as BrushSize[]).map((size) => {
            const active = state.brushSize === size
            const px = BRUSH_SIZES[size]
            return (
              <button
                key={size}
                type="button"
                aria-label={`Brush size ${size}`}
                aria-pressed={active}
                onClick={() => editor.setBrush({ size })}
                className={`${pill(active)} flex-col gap-0.5 rounded-2xl py-1`}
              >
                <span
                  aria-hidden="true"
                  className="rounded-full"
                  style={{ width: px, height: px, backgroundColor: active ? '#ffffff' : state.brushColor }}
                />
                <span className="text-xs">{size}</span>
              </button>
            )
          })}
        </div>
      </Section>

      <Section title="Selection">
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-3">
          {actions.map((a) => (
            <button
              key={a.label}
              type="button"
              disabled={disabled}
              onClick={a.run}
              title={disabled ? 'Select something first' : a.label}
              className={`flex min-h-10 flex-col items-center justify-center gap-0.5 rounded-2xl px-2 py-1 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                a.danger ? 'bg-pink/30 text-ink hover:bg-pink' : 'bg-cream text-ink hover:bg-mint'
              }`}
            >
              {a.icon}
              {a.label}
            </button>
          ))}
        </div>
      </Section>

      <Section title="Die-cut border">
        <button
          type="button"
          role="switch"
          aria-checked={border.enabled}
          onClick={() => onBorderChange({ ...border, enabled: !border.enabled })}
          className="flex min-h-10 items-center justify-between gap-3 rounded-full bg-cream px-3 text-sm font-semibold"
        >
          White border
          <span
            aria-hidden="true"
            className={`flex h-6 w-11 items-center rounded-full p-0.5 transition-colors ${
              border.enabled ? 'bg-mint' : 'bg-peel'
            }`}
          >
            <span
              className={`size-5 rounded-full bg-white shadow transition-transform ${
                border.enabled ? 'translate-x-5' : ''
              }`}
            />
          </span>
        </button>
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Border thickness">
          {(Object.keys(BORDER_SIZES) as BorderSize[]).map((size) => (
            <button
              key={size}
              type="button"
              disabled={!border.enabled}
              aria-pressed={border.enabled && border.size === size}
              onClick={() => onBorderChange({ ...border, size })}
              className={pill(border.enabled && border.size === size)}
            >
              {BORDER_LABELS[size]}
            </button>
          ))}
        </div>
      </Section>
    </div>
  )
}
