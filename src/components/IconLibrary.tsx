import { useMemo, useState } from 'react'
import { searchIcons } from '../lib/iconRegistry'
import { useBrandStore } from '../store/useBrandStore'
import { StyledIcon } from './StyledIcon'
import { refsEqual, type IconRef } from '../types'

export function IconLibrary() {
  const [query, setQuery] = useState('')
  const { style, selected, toggleIcon } = useBrandStore()
  const results = useMemo(() => searchIcons(query), [query])

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-900">Icon library</h2>
        <span className="text-xs text-gray-400">{selected.length} selected</span>
      </div>
      <input
        type="text"
        placeholder="Search icons (e.g. arrow, user, cart)…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="rounded-md border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400"
      />
      <div className="grid max-h-[420px] grid-cols-5 gap-2 overflow-y-auto rounded-md border border-gray-100 p-2 sm:grid-cols-6 md:grid-cols-8">
        {results.map((name) => {
          const ref: IconRef = { source: 'library', name }
          const isSelected = selected.some((r) => refsEqual(r, ref))
          return (
            <button
              key={name}
              title={name}
              onClick={() => toggleIcon(ref)}
              className={`flex flex-col items-center justify-center gap-1 rounded-md border p-2 transition-colors ${
                isSelected
                  ? 'border-gray-900 bg-gray-50'
                  : 'border-transparent hover:border-gray-200'
              }`}
            >
              <StyledIcon iconRef={ref} style={style} />
              <span className="w-full truncate text-center text-[10px] text-gray-500">
                {name}
              </span>
            </button>
          )
        })}
        {results.length === 0 && (
          <p className="col-span-full py-8 text-center text-sm text-gray-400">
            No icons match "{query}"
          </p>
        )}
      </div>
    </div>
  )
}
