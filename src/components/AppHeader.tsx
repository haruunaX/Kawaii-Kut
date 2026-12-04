import { DownloadIcon } from './icons'
import { Logo } from './Logo'
import { Mascot, type MascotMood } from './motion/Mascot'
import { PressButton } from './motion/PressButton'

type AppHeaderProps = {
  mood: MascotMood
  onDownload: () => void
  downloadDisabled: boolean
  busy: boolean
}

/** Logo, Kutie and the big Download button. */
export function AppHeader({ mood, onDownload, downloadDisabled, busy }: AppHeaderProps) {
  return (
    <header className="flex items-center gap-3 px-3 pt-3 sm:px-5">
      <Logo size={40} showWordmark className="[&>span]:font-display [&>span]:text-xl" />
      <div className="hidden items-center gap-2 rounded-full border-2 border-ink/10 bg-white/70 py-1 pr-3 pl-1 sm:flex">
        <Mascot mood={mood} size={34} scissors={false} />
        <span className="text-sm font-medium text-ink-soft">
          {mood === 'cheer' ? 'Yay, so cute!' : mood === 'think' ? 'Snip snip…' : "Let's make something cute"}
        </span>
      </div>
      <PressButton
        size="lg"
        className="ml-auto"
        onClick={onDownload}
        disabled={downloadDisabled}
        aria-busy={busy || undefined}
        title={downloadDisabled ? 'Add something to your sticker first' : 'Download a PNG sticker'}
      >
        <DownloadIcon size={24} className="rounded-full bg-white" />
        <span className="hidden sm:inline">Download</span>
        <span className="sr-only sm:hidden">Download</span>
      </PressButton>
    </header>
  )
}
