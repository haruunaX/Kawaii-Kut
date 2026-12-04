import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'

type ToastKind = 'info' | 'error'
type ToastItem = { id: number; message: string; kind: ToastKind }
type ToastApi = { show: (message: string, kind?: ToastKind) => void }

const DURATION: Record<ToastKind, number> = { info: 3500, error: 6000 }

const ToastContext = createContext<ToastApi | null>(null)

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const nextId = useRef(0)
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>())

  useEffect(() => {
    const pending = timers.current
    return () => {
      for (const t of pending) clearTimeout(t)
      pending.clear()
    }
  }, [])

  const dismiss = useCallback((id: number) => {
    setToasts((list) => list.filter((t) => t.id !== id))
  }, [])

  const show = useCallback(
    (message: string, kind: ToastKind = 'info') => {
      const id = ++nextId.current
      setToasts((list) => [...list, { id, message, kind }])
      const timer = setTimeout(() => {
        timers.current.delete(timer)
        dismiss(id)
      }, DURATION[kind])
      timers.current.add(timer)
    },
    [dismiss],
  )

  const api = useMemo(() => ({ show }), [show])

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4">
        {toasts.map((t) => (
          <div
            key={t.id}
            role={t.kind === 'error' ? 'alert' : 'status'}
            className={`pointer-events-auto flex min-h-10 max-w-sm items-center gap-2 rounded-full border-2 px-5 py-2 text-sm font-medium text-ink shadow-lg ${
              t.kind === 'error' ? 'border-red-300 bg-red-100' : 'border-pink bg-mint'
            }`}
          >
            <span aria-hidden="true">{t.kind === 'error' ? '(>_<)' : '♡'}</span>
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

// The contract keeps the hook next to its provider.
// eslint-disable-next-line react/only-export-components
export function useToast(): ToastApi {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>')
  return ctx
}
