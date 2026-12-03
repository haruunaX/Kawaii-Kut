import { useState } from 'react'
import { AppHeader, type View } from './components/AppHeader'

function App() {
  const [view, setView] = useState<View>('create')

  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader view={view} onChange={setView} />
      <main className="flex flex-1 items-center justify-center p-8 text-ink-soft">
        {view === 'create' ? 'Sticker editor coming up…' : 'My Stickers coming up…'}
      </main>
    </div>
  )
}

export default App
