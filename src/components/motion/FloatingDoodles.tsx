import { motion } from 'motion/react'
import { Doodle } from './Doodle'
import { PALETTE, type DoodleKind } from './shapes'
import { useMotionOK } from './useMotionOK'

type Spot = { kind: DoodleKind; color: string; left: string; top: string; size: number; tilt: number; dur: number; drift: number }

/** Placed around the page edges so they never sit over the canvas. */
const SPOTS: Spot[] = [
  { kind: 'heart', color: PALETTE.pink, left: '3%', top: '13%', size: 30, tilt: -12, dur: 9, drift: 14 },
  { kind: 'star', color: PALETTE.butter, left: '94%', top: '9%', size: 30, tilt: 10, dur: 11, drift: 12 },
  { kind: 'cloud', color: PALETTE.sky, left: '1.5%', top: '52%', size: 40, tilt: 0, dur: 13, drift: 10 },
  { kind: 'sparkle', color: PALETTE.lavender, left: '96.5%', top: '37%', size: 24, tilt: 0, dur: 8, drift: 10 },
  { kind: 'heart', color: PALETTE.peach, left: '92%', top: '80%', size: 28, tilt: 14, dur: 10, drift: 16 },
  { kind: 'star', color: PALETTE.mint, left: '5%', top: '86%', size: 28, tilt: -8, dur: 12, drift: 12 },
  { kind: 'cloud', color: PALETTE.lavender, left: '44%', top: '2.5%', size: 36, tilt: 0, dur: 14, drift: 8 },
  { kind: 'sparkle', color: PALETTE.butter, left: '28%', top: '94%', size: 22, tilt: 0, dur: 7.5, drift: 9 },
  { kind: 'heart', color: PALETTE.lavender, left: '68%', top: '95%', size: 24, tilt: -10, dur: 9.5, drift: 11 },
  { kind: 'sparkle', color: PALETTE.pink, left: '98%', top: '60%', size: 20, tilt: 0, dur: 8.5, drift: 10 },
  { kind: 'star', color: PALETTE.peach, left: '0.8%', top: '30%', size: 22, tilt: 12, dur: 10.5, drift: 10 },
]

/** Slowly drifting pastel doodles behind everything (static when reduced motion). */
export function FloatingDoodles() {
  const animated = useMotionOK()
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden opacity-50">
      {SPOTS.map((s, i) => (
        <motion.div
          key={i}
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: s.left, top: s.top, rotate: s.tilt }}
          animate={
            animated
              ? { y: [0, -s.drift, 0], x: [0, s.drift * 0.4, 0], rotate: [s.tilt - 6, s.tilt + 6, s.tilt - 6] }
              : undefined
          }
          transition={animated ? { duration: s.dur, ease: 'easeInOut', repeat: Infinity, delay: -i * 0.9 } : undefined}
        >
          <Doodle kind={s.kind} color={s.color} size={s.size} />
        </motion.div>
      ))}
    </div>
  )
}
