import { useBrandStore } from '../store/useBrandStore'
import type { BackgroundShape } from '../types'

const boxSizes = [16, 24, 32, 48, 64]
const backgrounds: { value: BackgroundShape; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'circle', label: 'Circle' },
  { value: 'square', label: 'Rounded square' },
]

export function StyleControls() {
  const { style, setStyle, resetStyle } = useBrandStore()

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-900">Brand style</h2>
        <button
          onClick={resetStyle}
          className="text-xs text-gray-500 hover:text-gray-800"
        >
          Reset
        </button>
      </div>

      <label className="flex flex-col gap-1.5 text-sm">
        <span className="text-gray-600">Grid size</span>
        <div className="flex gap-1.5">
          {boxSizes.map((size) => (
            <button
              key={size}
              onClick={() => setStyle({ boxSize: size })}
              className={`flex-1 rounded-md border px-2 py-1.5 text-xs font-medium transition-colors ${
                style.boxSize === size
                  ? 'border-gray-900 bg-gray-900 text-white'
                  : 'border-gray-200 text-gray-600 hover:border-gray-400'
              }`}
            >
              {size}
            </button>
          ))}
        </div>
      </label>

      <label className="flex flex-col gap-1.5 text-sm">
        <span className="text-gray-600">Stroke width: {style.strokeWidth}</span>
        <input
          type="range"
          min={0.5}
          max={4}
          step={0.25}
          value={style.strokeWidth}
          onChange={(e) => setStyle({ strokeWidth: Number(e.target.value) })}
        />
      </label>

      <label className="flex flex-col gap-1.5 text-sm">
        <span className="text-gray-600">Padding: {style.padding}px</span>
        <input
          type="range"
          min={0}
          max={Math.floor(style.boxSize / 2) - 1}
          step={1}
          value={style.padding}
          onChange={(e) => setStyle({ padding: Number(e.target.value) })}
        />
      </label>

      <label className="flex flex-col gap-1.5 text-sm">
        <span className="text-gray-600">Color</span>
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={style.color}
            onChange={(e) => setStyle({ color: e.target.value })}
            className="h-8 w-8 cursor-pointer rounded border border-gray-200"
          />
          <input
            type="text"
            value={style.color}
            onChange={(e) => setStyle({ color: e.target.value })}
            className="flex-1 rounded-md border border-gray-200 px-2 py-1 text-xs"
          />
        </div>
      </label>

      <div className="flex flex-col gap-1.5 text-sm">
        <span className="text-gray-600">Background badge</span>
        <div className="flex gap-1.5">
          {backgrounds.map((bg) => (
            <button
              key={bg.value}
              onClick={() => setStyle({ background: bg.value })}
              className={`flex-1 rounded-md border px-2 py-1.5 text-xs font-medium transition-colors ${
                style.background === bg.value
                  ? 'border-gray-900 bg-gray-900 text-white'
                  : 'border-gray-200 text-gray-600 hover:border-gray-400'
              }`}
            >
              {bg.label}
            </button>
          ))}
        </div>
      </div>

      {style.background !== 'none' && (
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="text-gray-600">Background color</span>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={style.backgroundColor}
              onChange={(e) => setStyle({ backgroundColor: e.target.value })}
              className="h-8 w-8 cursor-pointer rounded border border-gray-200"
            />
            <input
              type="text"
              value={style.backgroundColor}
              onChange={(e) => setStyle({ backgroundColor: e.target.value })}
              className="flex-1 rounded-md border border-gray-200 px-2 py-1 text-xs"
            />
          </div>
        </label>
      )}

      {style.background === 'square' && (
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="text-gray-600">Corner radius: {style.cornerRadius}px</span>
          <input
            type="range"
            min={0}
            max={Math.floor(style.boxSize / 2)}
            step={1}
            value={style.cornerRadius}
            onChange={(e) => setStyle({ cornerRadius: Number(e.target.value) })}
          />
        </label>
      )}
    </div>
  )
}
