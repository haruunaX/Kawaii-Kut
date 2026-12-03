import { useCallback, useEffect, useState } from 'react'
import { AppHeader, type View } from './components/AppHeader'
import { ToastProvider, useToast } from './components/Toast'
import { EditorPage } from './features/editor/EditorPage'
import { GalleryPage } from './features/gallery/GalleryPage'
import type { StickerRecord } from './features/gallery/storage'

const LEAVE_MESSAGE = 'You have unsaved changes. Leave anyway?'

function Shell() {
  const toast = useToast()
  const [view, setView] = useState<View>('create')
  const [dirty, setDirty] = useState(false)
  // Changing the session key remounts the editor with a new (or blank) sticker.
  const [session, setSession] = useState<{ key: number; sticker?: StickerRecord }>({ key: 0 })

  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = LEAVE_MESSAGE
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const openSticker = (sticker?: StickerRecord) => {
    if (dirty && !window.confirm(LEAVE_MESSAGE)) return
    setDirty(false)
    setSession((s) => ({ key: s.key + 1, sticker }))
    setView('create')
  }

  const onDirtyChange = useCallback((d: boolean) => setDirty(d), [])

  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader view={view} onChange={setView} />

      {/* The editor stays mounted while browsing, so work in progress is never lost. */}
      <div className={view === 'create' ? 'flex flex-1 flex-col' : 'hidden'}>
        <EditorPage
          key={session.key}
          initialSticker={session.sticker}
          onSaved={() => setDirty(false)}
          onDirtyChange={onDirtyChange}
          active={view === 'create'}
        />
      </div>

      {view === 'gallery' && (
        <GalleryPage
          onEdit={(record) => openSticker(record)}
          onCreate={() => (dirty ? setView('create') : openSticker())}
          onError={(message) => toast.show(message, 'error')}
        />
      )}
    </div>
  )
}

export default function App() {
  return (
    <ToastProvider>
      <Shell />
    </ToastProvider>
  )
}
