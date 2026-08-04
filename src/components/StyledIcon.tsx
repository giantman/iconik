import { useMemo } from 'react'
import type { BrandStyle, CustomIcon } from '../types'
import { buildIconSVG } from '../lib/renderIcon'

interface Props {
  icon: CustomIcon
  style: BrandStyle
}

export function StyledIcon({ icon, style }: Props) {
  const svg = useMemo(() => buildIconSVG(icon, style), [icon, style])
  return <div className="inline-block" dangerouslySetInnerHTML={{ __html: svg }} />
}
