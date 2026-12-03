import { Logo } from './Logo'

export type View = 'create' | 'gallery'

type AppHeaderProps = {
  view: View
  onChange: (view: View) => void
}

const TABS: { id: View; label: string }[] = [
  { id: 'create', label: 'Create' },
  { id: 'gallery', label: 'My Stickers' },
]

export function AppHeader({ view, onChange }: AppHeaderProps) {
  return (
    <header className="flex items-center justify-between gap-3 border-b-2 border-pink/40 bg-white/70 px-4 py-2 backdrop-blur sm:px-6">
      <Logo size={34} showWordmark className="shrink-0" />
      <nav className="flex gap-1 rounded-full bg-cream p-1 shadow-inner">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            aria-current={view === tab.id ? 'page' : undefined}
            className={`min-h-10 rounded-full px-3 text-sm font-semibold whitespace-nowrap transition-colors sm:px-4 sm:text-base ${
              view === tab.id
                ? 'bg-pink-deep text-white shadow'
                : 'text-ink-soft hover:bg-pink/30'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>
    </header>
  )
}
