import { icons } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export type IconName = keyof typeof icons

export const iconNames = Object.keys(icons) as IconName[]

export function getIcon(name: IconName): LucideIcon {
  return icons[name]
}

export function searchIcons(query: string, limit = 200): IconName[] {
  const q = query.trim().toLowerCase()
  if (!q) return iconNames.slice(0, limit)
  return iconNames.filter((name) => name.toLowerCase().includes(q)).slice(0, limit)
}
