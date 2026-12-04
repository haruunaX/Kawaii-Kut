import * as ToggleGroup from '@radix-ui/react-toggle-group'
import type { ReactNode } from 'react'
import { BorderIcon } from '../../components/icons'
import { Slider } from '../../components/ui/Slider'
import type { BorderSize } from './dieCut'
import type { BorderSettings } from './exportSticker'
import { BRUSH_MAX, BRUSH_MIN, type EditorState, type StickerEditor } from './StickerEditor'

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

const BORDER_OPTIONS: { id: BorderSize; label: string }[] = [
  { id: 'thin', label: 'Thin' },
  { id: 'medium', label: 'Medium' },
  { id: 'thick', label: 'Thick' },
]

/** The preview dot never grows past this box, so the panel stays compact. */
const DOT_MAX = 48
const ERASER_SCALE = 1.5

function SectionTitle({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <h3 className="flex items-center gap-1.5 font-display text-sm text-ink">{children}</h3>
      {aside}
    </div>
  )
}

function BrushDot({ size, color, erase }: { size: number; color: string; erase: boolean }) {
  const d = Math.max(2, Math.min(DOT_MAX, size))
  const isWhite = color.toLowerCase() === '#ffffff'
  return (
    <div
      aria-hidden
      className="flex size-14 shrink-0 items-center justify-center rounded-2xl border-2 border-ink bg-cream"
    >
      <span
        className="block rounded-full transition-[width,height] duration-150 ease-out"
        style={
          erase
            ? { width: d, height: d, border: '2px dashed var(--color-ink)', backgroundColor: '#ffffff' }
            : {
                width: d,
                height: d,
                backgroundColor: color,
                boxShadow: isWhite ? 'inset 0 0 0 2px var(--color-ink)' : undefined,
              }
        }
      />
    </div>
  )
}

function CuteSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  label: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 shrink-0 rounded-full border-2 border-ink shadow-chunky-sm transition-colors active:translate-y-px active:shadow-none ${
        checked ? 'bg-pink' : 'bg-peel'
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 block size-5 rounded-full border-2 border-ink bg-white transition-transform duration-200 ease-out ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  )
}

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
  const current = state.brushColor.toLowerCase()
  const erase = state.tool === 'erase'
  const shownSize = erase ? Math.round(state.brushSize * ERASER_SCALE) : state.brushSize
  const isCustom = !SWATCHES.some((c) => c.toLowerCase() === current)

  return (
    <div className="flex flex-col gap-4 rounded-[28px] border-2 border-ink bg-white p-4 shadow-chunky">
      <section aria-label="Brush" className="flex flex-col gap-2">
        <SectionTitle
          aside={
            <span className="rounded-full bg-peel px-2 py-0.5 text-xs font-semibold text-ink tabular-nums">
              {erase ? `Eraser ${shownSize} px` : `${shownSize} px`}
            </span>
          }
        >
          Brush
        </SectionTitle>
        <div className="flex items-center gap-3">
          <BrushDot size={shownSize} color={state.brushColor} erase={erase} />
          <Slider
            aria-label="Brush size"
            min={BRUSH_MIN}
            max={BRUSH_MAX}
            step={1}
            value={state.brushSize}
            onValueChange={(size) => editor.setBrush({ size })}
          />
        </div>
      </section>

      <section aria-label="Colors" className="flex flex-col gap-2">
        <SectionTitle>Colors</SectionTitle>
        <div className="grid grid-cols-7 place-items-center gap-y-2">
          {SWATCHES.map((c, i) => {
            const active = c.toLowerCase() === current
            return (
              <button
                key={c}
                type="button"
                aria-label={`Color ${c}`}
                aria-pressed={active}
                onClick={() => editor.applyColor(c)}
                style={{ backgroundColor: c, gridColumn: (i % 6) + 1, gridRow: Math.floor(i / 6) + 1 }}
                className={`relative flex size-8 items-center justify-center rounded-full border-2 border-ink transition-transform duration-150 hover:-translate-y-0.5 hover:scale-110 active:scale-95 ${
                  active ? 'ring-3 ring-pink-deep ring-offset-2' : ''
                }`}
              >
                {active && <span aria-hidden className="block size-2.5 rounded-full border-2 border-ink bg-white" />}
              </button>
            )
          })}
          <label
            title="Pick any color"
            style={{ gridColumn: 7, gridRow: '1 / span 2' }}
            className={`relative flex size-8 cursor-pointer items-center justify-center rounded-full border-2 border-ink bg-[conic-gradient(#ff8fb8,#ffe38a,#a8e6cf,#9ed8f5,#c8b6ff,#ff8fb8)] transition-transform duration-150 hover:-translate-y-0.5 hover:scale-110 ${
              isCustom ? 'ring-3 ring-pink-deep ring-offset-2' : ''
            }`}
          >
            <span
              aria-hidden
              className="block size-3 rounded-full border-2 border-ink"
              style={{ backgroundColor: isCustom ? state.brushColor : '#ffffff' }}
            />
            <input
              type="color"
              aria-label="Custom color"
              value={/^#[0-9a-f]{6}$/.test(current) ? current : '#4a3540'}
              onChange={(e) => editor.applyColor(e.target.value)}
              className="absolute inset-0 size-full cursor-pointer rounded-full opacity-0"
            />
          </label>
        </div>
      </section>

      <section aria-label="Die-cut border" className="flex flex-col gap-2">
        <SectionTitle
          aside={
            <CuteSwitch
              label="Die-cut border"
              checked={border.enabled}
              onChange={(enabled) => onBorderChange({ ...border, enabled })}
            />
          }
        >
          <BorderIcon size={20} />
          Die-cut border
        </SectionTitle>
        <ToggleGroup.Root
          type="single"
          aria-label="Border thickness"
          value={border.size}
          disabled={!border.enabled}
          onValueChange={(v) => {
            if (v) onBorderChange({ ...border, size: v as BorderSize })
          }}
          className="grid grid-cols-3 gap-1 rounded-full border-2 border-ink bg-peel p-1"
        >
          {BORDER_OPTIONS.map((o) => (
            <ToggleGroup.Item
              key={o.id}
              value={o.id}
              className="min-h-8 rounded-full text-sm font-semibold text-ink transition-colors hover:bg-white/70 disabled:cursor-not-allowed disabled:opacity-45 data-[state=on]:border-2 data-[state=on]:border-ink data-[state=on]:bg-pink data-[state=on]:shadow-chunky-sm"
            >
              {o.label}
            </ToggleGroup.Item>
          ))}
        </ToggleGroup.Root>
      </section>
    </div>
  )
}
