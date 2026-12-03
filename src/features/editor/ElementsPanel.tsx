import { useState } from 'react'
import { CATEGORIES, type ElementCategory, type StickerElement, elementsBy } from '../elements/catalog'

export function ElementsPanel({ onPick }: { onPick: (el: StickerElement) => void }) {
  const [category, setCategory] = useState<ElementCategory>('faces')
  const elements = elementsBy(category)

  return (
    <section aria-label="Elements" className="flex flex-col gap-3 rounded-3xl bg-white/80 p-3 shadow-sm">
      <div className="flex flex-wrap gap-1.5 pb-1" role="group" aria-label="Element categories">
        {CATEGORIES.map((c) => {
          const active = c.id === category
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.id)}
              aria-pressed={active}
              className={`flex min-h-10 shrink-0 items-center gap-1.5 rounded-full px-3 text-sm font-semibold whitespace-nowrap transition-colors ${
                active ? 'bg-pink-deep text-white shadow' : 'bg-cream text-ink-soft hover:bg-pink/30'
              }`}
            >
              <span aria-hidden="true">{c.emoji}</span>
              {c.label}
            </button>
          )
        })}
      </div>

      <div className="grid grid-cols-4 gap-2 sm:grid-cols-5 lg:grid-cols-4">
        {elements.map((el) => (
          <button
            key={el.id}
            type="button"
            title={el.name}
            aria-label={`Add ${el.name}`}
            onClick={() => onPick(el)}
            className="flex aspect-square min-h-10 items-center justify-center rounded-2xl bg-cream p-1.5 transition hover:-translate-y-0.5 hover:bg-pink/25 hover:shadow focus-visible:outline-2 focus-visible:outline-pink-deep active:scale-95"
          >
            <img
              src={'data:image/svg+xml;utf8,' + encodeURIComponent(el.svg)}
              alt={el.name}
              draggable={false}
              className="size-full object-contain"
            />
          </button>
        ))}
      </div>
    </section>
  )
}
