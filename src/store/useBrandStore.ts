import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { DEFAULT_BRAND_STYLE, refsEqual, type BrandStyle, type CustomIcon, type IconRef, type Shape } from '../types'

interface BrandStore {
  style: BrandStyle
  selected: IconRef[]
  customIcons: CustomIcon[]
  setStyle: (patch: Partial<BrandStyle>) => void
  resetStyle: () => void
  toggleIcon: (ref: IconRef) => void
  removeIcon: (ref: IconRef) => void
  clearSelected: () => void
  addCustomIcon: (name: string, shapes: Shape[], sharpCorners: boolean) => void
  removeCustomIcon: (id: string) => void
}

export const useBrandStore = create<BrandStore>()(
  persist(
    (set) => ({
      style: DEFAULT_BRAND_STYLE,
      selected: [],
      customIcons: [],
      setStyle: (patch) => set((s) => ({ style: { ...s.style, ...patch } })),
      resetStyle: () => set({ style: DEFAULT_BRAND_STYLE }),
      toggleIcon: (ref) =>
        set((s) =>
          s.selected.some((r) => refsEqual(r, ref))
            ? { selected: s.selected.filter((r) => !refsEqual(r, ref)) }
            : { selected: [...s.selected, ref] },
        ),
      removeIcon: (ref) => set((s) => ({ selected: s.selected.filter((r) => !refsEqual(r, ref)) })),
      clearSelected: () => set({ selected: [] }),
      addCustomIcon: (name, shapes, sharpCorners) =>
        set((s) => {
          const id = crypto.randomUUID()
          return {
            customIcons: [...s.customIcons, { id, name, shapes, sharpCorners }],
            selected: [...s.selected, { source: 'custom', id }],
          }
        }),
      removeCustomIcon: (id) =>
        set((s) => ({
          customIcons: s.customIcons.filter((c) => c.id !== id),
          selected: s.selected.filter((r) => !(r.source === 'custom' && r.id === id)),
        })),
    }),
    { name: 'iconik-brand-kit' },
  ),
)
