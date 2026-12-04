import * as Tooltip from '@radix-ui/react-tooltip'
import { type ReactNode, forwardRef } from 'react'

type DockButtonProps = {
  label: string
  children: ReactNode
  onClick?: () => void
  pressed?: boolean
  disabled?: boolean
  /** extra classes, e.g. a highlight color */
  className?: string
}

/** A round icon button with a cute tooltip, used in the tool dock and selection bar. */
export const DockButton = forwardRef<HTMLButtonElement, DockButtonProps>(function DockButton(
  { label, children, onClick, pressed, disabled, className = '' },
  ref,
) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <button
          ref={ref}
          type="button"
          aria-label={label}
          aria-pressed={pressed}
          disabled={disabled}
          onClick={onClick}
          className={`grid size-11 shrink-0 place-items-center rounded-2xl border-2 transition-[transform,background-color,box-shadow] duration-150 active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-35 ${
            pressed
              ? 'border-ink bg-pink shadow-chunky-sm'
              : 'border-transparent hover:-translate-y-0.5 hover:bg-cream enabled:hover:border-ink/20'
          } ${className}`}
        >
          {children}
        </button>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          side="top"
          sideOffset={8}
          className="z-50 rounded-full bg-ink px-2.5 py-1 text-xs font-semibold text-white shadow-soft"
        >
          {label}
          <Tooltip.Arrow className="fill-ink" />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  )
})

/** A thin divider; with `breakOnPhones` it becomes a row break in a wrapping dock on small screens. */
export function DockDivider({ breakOnPhones = false }: { breakOnPhones?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`mx-0.5 h-7 w-0.5 shrink-0 rounded-full bg-ink/15 ${
        breakOnPhones ? 'max-sm:mx-0 max-sm:h-0 max-sm:basis-full' : ''
      }`}
    />
  )
}
