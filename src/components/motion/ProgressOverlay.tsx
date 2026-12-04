import { motion } from 'motion/react'
import { useEffect, useId, useRef } from 'react'
import { Mascot } from './Mascot'
import { useMotionOK } from './useMotionOK'

const STRIPES =
  'repeating-linear-gradient(-45deg, #FF7FAE 0 8px, #FFBBD3 8px 16px)'

/**
 * Modal "please wait" card: Kutie thinking, a label and a candy-striped
 * progress bar (indeterminate when `progress` is null).
 */
export function ProgressOverlay({ open, label, progress }: { open: boolean; label: string; progress: number | null }) {
  const animated = useMotionOK()
  const labelId = useId()
  const dialogRef = useRef<HTMLDivElement>(null)

  // take focus while open (so nothing behind can be pressed), give it back afterwards
  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    dialogRef.current?.focus()
    return () => previous?.focus?.()
  }, [open])

  if (!open) return null

  const pct = progress === null ? null : Math.round(Math.min(100, Math.max(0, progress)))
  const stripeMotion = animated
    ? {
        animate: { backgroundPositionX: ['0px', '22.6px'] },
        transition: { duration: 0.6, ease: 'linear' as const, repeat: Infinity },
      }
    : {}

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 bg-ink/25 backdrop-blur-[3px]"
        initial={animated ? { opacity: 0 } : false}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
      />
      <motion.div
        ref={dialogRef}
        tabIndex={-1}
        onKeyDown={(e) => e.key === 'Tab' && e.preventDefault()}
        role="dialog"
        aria-modal="true"
        aria-busy="true"
        aria-labelledby={labelId}
        className="relative flex w-[min(92vw,340px)] outline-none flex-col items-center rounded-[28px] border-2 border-ink bg-white px-6 pt-5 pb-6 shadow-chunky"
        initial={animated ? { opacity: 0, scale: 0.85, y: 12 } : false}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 420, damping: 24 }}
      >
        <div className="-mt-1 mb-2">
          <Mascot mood="think" size={84} />
        </div>
        <p id={labelId} className="text-center font-display text-base leading-snug text-ink">
          {label}
        </p>
        <div className="mt-4 flex w-full items-center gap-3">
          <div
            role="progressbar"
            aria-labelledby={labelId}
            aria-valuemin={pct === null ? undefined : 0}
            aria-valuemax={pct === null ? undefined : 100}
            aria-valuenow={pct === null ? undefined : pct}
            className="relative h-5 flex-1 overflow-hidden rounded-full border-2 border-ink bg-peel"
          >
            {pct === null ? (
              <motion.div
                className="absolute inset-y-0 w-2/5 rounded-full"
                style={{ left: animated ? undefined : '30%' }}
                animate={animated ? { left: ['-40%', '100%'] } : undefined}
                transition={animated ? { duration: 1.3, ease: [0.45, 0, 0.55, 1], repeat: Infinity } : undefined}
              >
                <motion.div className="h-full w-full rounded-full" style={{ backgroundImage: STRIPES }} {...stripeMotion} />
              </motion.div>
            ) : (
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundImage: STRIPES, minWidth: pct > 0 ? 12 : 0 }}
                initial={{ width: `${pct}%`, backgroundPositionX: '0px' }}
                animate={{ width: `${pct}%`, ...(animated ? { backgroundPositionX: ['0px', '22.6px'] } : {}) }}
                transition={{
                  width: animated ? { type: 'spring', stiffness: 160, damping: 26 } : { duration: 0 },
                  backgroundPositionX: { duration: 0.6, ease: 'linear', repeat: Infinity },
                }}
              />
            )}
            <span aria-hidden="true" className="pointer-events-none absolute inset-x-2 top-[3px] h-[3px] rounded-full bg-white/60" />
          </div>
          {pct !== null && (
            <span className="w-10 text-right text-sm font-semibold tabular-nums text-ink" aria-hidden="true">
              {pct}%
            </span>
          )}
        </div>
      </motion.div>
    </div>
  )
}
