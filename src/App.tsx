import { useCallback, useEffect, useState } from 'react'
import { Logo } from './components/Logo'
import { ToastProvider } from './components/Toast'
import { EditorPage } from './features/editor/EditorPage'

const LEAVE_MESSAGE = 'Your sticker will be lost if you leave. Leave anyway?'

function Shell() {
  const [hasContent, setHasContent] = useState(false)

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

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center px-4 py-2">
        <Logo size={34} showWordmark />
      </header>
      <EditorPage onHasContentChange={onHasContentChange} />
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
