import JSZip from 'jszip'
import type { BrandStyle, CustomIcon, IconRef } from '../types'
import { buildIconSVG } from './renderIcon'

function toFileName(label: string): string {
  return label
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .concat('.svg')
}

export function refLabel(ref: IconRef, customIcons: CustomIcon[]): string {
  if (ref.source === 'library') return ref.name
  return customIcons.find((c) => c.id === ref.id)?.name ?? 'custom-icon'
}

export function downloadSingleIcon(ref: IconRef, style: BrandStyle, customIcons: CustomIcon[]) {
  const svg = buildIconSVG(ref, style, customIcons)
  triggerDownload(toFileName(refLabel(ref, customIcons)), svg, 'image/svg+xml')
}

export async function downloadIconKit(refs: IconRef[], style: BrandStyle, customIcons: CustomIcon[]) {
  const zip = new JSZip()
  for (const ref of refs) {
    zip.file(toFileName(refLabel(ref, customIcons)), buildIconSVG(ref, style, customIcons))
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
