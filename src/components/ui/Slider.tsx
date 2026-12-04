import * as SliderPrimitive from '@radix-ui/react-slider'

export type SliderProps = {
  value: number
  onValueChange: (value: number) => void
  min: number
  max: number
  step?: number
  'aria-label': string
  disabled?: boolean
  className?: string
}

/**
 * Chunky kawaii "volume" slider: thick peel track with a candy-pink fill and a round
 * white thumb that puffs up while hovered or dragged.
 */
export function Slider({ value, onValueChange, min, max, step = 1, disabled, className = '', ...rest }: SliderProps) {
  return (
    <SliderPrimitive.Root
      value={[value]}
      onValueChange={([v]) => onValueChange(v)}
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      className={`relative flex h-8 w-full touch-none items-center select-none data-[disabled]:opacity-50 ${className}`}
    >
      <SliderPrimitive.Track className="relative h-3 grow overflow-hidden rounded-full border-2 border-ink bg-peel">
        <SliderPrimitive.Range className="absolute h-full rounded-full bg-linear-to-r from-pink to-pink-deep" />
      </SliderPrimitive.Track>
      <SliderPrimitive.Thumb
        aria-label={rest['aria-label']}
        className="block size-7 cursor-grab rounded-full border-2 border-ink bg-white shadow-chunky-sm transition-transform duration-150 ease-out hover:scale-110 focus-visible:scale-110 active:scale-125 active:cursor-grabbing data-[disabled]:cursor-not-allowed"
      >
        <span aria-hidden className="absolute top-1.5 left-2 size-1.5 rounded-full bg-pink/70" />
      </SliderPrimitive.Thumb>
    </SliderPrimitive.Root>
  )
}
