import { motion, type Variants } from 'motion/react'
import { useEffect, useState } from 'react'
import { COCOA, PALETTE, SPARKLE_PATH } from './shapes'
import { useMotionOK } from './useMotionOK'

export type MascotMood = 'idle' | 'hop' | 'cheer' | 'think'

const BODY = '#FFA3C5'
const FILL_BOX = { transformBox: 'fill-box', transformOrigin: '50% 50%' } as const
const FEET = { transformBox: 'fill-box', transformOrigin: '50% 100%' } as const

const bodyVariants: Variants = {
  idle: {
    y: 0,
    rotate: 0,
    scaleX: [1, 1.018, 1],
    scaleY: [1, 0.982, 1],
    transition: { duration: 2.8, ease: 'easeInOut', repeat: Infinity },
  },
  hop: {
    y: [0, 3, -18, 0, 0],
    rotate: 0,
    scaleX: [1, 1.12, 0.92, 1.08, 1],
    scaleY: [1, 0.86, 1.1, 0.93, 1],
    transition: { duration: 0.62, times: [0, 0.18, 0.5, 0.8, 1], ease: 'easeOut' },
  },
  cheer: {
    y: [0, -12, 0, -7, 0],
    rotate: [0, -7, 6, -3, 0],
    scaleX: [1, 0.95, 1.06, 0.98, 1],
    scaleY: [1, 1.06, 0.94, 1.03, 1],
    transition: { duration: 0.95, ease: 'easeOut' },
  },
  think: {
    y: 0,
    rotate: [-3.5, 3.5],
    scaleX: 1,
    scaleY: 1,
    transition: { rotate: { duration: 1.3, ease: 'easeInOut', repeat: Infinity, repeatType: 'mirror' } },
  },
}

const shadowVariants: Variants = {
  idle: { scaleX: 1, opacity: 0.14 },
  hop: { scaleX: [1, 1.1, 0.6, 1, 1], opacity: [0.14, 0.16, 0.06, 0.14, 0.14], transition: { duration: 0.62, times: [0, 0.18, 0.5, 0.8, 1] } },
  cheer: { scaleX: [1, 0.75, 1, 0.85, 1], opacity: [0.14, 0.08, 0.14, 0.1, 0.14], transition: { duration: 0.95 } },
  think: { scaleX: 1, opacity: 0.14 },
}

/** Randomised blink: every 3–5 s the eyes close for a moment. */
function useBlink(enabled: boolean): boolean {
  const [closed, setClosed] = useState(false)
  useEffect(() => {
    if (!enabled) return
    let timer: ReturnType<typeof setTimeout>
    const schedule = () => {
      timer = setTimeout(() => {
        setClosed(true)
        timer = setTimeout(() => {
          setClosed(false)
          schedule()
        }, 130)
      }, 3000 + Math.random() * 2000)
    }
    schedule()
    return () => clearTimeout(timer)
  }, [enabled])
  return enabled && closed
}

function Eyes({ mood, blink, animated }: { mood: MascotMood; blink: boolean; animated: boolean }) {
  if (mood === 'cheer') {
    return (
      <g fill="none" stroke={COCOA} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M38.5 64 Q44 56.5 49.5 64" />
        <path d="M66.5 64 Q72 56.5 77.5 64" />
      </g>
    )
  }
  const look = mood === 'think' ? { x: 1.6, y: -3.4 } : { x: 0, y: 0 }
  return (
    <motion.g
      initial={false}
      animate={look}
      transition={animated ? { type: 'spring', stiffness: 260, damping: 18 } : { duration: 0 }}
    >
      <motion.g
        style={FILL_BOX}
        initial={false}
        animate={{ scaleY: blink ? 0.12 : 1 }}
        transition={{ duration: 0.07 }}
      >
        <ellipse cx="44" cy="62" rx="4.8" ry="5.9" fill={COCOA} />
        <ellipse cx="72" cy="62" rx="4.8" ry="5.9" fill={COCOA} />
        <circle cx="45.7" cy="59.8" r="1.8" fill="#fff" />
        <circle cx="73.7" cy="59.8" r="1.8" fill="#fff" />
        <circle cx="42.6" cy="64.6" r="0.8" fill="#fff" opacity="0.8" />
        <circle cx="70.6" cy="64.6" r="0.8" fill="#fff" opacity="0.8" />
      </motion.g>
    </motion.g>
  )
}

function Sparkle({ x, y, s, delay }: { x: number; y: number; s: number; delay: number }) {
  return (
    <g transform={`translate(${x - 12 * s} ${y - 12 * s}) scale(${s})`}>
      <motion.path
        d={SPARKLE_PATH}
        fill={PALETTE.butter}
        stroke={COCOA}
        strokeWidth={1.6 / s}
        strokeLinejoin="round"
        style={FILL_BOX}
        initial={{ scale: 0, opacity: 0, rotate: -30 }}
        animate={{ scale: [0, 1.15, 1, 0], opacity: [0, 1, 1, 0], rotate: [-30, 0, 10, 20] }}
        transition={{ duration: 0.9, delay, times: [0, 0.35, 0.7, 1] }}
      />
    </g>
  )
}

/**
 * Kutie, the Kawaii Kut mascot (the logo's sticker face). Blinks, breathes,
 * hops, cheers and thinks. The parent drives `mood` and resets it to idle.
 */
export function Mascot({ mood, size = 44, scissors = true }: { mood: MascotMood; size?: number; scissors?: boolean }) {
  const animated = useMotionOK()
  const blink = useBlink(animated && mood !== 'cheer')
  const state = animated ? mood : undefined

  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      overflow="visible"
      style={{ overflow: 'visible' }}
    >
      <motion.ellipse
        cx="58"
        cy="113"
        rx="32"
        ry="4.5"
        fill={COCOA}
        opacity={0.14}
        style={FILL_BOX}
        variants={shadowVariants}
        animate={state}
      />
      <motion.g style={FEET} variants={bodyVariants} animate={state}>
        {/* white die-cut ring with a crisp cocoa edge */}
        <circle cx="58" cy="62" r="50" fill="#fff" stroke={COCOA} strokeWidth="2.5" />
        {/* sticker body */}
        <circle cx="58" cy="62" r="41.5" fill={BODY} />
        <path d="M24 70a35 35 0 0 0 68 0a40 41 0 0 1-68 0Z" fill={PALETTE.pinkDeep} opacity="0.18" />
        <ellipse cx="41" cy="38" rx="11" ry="5.2" fill="#fff" opacity="0.6" transform="rotate(-28 41 38)" />
        <circle cx="54" cy="31.5" r="2.2" fill="#fff" opacity="0.6" />
        {/* blush */}
        <ellipse cx="34.5" cy="73" rx="6.5" ry="3.8" fill={PALETTE.pinkDeep} opacity="0.42" />
        <ellipse cx="81.5" cy="73" rx="6.5" ry="3.8" fill={PALETTE.pinkDeep} opacity="0.42" />
        <Eyes mood={mood} blink={blink} animated={animated} />
        {/* mouth */}
        {mood === 'cheer' ? (
          <path d="M50.5 70.5 Q58 82 65.5 70.5 Z" fill={COCOA} stroke={COCOA} strokeWidth="2.4" strokeLinejoin="round" />
        ) : mood === 'think' ? (
          <ellipse cx="60" cy="73" rx="3" ry="2.6" fill="none" stroke={COCOA} strokeWidth="2.4" />
        ) : (
          <path
            d="M51.5 71 Q54.75 76 58 71 Q61.25 76 64.5 71"
            fill="none"
            stroke={COCOA}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {mood === 'cheer' && <path d="M54.5 75.6 Q58 78.4 61.5 75.6" fill="none" stroke={PALETTE.pink} strokeWidth="2" strokeLinecap="round" />}
        {/* peeling corner */}
        <path
          d="M80 105.5 Q98 102 104.5 84 L88.5 90 Z"
          fill="#F3E6EE"
          stroke={COCOA}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* tiny scissors */}
        {scissors && (
          <g transform="translate(99 21) rotate(-40)" stroke={COCOA} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M-1 -1 L19 -8.5 L4 3 Z" fill={PALETTE.mint} />
            <path d="M-1 1 L19 8.5 L4 -3 Z" fill={PALETTE.mint} />
            <circle cx="-7" cy="-5" r="4.4" fill={PALETTE.pinkDeep} />
            <circle cx="-7" cy="5" r="4.4" fill={PALETTE.pinkDeep} />
            <circle cx="1" cy="0" r="1.2" fill={COCOA} stroke="none" />
          </g>
        )}
      </motion.g>
      {animated && mood === 'cheer' && (
        <g>
          <Sparkle x={8} y={22} s={0.62} delay={0.05} />
          <Sparkle x={108} y={52} s={0.5} delay={0.18} />
          <Sparkle x={22} y={98} s={0.42} delay={0.3} />
          <Sparkle x={86} y={4} s={0.4} delay={0.4} />
        </g>
      )}
    </svg>
  )
}
