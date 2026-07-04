export type BackgroundShape = 'none' | 'circle' | 'square'

export interface BrandStyle {
  /** Overall exported icon box, in px (also used as the SVG viewBox size). */
  boxSize: number
  /** Stroke width in the icon's native 24x24 coordinate space. */
  strokeWidth: number
  /** Icon stroke/fill color. */
  color: string
  /** Padding between the box edge and the icon glyph, in px (box space). */
  padding: number
  /** Optional badge behind the glyph. */
  background: BackgroundShape
  backgroundColor: string
  /** Corner radius for a 'square' background, in px (box space). */
  cornerRadius: number
}

export const DEFAULT_BRAND_STYLE: BrandStyle = {
  boxSize: 32,
  strokeWidth: 2,
  color: '#111827',
  padding: 4,
  background: 'none',
  backgroundColor: '#EEF2FF',
  cornerRadius: 8,
}

/** Primitive shapes are authored on the same 24x24 grid lucide icons use. */
export interface ShapeLine {
  kind: 'line'
  x1: number
  y1: number
  x2: number
  y2: number
}
export interface ShapeRect {
  kind: 'rect'
  x: number
  y: number
  w: number
  h: number
  rx: number
}
export interface ShapeCircle {
  kind: 'circle'
  cx: number
  cy: number
  r: number
}
export type Shape = ShapeLine | ShapeRect | ShapeCircle

export interface CustomIcon {
  id: string
  name: string
  shapes: Shape[]
  /** When true, exported strokes use butt caps / miter joins instead of the default rounded ones. */
  sharpCorners: boolean
}

export type IconRef = { source: 'library'; name: string } | { source: 'custom'; id: string }

export function refKey(ref: IconRef): string {
  return ref.source === 'library' ? `library:${ref.name}` : `custom:${ref.id}`
}

export function refsEqual(a: IconRef, b: IconRef): boolean {
  return refKey(a) === refKey(b)
}
