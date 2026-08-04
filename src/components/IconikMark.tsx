interface IconikMarkProps {
  className?: string
  /** Opacity applied to the mark's pixels; the cutout squares always mask through to the page background. */
  opacity?: number
}

/** The Iconik pixel-grid logo mark. Colored pixels use `currentColor`; the internal cutouts mask through to `--background` to keep overlapping pixels from double-darkening. */
export function IconikMark({ className, opacity = 1 }: IconikMarkProps) {
  return (
    <svg viewBox="0 0 1632 195" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
      <rect x="911.972" width="25.078" height="195" fill="currentColor" fillOpacity={opacity} />
      <rect x="1079.8" width="25.078" height="195" fill="currentColor" fillOpacity={opacity} />
      <rect x="434.043" width="24.1337" height="144.681" transform="rotate(90 434.043 0)" fill="currentColor" fillOpacity={opacity} />
      <rect x="1531.69" width="24.1337" height="144.681" transform="rotate(90 1531.69 0)" fill="currentColor" fillOpacity={opacity} />
      <rect x="144.681" width="24.1337" height="144.681" transform="rotate(90 144.681 0)" fill="currentColor" fillOpacity={opacity} />
      <rect x="1296.34" width="24.1337" height="144.681" transform="rotate(90 1296.34 0)" fill="currentColor" fillOpacity={opacity} />
      <rect x="144.681" y="167.97" width="24.1337" height="144.681" transform="rotate(90 144.681 167.97)" fill="currentColor" fillOpacity={opacity} />
      <rect x="1296.34" y="167.97" width="24.1337" height="144.681" transform="rotate(90 1296.34 167.97)" fill="currentColor" fillOpacity={opacity} />
      <rect x="771.631" width="24.1337" height="144.681" transform="rotate(90 771.631 0)" fill="currentColor" fillOpacity={opacity} />
      <rect x="434.043" y="169.901" width="24.1337" height="144.681" transform="rotate(90 434.043 169.901)" fill="currentColor" fillOpacity={opacity} />
      <rect x="1531.69" y="169.901" width="24.1337" height="144.681" transform="rotate(90 1531.69 169.901)" fill="currentColor" fillOpacity={opacity} />
      <rect x="1604.99" y="169.901" width="24.1337" height="24.1135" transform="rotate(90 1604.99 169.901)" fill="currentColor" fillOpacity={opacity} />
      <rect x="1531.69" y="96.5347" width="24.1337" height="24.1135" transform="rotate(90 1531.69 96.5347)" fill="currentColor" fillOpacity={opacity} />
      <rect x="771.631" y="169.901" width="24.1337" height="144.681" transform="rotate(90 771.631 169.901)" fill="currentColor" fillOpacity={opacity} />
      <rect x="578.723" y="23.1683" width="48.227" height="144.802" fill="currentColor" fillOpacity={opacity} />
      <rect x="241.135" y="23.1683" width="48.227" height="144.802" fill="currentColor" fillOpacity={opacity} />
      <rect x="1338.78" y="23.1683" width="48.227" height="144.802" fill="currentColor" fillOpacity={opacity} />
      <rect x="48.227" y="23.1683" width="48.227" height="144.802" fill="currentColor" fillOpacity={opacity} />
      <rect x="1199.89" y="23.1683" width="48.227" height="144.802" fill="currentColor" fillOpacity={opacity} />
      <rect x="819.858" y="167.97" width="48.227" height="144.802" transform="rotate(-180 819.858 167.97)" fill="currentColor" fillOpacity={opacity} />
      <rect x="935.603" y="23.1683" width="48.227" height="48.2673" fill="currentColor" fillOpacity={opacity} />
      <rect x="434.043" y="23.1683" width="48.227" height="48.2673" fill="currentColor" fillOpacity={opacity} />
      <rect x="1531.69" y="23.1683" width="48.227" height="48.2673" fill="currentColor" fillOpacity={opacity} />
      <rect x="434.043" y="119.703" width="48.227" height="48.2673" fill="currentColor" fillOpacity={opacity} />
      <rect x="1531.69" y="119.703" width="48.227" height="48.2673" fill="currentColor" fillOpacity={opacity} />
      <rect x="530.496" y="71.4357" width="48.227" height="48.2673" fill="currentColor" fillOpacity={opacity} />
      <rect x="192.908" y="71.4357" width="48.227" height="48.2673" fill="currentColor" fillOpacity={opacity} />
      <rect x="1290.55" y="71.4357" width="48.227" height="48.2673" fill="currentColor" fillOpacity={opacity} />
      <rect x="1583.77" y="71.4357" width="48.227" height="48.2673" fill="currentColor" fillOpacity={opacity} />
      <rect x="96.4539" y="71.4357" width="48.227" height="48.2673" fill="currentColor" fillOpacity={opacity} />
      <rect x="1151.66" y="71.4357" width="48.227" height="48.2673" fill="currentColor" fillOpacity={opacity} />
      <rect x="868.085" y="119.703" width="48.227" height="48.2673" transform="rotate(-180 868.085 119.703)" fill="currentColor" fillOpacity={opacity} />
      <rect x="578.723" y="71.4357" width="48.227" height="48.2673" fill="var(--background)" />
      <rect x="241.135" y="71.4357" width="48.227" height="48.2673" fill="var(--background)" />
      <rect x="1338.78" y="71.4357" width="48.227" height="48.2673" fill="var(--background)" />
      <rect x="48.227" y="71.4357" width="48.227" height="48.2673" fill="var(--background)" />
      <rect x="1199.89" y="71.4357" width="48.227" height="48.2673" fill="var(--background)" />
      <rect x="819.858" y="119.703" width="48.227" height="48.2673" transform="rotate(-180 819.858 119.703)" fill="var(--background)" />
      <rect x="983.83" y="71.4357" width="24.1135" height="24.1337" fill="currentColor" fillOpacity={opacity} />
      <rect x="1005.05" y="96.5347" width="24.1135" height="24.1337" fill="currentColor" fillOpacity={opacity} />
      <rect x="1032.06" y="119.703" width="48.227" height="48.2673" fill="currentColor" fillOpacity={opacity} />
    </svg>
  )
}
