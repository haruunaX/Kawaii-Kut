import type { JSX, ReactNode } from 'react'
import type { ElementCategory } from '../../features/elements/catalog'

/**
 * Kawaii Kut icon set: hand-built 24px icons in the house sticker style
 * (2px cocoa outlines, round joins, one pastel fill accent, plump shapes).
 */

export type IconProps = { size?: number; className?: string; title?: string }
export type IconComponent = (props: IconProps) => JSX.Element

const INK = '#4A3540'
const WHITE = '#FFFFFF'
const PINK = '#FF8FB8'
const PINK_DEEP = '#F2669B'
const LAVENDER = '#C8B6FF'
const MINT = '#A8E6CF'
const SKY = '#9ED8F5'
const BUTTER = '#FFE38A'
const PEACH = '#FFC4A3'

const n = (v: number) => Math.round(v * 100) / 100

/** Plump heart, tip at the bottom; `r` is half its width. */
function heartPath(cx: number, cy: number, r: number): string {
  const p = (x: number, y: number) => `${n(cx + x * r)} ${n(cy + y * r)}`
  return (
    `M${p(0, 0.95)}C${p(-0.62, 0.55)} ${p(-1, 0.15)} ${p(-1, -0.3)}` +
    `C${p(-1, -0.7)} ${p(-0.72, -0.92)} ${p(-0.42, -0.92)}` +
    `C${p(-0.2, -0.92)} ${p(-0.05, -0.8)} ${p(0, -0.62)}` +
    `C${p(0.05, -0.8)} ${p(0.2, -0.92)} ${p(0.42, -0.92)}` +
    `C${p(0.72, -0.92)} ${p(1, -0.7)} ${p(1, -0.3)}` +
    `C${p(1, 0.15)} ${p(0.62, 0.55)} ${p(0, 0.95)}Z`
  )
}

/** Five-point star with soft (round-joined) points. */
function starPath(cx: number, cy: number, outer: number, inner = outer * 0.52): string {
  const pts: string[] = []
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    pts.push(`${n(cx + r * Math.cos(a))} ${n(cy + r * Math.sin(a))}`)
  }
  return `M${pts.join('L')}Z`
}

/** Four-point twinkle with plump, slightly concave sides. */
function sparklePath(cx: number, cy: number, r: number): string {
  const k = r * 0.2
  return (
    `M${n(cx)} ${n(cy - r)}Q${n(cx + k)} ${n(cy - k)} ${n(cx + r)} ${n(cy)}` +
    `Q${n(cx + k)} ${n(cy + k)} ${n(cx)} ${n(cy + r)}` +
    `Q${n(cx - k)} ${n(cy + k)} ${n(cx - r)} ${n(cy)}` +
    `Q${n(cx - k)} ${n(cy - k)} ${n(cx)} ${n(cy - r)}Z`
  )
}

function Svg({ size = 24, className, title, children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={INK}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...(title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true })}
    >
      {title ? <title>{title}</title> : null}
      {children}
    </svg>
  )
}

/** A chunky outlined "tube" stroke: cocoa outer, pastel core. */
function TubeOuter({ d }: { d: string }) {
  return <path d={d} strokeWidth={5.6} />
}
function TubeInner({ d, color }: { d: string; color: string }) {
  return <path d={d} stroke={color} strokeWidth={1.8} />
}

/** Tiny kawaii face: dot eyes with shine, blush, little smile. */
function Face({ cx, cy, s = 1, eyes = 'dot' }: { cx: number; cy: number; s?: number; eyes?: 'dot' | 'happy' }) {
  const lx = cx - 2.6 * s
  const rx = cx + 2.6 * s
  const ey = cy - 0.6 * s
  return (
    <g>
      {eyes === 'dot' ? (
        <>
          <circle cx={lx} cy={ey} r={1.05 * s} fill={INK} stroke="none" />
          <circle cx={rx} cy={ey} r={1.05 * s} fill={INK} stroke="none" />
        </>
      ) : (
        <>
          <path d={`M${n(lx - 1.3 * s)} ${n(ey + 0.5 * s)}q${n(1.3 * s)} ${n(-1.7 * s)} ${n(2.6 * s)} 0`} strokeWidth={1.5} />
          <path d={`M${n(rx - 1.3 * s)} ${n(ey + 0.5 * s)}q${n(1.3 * s)} ${n(-1.7 * s)} ${n(2.6 * s)} 0`} strokeWidth={1.5} />
        </>
      )}
      <ellipse cx={n(lx - 1.3 * s)} cy={n(cy + 1.6 * s)} rx={n(1.3 * s)} ry={n(0.8 * s)} fill={PINK_DEEP} opacity={0.55} stroke="none" />
      <ellipse cx={n(rx + 1.3 * s)} cy={n(cy + 1.6 * s)} rx={n(1.3 * s)} ry={n(0.8 * s)} fill={PINK_DEEP} opacity={0.55} stroke="none" />
      <path d={`M${n(cx - 1 * s)} ${n(cy + 1.2 * s)}q${n(1 * s)} ${n(1.1 * s)} ${n(2 * s)} 0`} strokeWidth={1.5} />
    </g>
  )
}

/* ------------------------------------------------------------------ tools */

export function SelectIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path
        d="M6.6 3.9C6 3.6 5.4 4 5.5 4.7l2.4 14c.1.8 1.1 1 1.5.3l2.7-4.3 5-.6c.8-.1 1-1.1.3-1.5z"
        fill={PINK}
      />
      <path d="M8 7.6l.9 5" stroke={WHITE} strokeWidth={1.5} />
      <path d={sparklePath(18.6, 5.4, 2.7)} fill={WHITE} strokeWidth={1.5} />
    </Svg>
  )
}

export function DrawIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <g transform="rotate(-45 12 12)">
        <path d="M7.6 8.2h9.2v7.6H7.6z" fill={WHITE} />
        <path d="M16.8 8.2h1.4a3.8 3.8 0 0 1 0 7.6h-1.4z" fill={PINK} />
        <path d="M7.6 8.2L2 12l5.6 3.8z" fill={WHITE} />
        <path d="M3.9 10.7L2 12l1.9 1.3z" fill={INK} strokeWidth={1.5} />
        <path d="M9.8 10.9h4.6" strokeWidth={1.5} />
      </g>
    </Svg>
  )
}

export function EraseIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <g transform="rotate(-35 12 10)">
        <rect x="4.5" y="6" width="15" height="8" rx="2.6" fill={WHITE} />
        <path d="M10.5 6H7.1a2.6 2.6 0 0 0-2.6 2.6v2.8A2.6 2.6 0 0 0 7.1 14h3.4z" fill={SKY} />
      </g>
      <path d="M12 20.5h8" />
    </Svg>
  )
}

export function TextIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path
        d="M6.3 3.8h11.4a2.3 2.3 0 0 1 2.3 2.3v.8a2.3 2.3 0 0 1-2.3 2.3h-3.2v8.7a2.3 2.3 0 0 1-2.3 2.3h-.4a2.3 2.3 0 0 1-2.3-2.3V9.2H6.3A2.3 2.3 0 0 1 4 6.9v-.8a2.3 2.3 0 0 1 2.3-2.3z"
        fill={LAVENDER}
      />
      <path d="M6.8 6.4h3.4" stroke={WHITE} strokeWidth={1.5} />
    </Svg>
  )
}

export function PhotoIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="3" y="4.5" width="18" height="15" rx="4" fill={WHITE} />
      <path
        d="M3 15.4l4.6-4.1a1.1 1.1 0 0 1 1.5 0l3.6 3.3 2.2-1.9a1.1 1.1 0 0 1 1.4 0L21 17.2a4 4 0 0 1-4 2.3H7a4 4 0 0 1-4-4z"
        fill={MINT}
      />
      <rect x="3" y="4.5" width="18" height="15" rx="4" />
      <circle cx="16" cy="9" r="1.7" strokeWidth={1.5} />
    </Svg>
  )
}

const UNDO_TUBE = 'M8.8 9h5.4a4.6 4.6 0 0 1 0 9.2H10'
const UNDO_HEAD = 'M3.8 9l5.7-4.4v8.8z'

export function UndoIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <TubeOuter d={UNDO_TUBE} />
      <path d={UNDO_HEAD} fill={PEACH} />
      <TubeInner d={UNDO_TUBE} color={PEACH} />
    </Svg>
  )
}

export function RedoIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <g transform="matrix(-1 0 0 1 24 0)">
        <TubeOuter d={UNDO_TUBE} />
        <path d={UNDO_HEAD} fill={PEACH} />
        <TubeInner d={UNDO_TUBE} color={PEACH} />
      </g>
    </Svg>
  )
}

export function ClearIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <g transform="rotate(35 13 12)">
        <path d="M13 2.5v8" />
        <rect x="10" y="10.5" width="6" height="2.6" rx="1.2" fill={WHITE} />
        <path d="M10.3 13.1h5.4l2.4 6.3a1 1 0 0 1-.9 1.4H8.8a1 1 0 0 1-.9-1.4z" fill={BUTTER} />
        <path d="M11.4 16.2l-.4 2.8M14.6 16.2l.4 2.8" strokeWidth={1.5} />
      </g>
      <path d={sparklePath(5.6, 6, 2.6)} fill={WHITE} strokeWidth={1.5} />
    </Svg>
  )
}

export function DownloadIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 14.5v2.3a3.2 3.2 0 0 0 3.2 3.2h9.6a3.2 3.2 0 0 0 3.2-3.2v-2.3" />
      <TubeOuter d="M12 3.6v6" />
      <path d={heartPath(12, 11.6, 5)} fill={PINK_DEEP} />
      <TubeInner d="M12 3.6v6" color={PINK_DEEP} />
      <path d="M9.4 10.3a1.6 1.6 0 0 1 1.1-.7" stroke={WHITE} strokeWidth={1.5} />
    </Svg>
  )
}

export function DuplicateIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="3.5" y="3.5" width="12" height="12" rx="3.5" fill={WHITE} />
      <rect x="8.5" y="8.5" width="12" height="12" rx="3.5" fill={MINT} />
      <path d="M14.5 12v5M12 14.5h5" />
    </Svg>
  )
}

export function FlipIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M9.6 6.2L3.4 17a1 1 0 0 0 .9 1.5h5.3a.9.9 0 0 0 .9-.9V6.5c0-.5-.6-.7-.9-.3z" fill={SKY} />
      <path d="M14.4 6.2L20.6 17a1 1 0 0 1-.9 1.5h-5.3a.9.9 0 0 1-.9-.9V6.5c0-.5.6-.7.9-.3z" fill={WHITE} />
      <path d="M12 3v1.2M12 7.2v1.6M12 11.8v1.6M12 16.4v1.6M12 21v.01" strokeWidth={1.5} />
    </Svg>
  )
}

export function ForwardIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="3.5" y="9.5" width="11" height="11" rx="3" fill={WHITE} />
      <rect x="9.5" y="3.5" width="11" height="11" rx="3" fill={LAVENDER} />
      <path d="M12.6 10.2L15 7.8l2.4 2.4" />
    </Svg>
  )
}

export function BackwardIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="9.5" y="3.5" width="11" height="11" rx="3" fill={LAVENDER} />
      <rect x="3.5" y="9.5" width="11" height="11" rx="3" fill={WHITE} />
      <path d="M6.6 13.8L9 16.2l2.4-2.4" />
    </Svg>
  )
}

export function DeleteIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M9.6 5.6V5a1.6 1.6 0 0 1 1.6-1.6h1.6A1.6 1.6 0 0 1 14.4 5v.6" />
      <path d="M5.8 9.2l.9 9.3a2 2 0 0 0 2 1.8h6.6a2 2 0 0 0 2-1.8l.9-9.3z" fill={PINK} />
      <rect x="3.8" y="5.6" width="16.4" height="3.6" rx="1.8" fill={WHITE} />
      <circle cx="10" cy="13.4" r="1" fill={INK} stroke="none" />
      <circle cx="14" cy="13.4" r="1" fill={INK} stroke="none" />
      <path d="M11 16.2q1-.8 2 0" strokeWidth={1.5} />
    </Svg>
  )
}

export function MagicIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <TubeOuter d="M4.6 19.4l7.6-7.6" />
      <TubeInner d="M4.6 19.4l7.6-7.6" color={WHITE} />
      <path d={starPath(14.6, 9.4, 6)} fill={BUTTER} />
      <path d={sparklePath(20.2, 17.2, 2.3)} fill={WHITE} strokeWidth={1.5} />
      <path d="M5.8 5.2v.01M8.4 3.6v.01" />
    </Svg>
  )
}

export function BorderIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d={heartPath(12, 12.4, 10)} strokeWidth={1.5} strokeDasharray="1.6 2.6" />
      <path d={heartPath(12, 12.4, 6)} fill={PINK} />
      <path d="M8.3 9.9a1.8 1.8 0 0 1 1.5-1.1" stroke={WHITE} strokeWidth={1.5} />
    </Svg>
  )
}

export function SparkleIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d={sparklePath(10.2, 13.2, 8)} fill={BUTTER} />
      <path d={sparklePath(18.6, 5.4, 3)} fill={WHITE} strokeWidth={1.5} />
      <path d="M19.4 14.6v.01" />
    </Svg>
  )
}

export function HeartIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d={heartPath(12, 12.4, 9)} fill={PINK} />
      <path d="M6.2 9.2a3 3 0 0 1 2.3-2.1" stroke={WHITE} strokeWidth={1.5} />
    </Svg>
  )
}

/* ------------------------------------------------------------- categories */

export function FacesIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="9" fill={BUTTER} />
      <path d="M6.6 7.6a5.5 5.5 0 0 1 2.6-2" stroke={WHITE} strokeWidth={1.5} />
      <Face cx={12} cy={12.6} s={1.25} eyes="happy" />
    </Svg>
  )
}

export function AnimalsIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="6.3" y="2.6" width="4.2" height="10" rx="2.1" fill={WHITE} transform="rotate(-12 8.4 7.6)" />
      <rect x="13.5" y="2.6" width="4.2" height="10" rx="2.1" fill={WHITE} transform="rotate(12 15.6 7.6)" />
      <rect x="7.7" y="4.4" width="1.4" height="5.6" rx="0.7" fill={PINK} stroke="none" transform="rotate(-12 8.4 7.6)" />
      <rect x="14.9" y="4.4" width="1.4" height="5.6" rx="0.7" fill={PINK} stroke="none" transform="rotate(12 15.6 7.6)" />
      <ellipse cx="12" cy="15" rx="8" ry="6.4" fill={WHITE} />
      <Face cx={12} cy={15.2} s={1.1} />
    </Svg>
  )
}

export function FoodIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="9" fill={WHITE} />
      <path
        d="M12 5.6c3.5 0 6.4 2.6 6.4 5.9 0 1.3-.9 1.6-1.4 2.6-.5 1.1-1 2.4-2.2 2.4s-1.4-.9-2.8-.9-1.6 1.5-3 1.5-1.6-1.6-2.4-2.4c-.9-.9-2-1.5-2-3.2 0-3.3 3.6-5.9 7.4-5.9z"
        fill={PINK}
        strokeWidth={1.5}
      />
      <circle cx="12" cy="11.2" r="2.2" fill={WHITE} strokeWidth={1.5} />
      <path d="M8.3 9.4l.9.5M14.6 7.8l.9-.5M15.8 12.6l.5.9M8.8 13.2l-.5.8M11.6 7.4h1" stroke={WHITE} strokeWidth={1.4} />
    </Svg>
  )
}

export function HeartsStarsIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d={heartPath(9.6, 13.4, 7.2)} fill={PINK} />
      <path d={starPath(17.4, 7, 4.6, 2.5)} fill={WHITE} />
      <path d="M5 11a2.4 2.4 0 0 1 1.8-1.7" stroke={WHITE} strokeWidth={1.5} />
    </Svg>
  )
}

export function NatureIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path
        d="M7.2 18.6a4.2 4.2 0 0 1-.6-8.4 5.6 5.6 0 0 1 10.8-1.4 4.9 4.9 0 0 1-.6 9.8z"
        fill={SKY}
      />
      <path d="M8.6 10.4a3.6 3.6 0 0 1 2.2-2.6" stroke={WHITE} strokeWidth={1.5} />
      <Face cx={12.2} cy={13.8} s={0.95} />
    </Svg>
  )
}

export function ShapesIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path
        d="M7.5 4h9A4.5 4.5 0 0 1 21 8.5v4a4.5 4.5 0 0 1-4.5 4.5h-4.6l-4 3.3c-.5.4-1.1 0-1-.6l.4-2.8A4.5 4.5 0 0 1 3 12.5v-4A4.5 4.5 0 0 1 7.5 4z"
        fill={LAVENDER}
      />
      <path d={starPath(12, 10.6, 3.6, 1.9)} fill={WHITE} strokeWidth={1.5} />
    </Svg>
  )
}

export const CATEGORY_ICONS: Record<ElementCategory, IconComponent> = {
  faces: FacesIcon,
  animals: AnimalsIcon,
  food: FoodIcon,
  'hearts-stars': HeartsStarsIcon,
  nature: NatureIcon,
  shapes: ShapesIcon,
}

export const ALL_ICONS: Record<string, IconComponent> = {
  SelectIcon,
  DrawIcon,
  EraseIcon,
  TextIcon,
  PhotoIcon,
  UndoIcon,
  RedoIcon,
  ClearIcon,
  DownloadIcon,
  DuplicateIcon,
  FlipIcon,
  ForwardIcon,
  BackwardIcon,
  DeleteIcon,
  MagicIcon,
  BorderIcon,
  SparkleIcon,
  HeartIcon,
  FacesIcon,
  AnimalsIcon,
  FoodIcon,
  HeartsStarsIcon,
  NatureIcon,
  ShapesIcon,
}
