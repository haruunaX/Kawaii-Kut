type StickerPreviewProps = {
  label: string
}

/** A placeholder sticker with a white die-cut border and a peeling corner. */
export function StickerPreview({ label }: StickerPreviewProps) {
  return (
    <figure className="flex flex-col items-center gap-3">
      <div
        aria-hidden="true"
        className="relative grid size-44 -rotate-6 place-items-center rounded-full border-[10px] border-white bg-pink shadow-[0_10px_24px_rgb(59_47_74/0.18)] transition-transform duration-200 hover:rotate-0 hover:scale-105"
      >
        <span className="text-3xl">(｡•ᴗ•｡)</span>
        {/* Peeling corner */}
        <span className="absolute right-1.5 bottom-1.5 size-8 rounded-br-full bg-[linear-gradient(135deg,white_50%,var(--color-peel)_50%)] shadow-[-2px_-2px_4px_rgb(59_47_74/0.12)]" />
      </div>
      <figcaption className="font-medium text-ink-soft">{label}</figcaption>
    </figure>
  )
}
