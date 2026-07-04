import { useMemo } from 'react'
import type { BrandStyle, IconRef } from '../types'
import { buildIconSVG } from '../lib/renderIcon'
import { useBrandStore } from '../store/useBrandStore'

interface Props {
  iconRef: IconRef
  style: BrandStyle
}

export function StyledIcon({ iconRef, style }: Props) {
  const customIcons = useBrandStore((s) => s.customIcons)
  const svg = useMemo(
    () => buildIconSVG(iconRef, style, customIcons),
    [iconRef, style, customIcons],
  )
  return <div className="inline-block" dangerouslySetInnerHTML={{ __html: svg }} />
}
