import { useBrandStore } from '../store/useBrandStore'
import { StyledIcon } from './StyledIcon'
import { downloadIconKit, downloadSingleIcon, refLabel } from '../lib/exportKit'
import { refKey } from '../types'

export function PreviewGrid() {
  const { style, selected, customIcons, removeIcon, clearSelected } = useBrandStore()

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-900">Your icon kit</h2>
        {selected.length > 0 && (
          <div className="flex gap-3">
            <button
              onClick={clearSelected}
              className="text-xs text-gray-500 hover:text-gray-800"
            >
              Clear all
            </button>
            <button
              onClick={() => downloadIconKit(selected, style, customIcons)}
              className="rounded-md bg-gray-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-gray-700"
            >
              Export kit (.zip)
            </button>
          </div>
        )}
      </div>

      {selected.length === 0 ? (
        <div className="flex h-40 items-center justify-center rounded-md border border-dashed border-gray-200 text-sm text-gray-400">
          Select icons from the library, or build one in the composer, to start your kit
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-6 md:grid-cols-8">
          {selected.map((ref) => (
            <div
              key={refKey(ref)}
              className="group relative flex flex-col items-center gap-1 rounded-md border border-gray-100 p-2"
            >
              <StyledIcon iconRef={ref} style={style} />
              <span className="w-full truncate text-center text-[10px] text-gray-500">
                {refLabel(ref, customIcons)}
              </span>
              <div className="absolute inset-x-0 top-0 flex justify-between p-1 opacity-0 transition-opacity group-hover:opacity-100">
                <button
                  title="Download SVG"
                  onClick={() => downloadSingleIcon(ref, style, customIcons)}
                  className="rounded bg-white/90 px-1 text-[10px] text-gray-600 shadow-sm hover:text-gray-900"
                >
                  ↓
                </button>
                <button
                  title="Remove"
                  onClick={() => removeIcon(ref)}
                  className="rounded bg-white/90 px-1 text-[10px] text-gray-600 shadow-sm hover:text-red-600"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
