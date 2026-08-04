import { useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { X } from 'lucide-react'
import { useActiveLibrary, useBrandStore } from '../store/useBrandStore'
import type { Shape } from '../types'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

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

type HandleId = 'line-1' | 'line-2' | 'rect-tl' | 'rect-tr' | 'rect-bl' | 'rect-br' | 'circle-r'

function getHandles(shape: Shape): { id: HandleId; x: number; y: number }[] {
  if (shape.kind === 'line')
    return [
      { id: 'line-1', x: shape.x1, y: shape.y1 },
      { id: 'line-2', x: shape.x2, y: shape.y2 },
    ]
  if (shape.kind === 'rect')
    return [
      { id: 'rect-tl', x: shape.x, y: shape.y },
      { id: 'rect-tr', x: shape.x + shape.w, y: shape.y },
      { id: 'rect-bl', x: shape.x, y: shape.y + shape.h },
      { id: 'rect-br', x: shape.x + shape.w, y: shape.y + shape.h },
    ]
  return [{ id: 'circle-r', x: shape.cx + shape.r, y: shape.cy }]
}

/** Reshapes a shape by dragging one of its handles to a new grid point. */
function resizeShape(shape: Shape, handleId: HandleId, p: { x: number; y: number }): Shape {
  if (shape.kind === 'line') {
    if (handleId === 'line-1') return { ...shape, x1: p.x, y1: p.y }
    return { ...shape, x2: p.x, y2: p.y }
  }
  if (shape.kind === 'rect') {
    let ox: number
    let oy: number
    if (handleId === 'rect-tl') {
      ox = shape.x + shape.w
      oy = shape.y + shape.h
    } else if (handleId === 'rect-tr') {
      ox = shape.x
      oy = shape.y + shape.h
    } else if (handleId === 'rect-bl') {
      ox = shape.x + shape.w
      oy = shape.y
    } else {
      ox = shape.x
      oy = shape.y
    }
    return {
      ...shape,
      x: Math.min(ox, p.x),
      y: Math.min(oy, p.y),
      w: Math.abs(ox - p.x),
      h: Math.abs(oy - p.y),
    }
  }
  return { ...shape, r: Math.max(1, Math.round(Math.hypot(p.x - shape.cx, p.y - shape.cy))) }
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
  const library = useActiveLibrary()
  const addCustomIcon = useBrandStore((s) => s.addCustomIcon)
  const removeCustomIcon = useBrandStore((s) => s.removeCustomIcon)
  const toggleIcon = useBrandStore((s) => s.toggleIcon)
  const [tool, setTool] = useState<Tool>('line')
  const [shapes, setShapes] = useState<Shape[]>([])
  const [draft, setDraft] = useState<Shape | null>(null)
  const [name, setName] = useState('')
  const [sharpCorners, setSharpCorners] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const startRef = useRef<{ x: number; y: number } | null>(null)
  const moveStartRef = useRef<{ x: number; y: number } | null>(null)
  const moveOriginRef = useRef<Shape | null>(null)
  const handleDragRef = useRef<HandleId | null>(null)
  const handleOriginRef = useRef<Shape | null>(null)

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setSelectedIndex(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  if (!library) return null
  const { customIcons, selected } = library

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
    if (selectedIndex !== null && handleDragRef.current && handleOriginRef.current) {
      const resized = resizeShape(handleOriginRef.current, handleDragRef.current, p)
      setShapes((s) => s.map((sh, i) => (i === selectedIndex ? resized : sh)))
      return
    }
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
    if (handleDragRef.current) {
      handleDragRef.current = null
      handleOriginRef.current = null
      return
    }
    if (selectedIndex !== null) {
      moveStartRef.current = null
      moveOriginRef.current = null
      return
    }
    if (draft && isValidShape(draft)) setShapes((s) => [...s, draft])
    setDraft(null)
    startRef.current = null
  }

  function handleHandlePointerDown(e: ReactPointerEvent<SVGCircleElement>, handleId: HandleId) {
    if (selectedIndex === null) return
    e.stopPropagation()
    handleDragRef.current = handleId
    handleOriginRef.current = shapes[selectedIndex]
  }

  function selectTool(next: Tool) {
    setTool(next)
    setSelectedIndex(null)
  }

  function updateSelectedRadius(rx: number) {
    if (selectedIndex === null) return
    setShapes((s) => s.map((sh, i) => (i === selectedIndex && sh.kind === 'rect' ? { ...sh, rx } : sh)))
  }

  const selectedShape = selectedIndex !== null ? shapes[selectedIndex] : null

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
    <Card>
      <CardHeader>
        <CardTitle>Custom icon composer</CardTitle>
        <CardAction>
          <span className="text-xs text-muted-foreground">draws icons on a shared 24×24 grid</span>
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-wrap items-start gap-6">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <ToggleGroup
              variant="outline"
              value={(selectedIndex === null ? [tool] : []) as Tool[]}
              onValueChange={(value) => {
                if (value[0]) selectTool(value[0])
              }}
            >
              {tools.map((t) => (
                <ToggleGroupItem key={t.value} value={t.value}>
                  {t.label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            <Button
              variant="outline"
              onClick={() => {
                setShapes([])
                setSelectedIndex(null)
              }}
              disabled={shapes.length === 0}
            >
              Clear
            </Button>
            <Label className="ml-2 font-normal text-muted-foreground">
              <Checkbox
                checked={!sharpCorners}
                onCheckedChange={(checked) => setSharpCorners(!checked)}
              />
              Rounded edges
            </Label>
          </div>

          {selectedIndex !== null && (
            <p className="text-xs text-primary">
              Shape selected — drag the body to move it, drag a handle to reshape it. Double-click
              again or press Esc to deselect.
            </p>
          )}

          <svg
            width={CANVAS_PX}
            height={CANVAS_PX}
            viewBox={`0 0 ${GRID} ${GRID}`}
            className="touch-none rounded-md border border-border bg-background"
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
            {selectedShape &&
              getHandles(selectedShape).map((h) => (
                <circle
                  key={h.id}
                  cx={h.x}
                  cy={h.y}
                  r={0.6}
                  fill="#ffffff"
                  stroke="#4f46e5"
                  strokeWidth={0.3}
                  style={{ cursor: 'pointer' }}
                  onPointerDown={(e) => handleHandlePointerDown(e, h.id)}
                />
              ))}
          </svg>
        </div>

        <div className="flex min-w-[200px] flex-1 flex-col gap-3">
          {selectedShape && selectedShape.kind === 'rect' && (
            <div className="flex flex-col gap-1.5 text-sm">
              <Label>Corner radius: {selectedShape.rx}px</Label>
              <Slider
                min={0}
                max={Math.floor(Math.min(selectedShape.w, selectedShape.h) / 2)}
                step={1}
                value={[selectedShape.rx]}
                onValueChange={(value) => updateSelectedRadius(value[0])}
              />
            </div>
          )}

          <div className="flex flex-col gap-1.5 text-sm">
            <Label htmlFor="icon-name">Icon name</Label>
            <div className="flex gap-2">
              <Input
                id="icon-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. brand-mark"
                className="flex-1"
              />
              <Button onClick={handleSave} disabled={!name.trim() || shapes.length === 0}>
                Save to kit
              </Button>
            </div>
          </div>

          {customIcons.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <span className="text-xs text-muted-foreground">Saved custom icons</span>
              <ul className="flex flex-col gap-1">
                {customIcons.map((c) => {
                  const inKit = selected.includes(c.id)
                  return (
                    <li
                      key={c.id}
                      className="flex items-center justify-between gap-2 rounded-md border border-border px-2 py-1 text-xs text-muted-foreground"
                    >
                      <span className="truncate">{c.name}</span>
                      <div className="flex shrink-0 items-center gap-2">
                        <Button
                          variant={inKit ? 'default' : 'outline'}
                          size="xs"
                          onClick={() => toggleIcon(c.id)}
                        >
                          {inKit ? 'In kit' : 'Add to kit'}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => removeCustomIcon(c.id)}
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <X />
                        </Button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
