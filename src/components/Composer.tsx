import { useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { useBrandStore } from '../store/useBrandStore'
import type { Shape } from '../types'

const GRID = 24
const CANVAS_PX = 320

type Tool = 'line' | 'rect' | 'circle' | 'erase'

const tools: { value: Tool; label: string }[] = [
  { value: 'line', label: 'Line' },
  { value: 'rect', label: 'Rect' },
  { value: 'circle', label: 'Circle' },
  { value: 'erase', label: 'Erase' },
]

function toGridPoint(e: ReactPointerEvent<SVGSVGElement>): { x: number; y: number } {
  const rect = e.currentTarget.getBoundingClientRect()
  const x = Math.round(((e.clientX - rect.left) / rect.width) * GRID)
  const y = Math.round(((e.clientY - rect.top) / rect.height) * GRID)
  return { x: Math.min(GRID, Math.max(0, x)), y: Math.min(GRID, Math.max(0, y)) }
}

function shapeFrom(tool: Tool, a: { x: number; y: number }, b: { x: number; y: number }): Shape {
  if (tool === 'rect') {
    return {
      kind: 'rect',
      x: Math.min(a.x, b.x),
      y: Math.min(a.y, b.y),
      w: Math.abs(b.x - a.x),
      h: Math.abs(b.y - a.y),
      rx: 0,
    }
  }
  if (tool === 'circle') {
    return { kind: 'circle', cx: a.x, cy: a.y, r: Math.round(Math.hypot(b.x - a.x, b.y - a.y)) }
  }
  return { kind: 'line', x1: a.x, y1: a.y, x2: b.x, y2: b.y }
}

function isValidShape(s: Shape): boolean {
  if (s.kind === 'rect') return s.w > 0 && s.h > 0
  if (s.kind === 'circle') return s.r > 0
  return s.x1 !== s.x2 || s.y1 !== s.y2
}

function translateShape(shape: Shape, dx: number, dy: number): Shape {
  if (shape.kind === 'line') return { ...shape, x1: shape.x1 + dx, y1: shape.y1 + dy, x2: shape.x2 + dx, y2: shape.y2 + dy }
  if (shape.kind === 'rect') return { ...shape, x: shape.x + dx, y: shape.y + dy }
  return { ...shape, cx: shape.cx + dx, cy: shape.cy + dy }
}

interface ShapeElStyle {
  fill: string
  stroke: string
  strokeWidth: number
  strokeLinecap: 'round' | 'butt'
  strokeLinejoin: 'round' | 'miter'
  strokeDasharray?: string
  pointerEvents?: 'none' | 'stroke'
  onClick?: () => void
  onDoubleClick?: () => void
  style?: React.CSSProperties
}

function ShapeEl({ shape, ...rest }: { shape: Shape } & ShapeElStyle) {
  if (shape.kind === 'line')
    return <line x1={shape.x1} y1={shape.y1} x2={shape.x2} y2={shape.y2} {...rest} />
  if (shape.kind === 'rect')
    return <rect x={shape.x} y={shape.y} width={shape.w} height={shape.h} rx={shape.rx} {...rest} />
  return <circle cx={shape.cx} cy={shape.cy} r={shape.r} {...rest} />
}

export function Composer() {
  const { addCustomIcon, customIcons, removeCustomIcon } = useBrandStore()
  const [tool, setTool] = useState<Tool>('line')
  const [shapes, setShapes] = useState<Shape[]>([])
  const [draft, setDraft] = useState<Shape | null>(null)
  const [name, setName] = useState('')
  const [sharpCorners, setSharpCorners] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const startRef = useRef<{ x: number; y: number } | null>(null)
  const moveStartRef = useRef<{ x: number; y: number } | null>(null)
  const moveOriginRef = useRef<Shape | null>(null)

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setSelectedIndex(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  function handlePointerDown(e: ReactPointerEvent<SVGSVGElement>) {
    const p = toGridPoint(e)
    if (selectedIndex !== null) {
      moveStartRef.current = p
      moveOriginRef.current = shapes[selectedIndex]
      return
    }
    if (tool === 'erase') return
    startRef.current = p
    setDraft(shapeFrom(tool, p, p))
  }

  function handlePointerMove(e: ReactPointerEvent<SVGSVGElement>) {
    const p = toGridPoint(e)
    if (selectedIndex !== null && moveStartRef.current && moveOriginRef.current) {
      const dx = p.x - moveStartRef.current.x
      const dy = p.y - moveStartRef.current.y
      const moved = translateShape(moveOriginRef.current, dx, dy)
      setShapes((s) => s.map((sh, i) => (i === selectedIndex ? moved : sh)))
      return
    }
    if (!startRef.current) return
    setDraft(shapeFrom(tool, startRef.current, p))
  }

  function handlePointerUp() {
    if (selectedIndex !== null) {
      moveStartRef.current = null
      moveOriginRef.current = null
      return
    }
    if (draft && isValidShape(draft)) setShapes((s) => [...s, draft])
    setDraft(null)
    startRef.current = null
  }

  function selectTool(next: Tool) {
    setTool(next)
    setSelectedIndex(null)
  }

  function handleSave() {
    if (!name.trim() || shapes.length === 0) return
    addCustomIcon(name.trim(), shapes, sharpCorners)
    setShapes([])
    setName('')
    setSelectedIndex(null)
  }

  const edgeProps = sharpCorners
    ? { strokeLinecap: 'butt' as const, strokeLinejoin: 'miter' as const }
    : { strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-900">Custom icon composer</h2>
        <span className="text-xs text-gray-400">draws on the same 24×24 grid as the library</span>
      </div>

      <div className="flex flex-wrap items-start gap-6">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap gap-1.5">
            {tools.map((t) => (
              <button
                key={t.value}
                onClick={() => selectTool(t.value)}
                className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  tool === t.value && selectedIndex === null
                    ? 'border-gray-900 bg-gray-900 text-white'
                    : 'border-gray-200 text-gray-600 hover:border-gray-400'
                }`}
              >
                {t.label}
              </button>
            ))}
            <button
              onClick={() => {
                setShapes([])
                setSelectedIndex(null)
              }}
              disabled={shapes.length === 0}
              className="rounded-md border border-gray-200 px-2.5 py-1.5 text-xs font-medium text-gray-600 hover:border-gray-400 disabled:opacity-40"
            >
              Clear
            </button>
            <label className="ml-2 flex items-center gap-1.5 text-xs text-gray-600">
              <input
                type="checkbox"
                checked={!sharpCorners}
                onChange={(e) => setSharpCorners(!e.target.checked)}
              />
              Rounded edges
            </label>
          </div>

          {selectedIndex !== null && (
            <p className="text-xs text-indigo-600">
              Shape selected — drag to move, double-click again or press Esc to deselect.
            </p>
          )}

          <svg
            width={CANVAS_PX}
            height={CANVAS_PX}
            viewBox={`0 0 ${GRID} ${GRID}`}
            className="touch-none rounded-md border border-gray-200 bg-white"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
          >
            <defs>
              <pattern id="composer-grid" width="1" height="1" patternUnits="userSpaceOnUse">
                <path d="M 1 0 L 0 0 0 1" fill="none" stroke="#f1f5f9" strokeWidth={0.06} />
              </pattern>
            </defs>
            <rect width={GRID} height={GRID} fill="url(#composer-grid)" />
            {shapes.map((shape, i) => (
              <ShapeEl
                key={i}
                shape={shape}
                fill="none"
                stroke={i === selectedIndex ? '#4f46e5' : '#111827'}
                strokeWidth={1.25}
                {...edgeProps}
                onClick={tool === 'erase' ? () => setShapes((s) => s.filter((_, j) => j !== i)) : undefined}
                onDoubleClick={
                  tool !== 'erase'
                    ? () => setSelectedIndex((cur) => (cur === i ? null : i))
                    : undefined
                }
                style={{ cursor: tool === 'erase' ? 'pointer' : selectedIndex !== null ? 'move' : 'pointer' }}
                pointerEvents="stroke"
              />
            ))}
            {draft && (
              <ShapeEl
                shape={draft}
                fill="none"
                stroke="#6366f1"
                strokeWidth={1.25}
                {...edgeProps}
                strokeDasharray="1.5,1"
                pointerEvents="none"
              />
            )}
          </svg>
        </div>

        <div className="flex min-w-[200px] flex-1 flex-col gap-3">
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="text-gray-600">Icon name</span>
            <div className="flex gap-2">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. brand-mark"
                className="flex-1 rounded-md border border-gray-200 px-2 py-1.5 text-sm outline-none focus:border-gray-400"
              />
              <button
                onClick={handleSave}
                disabled={!name.trim() || shapes.length === 0}
                className="rounded-md bg-gray-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-gray-700 disabled:opacity-40"
              >
                Save to kit
              </button>
            </div>
          </label>

          {customIcons.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <span className="text-xs text-gray-500">Saved custom icons</span>
              <ul className="flex flex-col gap-1">
                {customIcons.map((c) => (
                  <li
                    key={c.id}
                    className="flex items-center justify-between rounded-md border border-gray-100 px-2 py-1 text-xs text-gray-600"
                  >
                    {c.name}
                    <button
                      onClick={() => removeCustomIcon(c.id)}
                      className="text-gray-400 hover:text-red-600"
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
