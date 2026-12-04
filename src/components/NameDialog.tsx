import { useEffect, useId, useRef, useState } from 'react'

type NameDialogProps = {
  open: boolean
  title: string
  defaultName: string
  confirmLabel?: string
  onConfirm: (name: string) => void
  onCancel: () => void
  secondaryAction?: { label: string; onClick: (name: string) => void }
}

const MAX_LENGTH = 40

export function NameDialog({ open, ...rest }: NameDialogProps) {
  if (!open) return null
  // Mounting fresh on each open resets the field to defaultName.
  return <NameDialogPanel {...rest} />
}

function NameDialogPanel({
  title,
  defaultName,
  confirmLabel = 'OK',
  onConfirm,
  onCancel,
  secondaryAction,
}: Omit<NameDialogProps, 'open'>) {
  const [name, setName] = useState(defaultName.slice(0, MAX_LENGTH))
  const inputRef = useRef<HTMLInputElement>(null)
  const titleId = useId()
  const trimmed = name.trim()
  const valid = trimmed.length > 0

  useEffect(() => {
    inputRef.current?.focus()
    inputRef.current?.select()
  }, [])

  const confirm = () => {
    if (valid) onConfirm(trimmed)
  }

  const button =
    'min-h-10 rounded-full px-5 py-2 font-semibold transition disabled:cursor-not-allowed disabled:opacity-50'

  return (
    <div
      data-testid="name-dialog-backdrop"
      className="fixed inset-0 z-40 flex items-center justify-center bg-ink/30 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-sm rounded-3xl border-4 border-pink bg-cream p-6 text-ink shadow-xl"
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.stopPropagation()
            onCancel()
          }
        }}
      >
        <h2 id={titleId} className="mb-4 text-xl font-semibold">
          {title}
        </h2>
        <input
          ref={inputRef}
          type="text"
          aria-label="Sticker name"
          value={name}
          maxLength={MAX_LENGTH}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              confirm()
            }
          }}
          className="min-h-10 w-full rounded-2xl border-2 border-lavender bg-white px-4 py-2 text-ink outline-none focus:border-pink-deep"
        />
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button type="button" onClick={onCancel} className={`${button} bg-peel text-ink-soft hover:bg-lavender`}>
            Cancel
          </button>
          {secondaryAction && (
            <button
              type="button"
              disabled={!valid}
              onClick={() => secondaryAction.onClick(trimmed)}
              className={`${button} bg-mint text-ink hover:brightness-95`}
            >
              {secondaryAction.label}
            </button>
          )}
          <button
            type="button"
            disabled={!valid}
            onClick={confirm}
            className={`${button} bg-pink-deep text-white hover:brightness-105`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
