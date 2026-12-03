import { StickerPreview } from './components/StickerPreview'

function App() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-[radial-gradient(circle_at_15%_20%,var(--color-mint)_0,transparent_35%),radial-gradient(circle_at_85%_80%,var(--color-lavender)_0,transparent_35%)] p-8 text-center">
      <header>
        <h1 className="text-5xl font-bold tracking-wide text-pink-deep sm:text-7xl">
          Kawaii Kut
        </h1>
        <p className="mt-1 text-xl text-ink-soft">Cut the cute. ✂️</p>
      </header>

      <StickerPreview label="Your first sticker" />

      <p className="max-w-md leading-relaxed text-ink-soft">
        The sticker editor is coming soon: upload an image, cut it out, add a
        die-cut border, and download it.
      </p>
    </main>
  )
}

export default App
