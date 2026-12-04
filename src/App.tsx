import { useCallback, useEffect, useState } from 'react'
import { FloatingDoodles } from './components/motion/FloatingDoodles'
import { LoadingScreen } from './components/motion/LoadingScreen'
import { ToastProvider } from './components/Toast'
import { EditorPage } from './features/editor/EditorPage'

const LEAVE_MESSAGE = 'Your sticker will be lost if you leave. Leave anyway?'

function Shell() {
  const [hasContent, setHasContent] = useState(false)
  const [ready, setReady] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!hasContent) return
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = LEAVE_MESSAGE
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [hasContent])

  const onHasContentChange = useCallback((has: boolean) => setHasContent(has), [])
  const onReady = useCallback(() => setReady(true), [])
  const onLoaded = useCallback(() => setLoading(false), [])

  return (
    <>
      <FloatingDoodles />
      <EditorPage onHasContentChange={onHasContentChange} onReady={onReady} />
      {loading && <LoadingScreen ready={ready} onDone={onLoaded} />}
    </>
  )
}

export default function App() {
  return (
    <ToastProvider>
      <Shell />
    </ToastProvider>
  )
}
