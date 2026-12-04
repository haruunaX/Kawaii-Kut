import { motion, type HTMLMotionProps } from 'motion/react'
import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { useMotionOK } from './useMotionOK'

export type PressButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'soft' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
}

const BASE =
  'inline-flex select-none items-center justify-center gap-2 rounded-full border-2 font-semibold leading-none transition-[translate,box-shadow,background-color] duration-100 ease-out disabled:cursor-not-allowed disabled:opacity-50'

const VARIANTS = {
  primary:
    'border-ink bg-pink-deep text-white shadow-chunky hover:bg-[#ee5a92] active:translate-y-[3px] active:shadow-chunky-sm disabled:active:translate-y-0 disabled:active:shadow-chunky',
  soft: 'border-ink bg-white text-ink shadow-chunky hover:bg-cream active:translate-y-[3px] active:shadow-chunky-sm disabled:active:translate-y-0 disabled:active:shadow-chunky',
  ghost: 'border-transparent bg-transparent text-ink hover:bg-ink/5 active:translate-y-px disabled:active:translate-y-0',
} as const

const SIZES = {
  sm: 'min-h-9 px-3 text-sm',
  md: 'min-h-11 px-4 text-base',
  lg: 'min-h-12 px-5 text-lg',
} as const

const SPRING = { type: 'spring', stiffness: 500, damping: 22, mass: 0.6 } as const

/** Chunky kawaii pill button that squishes and presses down. */
export const PressButton = forwardRef<HTMLButtonElement, PressButtonProps>(function PressButton(
  { variant = 'primary', size = 'md', className, type = 'button', disabled, ...rest },
  ref,
) {
  const animated = useMotionOK() && !disabled
  const classes = [BASE, VARIANTS[variant], SIZES[size], className].filter(Boolean).join(' ')
  // DOM props are passed straight through; only the drag/animation handler types differ.
  const domProps = rest as unknown as HTMLMotionProps<'button'>
  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={disabled}
      className={classes}
      whileHover={animated ? { scale: 1.04 } : undefined}
      whileTap={animated ? { scale: 0.95 } : undefined}
      transition={SPRING}
      {...domProps}
    />
  )
})
