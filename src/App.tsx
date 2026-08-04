import { useEffect } from 'react'
import { StyleControls } from './components/StyleControls'
import { Composer } from './components/Composer'
import { PreviewGrid } from './components/PreviewGrid'
import { IconikMark } from './components/IconikMark'
import { LibrarySwitcher } from './components/LibrarySwitcher'
import { CreateLibrary } from './components/CreateLibrary'
import { useActiveLibrary, useBrandStore } from './store/useBrandStore'

function App() {
  const activeLibrary = useActiveLibrary()
  const libraries = useBrandStore((s) => s.libraries)
  const switchLibrary = useBrandStore((s) => s.switchLibrary)

  useEffect(() => {
    if (!activeLibrary && libraries.length > 0) {
      switchLibrary(libraries[0].id)
    }
  }, [activeLibrary, libraries, switchLibrary])

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border px-6 py-4">
        <div className="mx-auto flex max-w-6xl items-center gap-3">
          <IconikMark className="h-4 w-auto text-foreground" />
          <span className="text-sm text-muted-foreground">Consistent brand SVG icon kits</span>
          {activeLibrary && (
            <div className="ml-auto">
              <LibrarySwitcher />
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        {activeLibrary ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-[31%_1fr] md:items-stretch">
            <aside className="flex">
              <StyleControls key={activeLibrary.id} />
            </aside>

            <div className="flex flex-col gap-10">
              <Composer key={activeLibrary.id} />
              <PreviewGrid key={activeLibrary.id} />
            </div>
          </div>
        ) : (
          <CreateLibrary />
        )}
      </main>

      <footer className="mt-16 border-t border-border py-10">
        <div className="mx-auto max-w-6xl px-6">
          <IconikMark opacity={0.05} className="h-auto w-full text-foreground" />
        </div>
      </footer>
    </div>
  )
}

export default App
