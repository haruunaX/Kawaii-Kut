import * as Tooltip from '@radix-ui/react-tooltip'
import { motion, useReducedMotion } from 'motion/react'
import { useRef, useState, type ReactNode } from 'react'
import { CATEGORY_ICONS, PhotoIcon } from '../../components/icons'
import { CATEGORIES, type ElementCategory, type StickerElement, elementsBy } from '../elements/catalog'

const TILE =
  'flex aspect-square min-h-11 items-center justify-center rounded-2xl border-2 p-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-deep'

/** Pastel fill per category for the active rail button. */
const RAIL_TINT: Record<ElementCategory, string> = {
  faces: 'bg-butter',
  animals: 'bg-peach',
  food: 'bg-pink',
  'hearts-stars': 'bg-lavender',
  nature: 'bg-mint',
  shapes: 'bg-sky',
}

function Tip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          side="right"
          sideOffset={6}
          className="z-50 rounded-full bg-ink px-2.5 py-1 text-xs font-semibold text-white shadow-soft select-none"
        >
          {label}
          <Tooltip.Arrow className="fill-ink" />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  )
}

export function ElementsPanel({
  onPick,
  onAddPhoto,
}: {
  onPick: (el: StickerElement) => void
  onAddPhoto: () => void
}) {
  const [category, setCategory] = useState<ElementCategory>('faces')
  const reduceMotion = useReducedMotion()
  const scrollRef = useRef<HTMLDivElement>(null)
  const sectionRefs = useRef<Partial<Record<ElementCategory, HTMLElement | null>>>({})
  // while a rail click scrolls, don't let the scroll handler fight it
  const jumping = useRef(false)

  const jumpTo = (id: ElementCategory) => {
    setCategory(id)
    const box = scrollRef.current
    const section = sectionRefs.current[id]
    if (!box || !section) return
    jumping.current = true
    box.scrollTo?.({ top: section.offsetTop - box.offsetTop, behavior: reduceMotion ? 'auto' : 'smooth' })
    window.setTimeout(() => (jumping.current = false), 500)
  }

  // light up the category whose section is at the top of the list
  const onScroll = () => {
    const box = scrollRef.current
    if (!box || jumping.current) return
    const top = box.scrollTop + box.offsetTop + 24
    let current: ElementCategory = CATEGORIES[0].id
    for (const c of CATEGORIES) {
      const el = sectionRefs.current[c.id]
      if (el && el.offsetTop <= top) current = c.id
    }
    setCategory(current)
  }

  const wiggle = reduceMotion
    ? {}
    : {
        whileHover: { rotate: [-4, 4, -2, 0], transition: { duration: 0.4 } },
        whileTap: { scale: 0.9 },
      }

  return (
    <Tooltip.Provider delayDuration={300}>
      <section
        aria-label="Elements"
        className="flex h-full min-h-0 flex-col gap-2 rounded-[28px] border-2 border-ink bg-white p-2 shadow-chunky lg:flex-row"
      >
        <div
          role="group"
          aria-label="Element categories"
          className="flex shrink-0 gap-1.5 self-start overflow-x-auto rounded-[20px] bg-cream p-1 max-lg:max-w-full lg:flex-col lg:overflow-visible"
        >
          {CATEGORIES.map((c) => {
            const active = c.id === category
            const Icon = CATEGORY_ICONS[c.id]
            return (
              <Tip key={c.id} label={c.label}>
                <button
                  type="button"
                  aria-label={c.label}
                  aria-pressed={active}
                  onClick={() => jumpTo(c.id)}
                  className={`flex size-11 shrink-0 items-center justify-center rounded-2xl border-2 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-deep ${
                    active
                      ? `${RAIL_TINT[c.id]} border-ink shadow-chunky-sm`
                      : 'border-transparent hover:bg-pink/20'
                  }`}
                >
                  <Icon size={26} />
                </button>
              </Tip>
            )
          })}
        </div>

        <div
          ref={scrollRef}
          onScroll={onScroll}
          className="relative max-h-[22rem] min-h-0 min-w-0 flex-1 overflow-y-auto pr-0.5 [scrollbar-color:var(--color-pink)_transparent] [scrollbar-width:thin] lg:max-h-none"
        >
          <motion.button
            type="button"
            aria-label="Add a photo"
            onClick={onAddPhoto}
            {...wiggle}
            className="mx-0.5 mt-0.5 flex min-h-11 w-[calc(100%-0.25rem)] items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-ink bg-pink/15 px-3 py-2 text-sm font-semibold text-ink transition-colors hover:bg-pink/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-deep"
          >
            <PhotoIcon size={24} />
            <span>Add your photo</span>
          </motion.button>
          {CATEGORIES.map((c) => (
            <section
              key={c.id}
              ref={(el) => {
                sectionRefs.current[c.id] = el
              }}
              aria-label={c.label}
              className="pt-2"
            >
              <h2 className="sticky top-0 z-[1] bg-white/95 px-1 py-1 font-display text-sm text-ink backdrop-blur-sm">
                {c.label}
              </h2>
              <div className="grid grid-cols-5 gap-1.5 p-0.5 sm:grid-cols-7 lg:grid-cols-4">
                {elementsBy(c.id).map((el) => (
                  <motion.button
                    key={el.id}
                    type="button"
                    aria-label={`Add ${el.name}`}
                    title={el.name}
                    onClick={() => onPick(el)}
                    {...wiggle}
                    className={`${TILE} border-transparent bg-cream hover:border-ink hover:bg-white`}
                  >
                    <img
                      src={'data:image/svg+xml;utf8,' + encodeURIComponent(el.svg)}
                      alt=""
                      draggable={false}
                      className="size-full object-contain"
                    />
                  </motion.button>
                ))}
              </div>
            </section>
          ))}
        </div>
      </section>
    </Tooltip.Provider>
  )
}
