import { useState } from 'react'
import { useBrandStore } from '../store/useBrandStore'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function CreateLibrary() {
  const createLibrary = useBrandStore((s) => s.createLibrary)
  const [name, setName] = useState('')

  function handleCreate() {
    if (!name.trim()) return
    createLibrary(name.trim())
  }

  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-6 py-20 text-center">
      <div className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold">Create your first library</h2>
        <p className="text-sm text-muted-foreground">
          A library holds one brand style and the icons you draw for it. Set the style once, then
          dismiss the panel and focus on creating and saving icons.
        </p>
      </div>

      <Card className="w-full">
        <CardContent className="flex flex-col gap-3">
          <Label htmlFor="library-name">Library name</Label>
          <div className="flex gap-2">
            <Input
              id="library-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
              placeholder="e.g. Acme Corp"
              className="flex-1"
              autoFocus
            />
            <Button onClick={handleCreate} disabled={!name.trim()}>
              Create library
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
