import { useState } from 'react'
import { Download, X } from 'lucide-react'
import { useActiveLibrary, useBrandStore } from '../store/useBrandStore'
import { StyledIcon } from './StyledIcon'
import { downloadIconKit, downloadSingleIcon } from '../lib/exportKit'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function PreviewGrid() {
  const library = useActiveLibrary()
  const removeIcon = useBrandStore((s) => s.removeIcon)
  const clearSelected = useBrandStore((s) => s.clearSelected)
  const [open, setOpen] = useState(true)

  if (!library) return null

  const { style, selected, customIcons } = library
  const selectedIcons = customIcons.filter((c) => selected.includes(c.id))

  if (!open) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Your icon kit</CardTitle>
          <CardAction>
            <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
              Show
            </Button>
          </CardAction>
        </CardHeader>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your icon kit</CardTitle>
        <CardAction className="flex items-center gap-3">
          {selectedIcons.length > 0 && (
            <>
              <Button variant="ghost" size="sm" onClick={clearSelected}>
                Clear all
              </Button>
              <Button size="sm" onClick={() => downloadIconKit(selectedIcons, style)}>
                Export kit (.zip)
              </Button>
            </>
          )}
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={() => setOpen(false)}
            aria-label="Dismiss icon kit panel"
          >
            <X />
          </Button>
        </CardAction>
      </CardHeader>

      <CardContent>
        {selectedIcons.length === 0 ? (
          <div className="flex h-40 items-center justify-center rounded-md border border-dashed border-border text-sm text-muted-foreground">
            Build an icon in the composer to start your kit
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-3 sm:grid-cols-6 md:grid-cols-8">
            {selectedIcons.map((icon) => (
              <div
                key={icon.id}
                className="group relative flex flex-col items-center gap-1 rounded-md border border-border p-2"
              >
                <StyledIcon icon={icon} style={style} />
                <span className="w-full truncate text-center text-[10px] text-muted-foreground">
                  {icon.name}
                </span>
                <div className="absolute inset-x-0 top-0 flex justify-between p-1 opacity-0 transition-opacity group-hover:opacity-100">
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    title="Download SVG"
                    onClick={() => downloadSingleIcon(icon, style)}
                    className="bg-background/90 shadow-sm"
                  >
                    <Download />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    title="Remove"
                    onClick={() => removeIcon(icon.id)}
                    className="bg-background/90 text-muted-foreground shadow-sm hover:text-destructive"
                  >
                    <X />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
