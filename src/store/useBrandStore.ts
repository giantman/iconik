import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { DEFAULT_BRAND_STYLE, type BrandStyle, type Library, type Shape } from '../types'

interface BrandStore {
  libraries: Library[]
  activeLibraryId: string | null
  createLibrary: (name: string) => void
  deleteLibrary: (id: string) => void
  switchLibrary: (id: string) => void
  setStyle: (patch: Partial<BrandStyle>) => void
  resetStyle: () => void
  toggleIcon: (id: string) => void
  removeIcon: (id: string) => void
  clearSelected: () => void
  addCustomIcon: (name: string, shapes: Shape[], sharpCorners: boolean) => void
  removeCustomIcon: (id: string) => void
}

function updateActive(
  libraries: Library[],
  activeLibraryId: string | null,
  patch: (lib: Library) => Partial<Library>,
): Library[] {
  return libraries.map((lib) => (lib.id === activeLibraryId ? { ...lib, ...patch(lib) } : lib))
}

export const useBrandStore = create<BrandStore>()(
  persist(
    (set) => ({
      libraries: [],
      activeLibraryId: null,

      createLibrary: (name) =>
        set((s) => {
          const id = crypto.randomUUID()
          const library: Library = {
            id,
            name,
            style: DEFAULT_BRAND_STYLE,
            selected: [],
            customIcons: [],
          }
          return { libraries: [...s.libraries, library], activeLibraryId: id }
        }),

      deleteLibrary: (id) =>
        set((s) => {
          const libraries = s.libraries.filter((l) => l.id !== id)
          const activeLibraryId =
            s.activeLibraryId === id ? (libraries[0]?.id ?? null) : s.activeLibraryId
          return { libraries, activeLibraryId }
        }),

      switchLibrary: (id) => set({ activeLibraryId: id }),

      setStyle: (patch) =>
        set((s) => ({
          libraries: updateActive(s.libraries, s.activeLibraryId, (lib) => ({
            style: { ...lib.style, ...patch },
          })),
        })),

      resetStyle: () =>
        set((s) => ({
          libraries: updateActive(s.libraries, s.activeLibraryId, () => ({
            style: DEFAULT_BRAND_STYLE,
          })),
        })),

      toggleIcon: (id) =>
        set((s) => ({
          libraries: updateActive(s.libraries, s.activeLibraryId, (lib) => ({
            selected: lib.selected.includes(id)
              ? lib.selected.filter((i) => i !== id)
              : [...lib.selected, id],
          })),
        })),

      removeIcon: (id) =>
        set((s) => ({
          libraries: updateActive(s.libraries, s.activeLibraryId, (lib) => ({
            selected: lib.selected.filter((i) => i !== id),
          })),
        })),

      clearSelected: () =>
        set((s) => ({
          libraries: updateActive(s.libraries, s.activeLibraryId, () => ({ selected: [] })),
        })),

      addCustomIcon: (name, shapes, sharpCorners) =>
        set((s) => {
          const id = crypto.randomUUID()
          return {
            libraries: updateActive(s.libraries, s.activeLibraryId, (lib) => ({
              customIcons: [...lib.customIcons, { id, name, shapes, sharpCorners }],
              selected: [...lib.selected, id],
            })),
          }
        }),

      removeCustomIcon: (id) =>
        set((s) => ({
          libraries: updateActive(s.libraries, s.activeLibraryId, (lib) => ({
            customIcons: lib.customIcons.filter((c) => c.id !== id),
            selected: lib.selected.filter((i) => i !== id),
          })),
        })),
    }),
    { name: 'iconik-libraries' },
  ),
)

export function useActiveLibrary(): Library | undefined {
  return useBrandStore((s) => s.libraries.find((l) => l.id === s.activeLibraryId))
}
