import type { BrandStyle, CustomIcon, Shape } from '../types'

const GLYPH_SPACE = 24 // custom icons are authored on a 24x24 grid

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

/** Renders a custom icon through the brand style engine, producing a self-contained SVG string. */
export function buildIconSVG(icon: CustomIcon, style: BrandStyle): string {
  const edge = icon.sharpCorners ? SHARP_EDGES : ROUNDED_EDGES
  const contentSize = style.boxSize - style.padding * 2
  const scale = contentSize / GLYPH_SPACE

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${style.boxSize}" height="${style.boxSize}" viewBox="0 0 ${style.boxSize} ${style.boxSize}">`,
    backgroundMarkup(style),
    `<g transform="translate(${style.padding}, ${style.padding}) scale(${scale})" fill="none" stroke="${style.color}" stroke-width="${style.strokeWidth}" stroke-linecap="${edge.linecap}" stroke-linejoin="${edge.linejoin}">`,
    icon.shapes.map(shapeMarkup).join(''),
    `</g>`,
    `</svg>`,
  ].join('')
}
