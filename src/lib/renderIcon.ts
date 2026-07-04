import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import type { BrandStyle, CustomIcon, IconRef, Shape } from '../types'
import { getIcon, type IconName } from './iconRegistry'

const GLYPH_SPACE = 24 // both lucide icons and the custom composer share this grid

function extractInnerMarkup(svgString: string): string {
  const doc = new DOMParser().parseFromString(svgString, 'image/svg+xml')
  const svg = doc.documentElement
  return Array.from(svg.childNodes)
    .map((node) => (node as Element).outerHTML ?? '')
    .join('')
    .replace(/ xmlns="http:\/\/www\.w3\.org\/2000\/svg"/g, '')
}

function lucideGlyphMarkup(name: IconName): string {
  const Icon = getIcon(name)
  const rawSvg = renderToStaticMarkup(createElement(Icon))
  return extractInnerMarkup(rawSvg)
}

function shapeMarkup(shape: Shape): string {
  switch (shape.kind) {
    case 'line':
      return `<line x1="${shape.x1}" y1="${shape.y1}" x2="${shape.x2}" y2="${shape.y2}"/>`
    case 'rect':
      return `<rect x="${shape.x}" y="${shape.y}" width="${shape.w}" height="${shape.h}" rx="${shape.rx}"/>`
    case 'circle':
      return `<circle cx="${shape.cx}" cy="${shape.cy}" r="${shape.r}"/>`
  }
}

function customGlyphMarkup(shapes: Shape[]): string {
  return shapes.map(shapeMarkup).join('')
}

export function glyphMarkupForRef(ref: IconRef, customIcons: CustomIcon[]): string {
  if (ref.source === 'library') return lucideGlyphMarkup(ref.name as IconName)
  const custom = customIcons.find((c) => c.id === ref.id)
  return custom ? customGlyphMarkup(custom.shapes) : ''
}

function backgroundMarkup(style: BrandStyle): string {
  const { boxSize, background, backgroundColor, cornerRadius } = style
  if (background === 'circle') {
    const r = boxSize / 2
    return `<circle cx="${r}" cy="${r}" r="${r}" fill="${backgroundColor}" />`
  }
  if (background === 'square') {
    return `<rect x="0" y="0" width="${boxSize}" height="${boxSize}" rx="${cornerRadius}" ry="${cornerRadius}" fill="${backgroundColor}" />`
  }
  return ''
}

interface EdgeStyle {
  linecap: 'round' | 'butt'
  linejoin: 'round' | 'miter'
}

const ROUNDED_EDGES: EdgeStyle = { linecap: 'round', linejoin: 'round' }
const SHARP_EDGES: EdgeStyle = { linecap: 'butt', linejoin: 'miter' }

/** Wraps raw 24x24-space glyph markup with the shared brand box: background, padding, stroke. */
function wrapGlyph(glyphMarkup: string, style: BrandStyle, edge: EdgeStyle = ROUNDED_EDGES): string {
  const contentSize = style.boxSize - style.padding * 2
  const scale = contentSize / GLYPH_SPACE

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${style.boxSize}" height="${style.boxSize}" viewBox="0 0 ${style.boxSize} ${style.boxSize}">`,
    backgroundMarkup(style),
    `<g transform="translate(${style.padding}, ${style.padding}) scale(${scale})" fill="none" stroke="${style.color}" stroke-width="${style.strokeWidth}" stroke-linecap="${edge.linecap}" stroke-linejoin="${edge.linejoin}">`,
    glyphMarkup,
    `</g>`,
    `</svg>`,
  ].join('')
}

/** Renders any icon (library or custom) through the brand style engine, producing a self-contained SVG string. */
export function buildIconSVG(ref: IconRef, style: BrandStyle, customIcons: CustomIcon[] = []): string {
  const glyphMarkup = glyphMarkupForRef(ref, customIcons)
  if (ref.source === 'custom') {
    const custom = customIcons.find((c) => c.id === ref.id)
    if (custom?.sharpCorners) return wrapGlyph(glyphMarkup, style, SHARP_EDGES)
  }
  return wrapGlyph(glyphMarkup, style)
}
