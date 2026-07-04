import { StyleControls } from './components/StyleControls'
import { IconLibrary } from './components/IconLibrary'
import { PreviewGrid } from './components/PreviewGrid'
import { Composer } from './components/Composer'

function App() {
  return (
    <div className="min-h-screen bg-white text-gray-900">
      <header className="border-b border-gray-100 px-6 py-4">
        <h1 className="text-lg font-semibold">Iconik</h1>
        <p className="text-sm text-gray-500">Consistent brand SVG icon kits</p>
      </header>

      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-6 py-8 md:grid-cols-[240px_1fr]">
        <aside className="md:sticky md:top-8 md:self-start">
          <StyleControls />
        </aside>

        <div className="flex flex-col gap-10">
          <IconLibrary />
          <Composer />
          <PreviewGrid />
        </div>
      </main>
    </div>
  )
}

export default App
