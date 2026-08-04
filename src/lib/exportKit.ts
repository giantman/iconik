import JSZip from 'jszip'
import type { BrandStyle, CustomIcon } from '../types'
import { buildIconSVG } from './renderIcon'

function toFileName(label: string): string {
  return label
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .concat('.svg')
}

export function downloadSingleIcon(icon: CustomIcon, style: BrandStyle) {
  const svg = buildIconSVG(icon, style)
  triggerDownload(toFileName(icon.name), svg, 'image/svg+xml')
}

export async function downloadIconKit(icons: CustomIcon[], style: BrandStyle) {
  const zip = new JSZip()
  for (const icon of icons) {
    zip.file(toFileName(icon.name), buildIconSVG(icon, style))
  }
  const blob = await zip.generateAsync({ type: 'blob' })
  triggerDownload('icon-kit.zip', blob)
}

function triggerDownload(filename: string, content: string | Blob, mime?: string) {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
