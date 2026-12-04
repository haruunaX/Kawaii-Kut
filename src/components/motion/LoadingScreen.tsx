import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Mascot, type MascotMood } from './Mascot'
import { Doodle } from './Doodle'
import { COCOA, PALETTE, SPARKLE_PATH, type DoodleKind } from './shapes'
import { useMotionOK } from './useMotionOK'

const MIN_MS = 1200
const MAX_MS = 3000
const EXIT_MS = 280
const CUT_S = 1.15

/* Stage geometry (px): Kutie's sticker centre sits at the stage centre. */
const STAGE = 300
const C = STAGE / 2
const KUTIE = 180
const CUT_R = 93

const SPARKS = [
  { x: 42, y: 62, s: 0.8, d: 0.25, c: PALETTE.butter },
  { x: 258, y: 78, s: 0.6, d: 0.55, c: PALETTE.lavender },
  { x: 250, y: 236, s: 0.85, d: 0.85, c: PALETTE.mint },
  { x: 52, y: 228, s: 0.55, d: 1.05, c: PALETTE.pink },
  { x: 268, y: 156, s: 0.45, d: 1.25, c: PALETTE.peach },
]

const BG: { kind: DoodleKind; color: string; left: string; top: string; size: number }[] = [
  { kind: 'heart', color: PALETTE.pink, left: '14%', top: '18%', size: 34 },
  { kind: 'cloud', color: PALETTE.sky, left: '84%', top: '16%', size: 46 },
  { kind: 'star', color: PALETTE.butter, left: '80%', top: '78%', size: 32 },
  { kind: 'sparkle', color: PALETTE.lavender, left: '20%', top: '76%', size: 26 },
  { kind: 'cloud', color: PALETTE.lavender, left: '8%', top: '50%', size: 38 },
  { kind: 'heart', color: PALETTE.peach, left: '92%', top: '48%', size: 26 },
]

function Scissors() {
  // drawn pointing right (clockwise along the top of the cut line)
  return (
    <g stroke={COCOA} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {/* each blade group has a bbox centred on the pivot so Motion rotates around the screw */}
      <motion.g animate={{ rotate: [0, -14, 0] }} transition={{ duration: 0.28, repeat: Infinity, ease: 'easeInOut' }}>
        <circle r="20" fill="none" stroke="none" />
        <path d="M-1 -1 L18 -7.5 L4 3 Z" fill={PALETTE.mint} />
      </motion.g>
      <motion.g animate={{ rotate: [0, 14, 0] }} transition={{ duration: 0.28, repeat: Infinity, ease: 'easeInOut' }}>
        <circle r="20" fill="none" stroke="none" />
        <path d="M-1 1 L18 7.5 L4 -3 Z" fill={PALETTE.mint} />
      </motion.g>
      <circle cx="-7" cy="-5" r="4.3" fill={PALETTE.pinkDeep} />
      <circle cx="-7" cy="5" r="4.3" fill={PALETTE.pinkDeep} />
      <circle cx="1" cy="0" r="1.2" fill={COCOA} stroke="none" />
    </g>
  )
}

/**
 * Full-screen start-up loader: a dotted cut line draws itself around Kutie
 * while tiny scissors snip along it. Calls `onDone` once, when `ready` and
 * at least 1.2 s have passed, or at 3 s no matter what.
 */
export function LoadingScreen({ ready, onDone }: { ready: boolean; onDone: () => void }) {
  const animated = useMotionOK()
  const startRef = useRef(0)
  const doneRef = useRef(false)
  const onDoneRef = useRef(onDone)
  const [leaving, setLeaving] = useState(false)
  const [mood, setMood] = useState<MascotMood>('idle')

  useEffect(() => {
    onDoneRef.current = onDone
  }, [onDone])

  // Exit and finish are scheduled independently from absolute deadlines so a
  // late render can never push onDone past the 3 s cap.
  const scheduleFinish = (finishIn: number): (() => void) => {
    const leave = setTimeout(() => setLeaving(true), Math.max(0, finishIn - EXIT_MS))
    const finish = setTimeout(() => {
      if (doneRef.current) return
      doneRef.current = true
      setLeaving(true)
      onDoneRef.current()
    }, finishIn)
    return () => {
      clearTimeout(leave)
      clearTimeout(finish)
    }
  }

  // start the clock, the hard 3 s deadline and Kutie's cheer when the cut closes
  useEffect(() => {
    startRef.current = Date.now()
    const cancel = scheduleFinish(MAX_MS)
    const cheer = setTimeout(() => setMood('cheer'), CUT_S * 1000 + 50)
    return () => {
      cancel()
      clearTimeout(cheer)
    }
  }, [])

  // once ready: finish at 1.2 s, or right after a full exit if ready arrives later (capped at 3 s)
  useEffect(() => {
    if (!ready) return
    const elapsed = Date.now() - startRef.current
    const finishAt = Math.min(MAX_MS, Math.max(MIN_MS, elapsed + EXIT_MS))
    return scheduleFinish(finishAt - elapsed)
  }, [ready])

  return (
    <motion.div
      role="status"
      aria-live="polite"
      aria-label="Loading Kawaii Kut"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-cream"
      initial={false}
      animate={leaving ? { opacity: 0, scale: animated ? 1.04 : 1 } : { opacity: 1, scale: 1 }}
      transition={{ duration: EXIT_MS / 1000, ease: [0.4, 0, 0.2, 1] }}
      style={leaving ? { pointerEvents: 'none' } : undefined}
    >
      {/* soft pastel glow + doodles */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(60% 50% at 50% 45%, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0) 70%), radial-gradient(40% 35% at 18% 20%, rgba(200,182,255,0.25), transparent 70%), radial-gradient(40% 35% at 85% 82%, rgba(168,230,207,0.28), transparent 70%)',
        }}
      />
      {BG.map((d, i) => (
        <motion.div
          key={i}
          aria-hidden="true"
          className="absolute -translate-x-1/2 -translate-y-1/2 opacity-60"
          style={{ left: d.left, top: d.top }}
          animate={animated ? { y: [0, -10, 0], rotate: [-6, 6, -6] } : undefined}
          transition={animated ? { duration: 5 + i * 0.7, repeat: Infinity, ease: 'easeInOut' } : undefined}
        >
          <Doodle kind={d.kind} color={d.color} size={d.size} />
        </motion.div>
      ))}

      <div className="relative" style={{ width: STAGE, height: STAGE }} aria-hidden="true">
        {/* Kutie: sticker centre (58,62 of 120) placed on the stage centre */}
        <div className="absolute" style={{ left: C - (58 / 120) * KUTIE, top: C - (62 / 120) * KUTIE }}>
          <Mascot mood={animated ? mood : 'idle'} size={KUTIE} scissors={false} />
        </div>

        <svg className="absolute inset-0" viewBox={`0 0 ${STAGE} ${STAGE}`} width={STAGE} height={STAGE} overflow="visible">
          <defs>
            <mask id="kk-cut-reveal" maskUnits="userSpaceOnUse">
              {animated ? (
                <motion.circle
                  cx={C}
                  cy={C}
                  r={CUT_R}
                  fill="none"
                  stroke="#fff"
                  strokeWidth="12"
                  transform={`rotate(-90 ${C} ${C})`}
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: CUT_S, ease: [0.45, 0, 0.3, 1], delay: 0.05 }}
                />
              ) : (
                <circle cx={C} cy={C} r={CUT_R} fill="none" stroke="#fff" strokeWidth="12" />
              )}
            </mask>
          </defs>
          {/* faint guide, then the dotted cut line revealed behind the scissors */}
          <circle cx={C} cy={C} r={CUT_R} fill="none" stroke={COCOA} strokeOpacity="0.1" strokeWidth="2.5" strokeDasharray="1 9" strokeLinecap="round" />
          <circle
            cx={C}
            cy={C}
            r={CUT_R}
            fill="none"
            stroke={COCOA}
            strokeWidth="3"
            strokeDasharray="0.1 9.5"
            strokeLinecap="round"
            mask="url(#kk-cut-reveal)"
          />

          {/* scissors riding the cut line */}
          <g transform={`translate(${C} ${C})`}>
            <motion.g
              initial={{ rotate: animated ? 0 : 38 }}
              animate={animated ? { rotate: 360 } : undefined}
              transition={animated ? { duration: CUT_S, ease: [0.45, 0, 0.3, 1], delay: 0.05 } : undefined}
            >
              {/* invisible ring makes the group's bbox centre the stage centre (Motion's SVG origin) */}
              <circle r={CUT_R + 24} fill="none" stroke="none" />
              <g transform={`translate(0 ${-CUT_R}) scale(1.4)`}>
                {animated ? (
                  <Scissors />
                ) : (
                  <g stroke={COCOA} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M-1 -1 L18 -7.5 L4 3 Z" fill={PALETTE.mint} />
                    <path d="M-1 1 L18 7.5 L4 -3 Z" fill={PALETTE.mint} />
                    <circle cx="-7" cy="-5" r="4.3" fill={PALETTE.pinkDeep} />
                    <circle cx="-7" cy="5" r="4.3" fill={PALETTE.pinkDeep} />
                  </g>
                )}
              </g>
            </motion.g>
          </g>

          {/* sparkles pop around the sticker */}
          {SPARKS.map((p, i) => (
            <g key={i} transform={`translate(${p.x - 12 * p.s} ${p.y - 12 * p.s}) scale(${p.s})`}>
              <motion.path
                d={SPARKLE_PATH}
                fill={p.c}
                stroke={COCOA}
                strokeWidth={1.7 / p.s}
                strokeLinejoin="round"
                style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}
                initial={animated ? { scale: 0, opacity: 0 } : false}
                animate={animated ? { scale: [0, 1.2, 1, 0], opacity: [0, 1, 1, 0], rotate: [0, 15, 25, 45] } : undefined}
                transition={
                  animated ? { duration: 1.1, delay: p.d, times: [0, 0.3, 0.7, 1], repeat: Infinity, repeatDelay: 0.6 } : undefined
                }
              />
            </g>
          ))}
        </svg>
      </div>

      <motion.p
        className="relative mt-2 font-display text-[26px] tracking-wide text-ink"
        initial={animated ? { opacity: 0, y: 8 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15, ease: 'easeOut' }}
      >
        Cutting the cute…
      </motion.p>
      <div className="relative mt-3 flex gap-1.5" aria-hidden="true">
        {[PALETTE.pink, PALETTE.lavender, PALETTE.mint].map((c, i) => (
          <motion.span
            key={c}
            className="block size-2.5 rounded-full border-2 border-ink"
            style={{ background: c }}
            animate={animated ? { y: [0, -6, 0] } : undefined}
            transition={animated ? { duration: 0.7, repeat: Infinity, delay: i * 0.12, ease: 'easeInOut' } : undefined}
          />
        ))}
      </div>
    </motion.div>
  )
}
