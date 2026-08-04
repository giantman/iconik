import { useState } from 'react'
import { X } from 'lucide-react'
import { useActiveLibrary, useBrandStore } from '../store/useBrandStore'
import type { BackgroundShape } from '../types'
import { Button } from '@/components/ui/button'
import { ButtonGroup } from '@/components/ui/button-group'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Slider } from '@/components/ui/slider'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

const boxSizes = [16, 24, 32, 48, 64]
const backgrounds: { value: BackgroundShape; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'circle', label: 'Circle' },
  { value: 'square', label: 'Rounded square' },
]

export function StyleControls() {
  const library = useActiveLibrary()
  const setStyle = useBrandStore((s) => s.setStyle)
  const resetStyle = useBrandStore((s) => s.resetStyle)
  const [open, setOpen] = useState(true)

  if (!library) return null

  const { style } = library

  if (!open) {
    return (
      <Card className="h-full w-full">
        <CardHeader>
          <CardTitle>Brand style</CardTitle>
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
    <Card className="h-full w-full">
      <CardHeader>
        <CardTitle>Brand style</CardTitle>
        <CardAction className="flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={resetStyle}>
            Reset
          </Button>
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={() => setOpen(false)}
            aria-label="Dismiss brand style panel"
          >
            <X />
          </Button>
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <Label>Grid size</Label>
          <ButtonGroup className="w-full">
            {boxSizes.map((size) => (
              <Button
                key={size}
                type="button"
                variant={style.boxSize === size ? 'default' : 'outline'}
                className="flex-1"
                onClick={() => setStyle({ boxSize: size })}
              >
                {size}
              </Button>
            ))}
          </ButtonGroup>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label>Stroke width: {style.strokeWidth}</Label>
          <Slider
            min={0.5}
            max={4}
            step={0.25}
            value={[style.strokeWidth]}
            onValueChange={(value) => setStyle({ strokeWidth: value[0] })}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label>Padding: {style.padding}px</Label>
          <Slider
            min={0}
            max={Math.floor(style.boxSize / 2) - 1}
            step={1}
            value={[style.padding]}
            onValueChange={(value) => setStyle({ padding: value[0] })}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label>Color</Label>
          <div className="flex items-center gap-2">
            <Input
              type="color"
              value={style.color}
              onChange={(e) => setStyle({ color: e.target.value })}
              className="h-8 w-8 shrink-0 cursor-pointer p-1"
            />
            <Input
              type="text"
              value={style.color}
              onChange={(e) => setStyle({ color: e.target.value })}
              className="flex-1"
            />
          </div>
        </div>

        <Separator />

        <div className="flex flex-col gap-1.5">
          <Label>Background badge</Label>
          <ToggleGroup
            variant="outline"
            className="w-full"
            value={[style.background]}
            onValueChange={(value) => {
              if (value[0]) setStyle({ background: value[0] as BackgroundShape })
            }}
          >
            {backgrounds.map((bg) => (
              <ToggleGroupItem
                key={bg.value}
                value={bg.value}
                className="h-auto flex-1 py-1.5 text-center whitespace-normal"
              >
                {bg.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        {style.background !== 'none' && (
          <div className="flex flex-col gap-1.5">
            <Label>Background color</Label>
            <div className="flex items-center gap-2">
              <Input
                type="color"
                value={style.backgroundColor}
                onChange={(e) => setStyle({ backgroundColor: e.target.value })}
                className="h-8 w-8 shrink-0 cursor-pointer p-1"
              />
              <Input
                type="text"
                value={style.backgroundColor}
                onChange={(e) => setStyle({ backgroundColor: e.target.value })}
                className="flex-1"
              />
            </div>
          </div>
        )}

        {style.background === 'square' && (
          <div className="flex flex-col gap-1.5">
            <Label>Corner radius: {style.cornerRadius}px</Label>
            <Slider
              min={0}
              max={Math.floor(style.boxSize / 2)}
              step={1}
              value={[style.cornerRadius]}
              onValueChange={(value) => setStyle({ cornerRadius: value[0] })}
            />
          </div>
        )}
      </CardContent>
    </Card>
  )
}
