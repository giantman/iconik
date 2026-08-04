import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { useActiveLibrary, useBrandStore } from '../store/useBrandStore'
import { Button, buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export function LibrarySwitcher() {
  const libraries = useBrandStore((s) => s.libraries)
  const activeLibrary = useActiveLibrary()
  const switchLibrary = useBrandStore((s) => s.switchLibrary)
  const createLibrary = useBrandStore((s) => s.createLibrary)
  const deleteLibrary = useBrandStore((s) => s.deleteLibrary)

  const [name, setName] = useState('')
  const [popoverOpen, setPopoverOpen] = useState(false)

  function handleCreate() {
    if (!name.trim()) return
    createLibrary(name.trim())
    setName('')
    setPopoverOpen(false)
  }

  return (
    <div className="flex items-center gap-1.5">
      {activeLibrary && (
        <Select value={activeLibrary.id} onValueChange={(id) => id && switchLibrary(id)}>
          <SelectTrigger size="sm">
            <SelectValue>
              {(value: string | null) => libraries.find((lib) => lib.id === value)?.name}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {libraries.map((lib) => (
              <SelectItem key={lib.id} value={lib.id}>
                {lib.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
        <PopoverTrigger
          className={buttonVariants({ variant: 'ghost', size: 'icon-sm' })}
          aria-label="New library"
        >
          <Plus />
        </PopoverTrigger>
        <PopoverContent align="end" className="w-64">
          <span className="text-xs text-muted-foreground">New library</span>
          <div className="flex gap-2">
            <Input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
              placeholder="e.g. Acme Corp"
              className="flex-1"
            />
            <Button size="sm" onClick={handleCreate} disabled={!name.trim()}>
              Create
            </Button>
          </div>
        </PopoverContent>
      </Popover>

      {activeLibrary && (
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Delete library"
          onClick={() => deleteLibrary(activeLibrary.id)}
          className="text-muted-foreground hover:text-destructive"
        >
          <Trash2 />
        </Button>
      )}
    </div>
  )
}
