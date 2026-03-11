import { create } from "zustand"
import { persist } from "zustand/middleware"

type UIState = {
  sidebarCollapsed: boolean
  sidebarMobileOpen: boolean
}

type UIActions = {
  toggleSidebar: () => void
  setSidebarCollapsed: (collapsed: boolean) => void
  setSidebarMobileOpen: (open: boolean) => void
}

export const useUIStore = create<UIState & UIActions>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      sidebarMobileOpen: false,
      toggleSidebar: () =>
        set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setSidebarCollapsed: (collapsed) =>
        set({ sidebarCollapsed: collapsed }),
      setSidebarMobileOpen: (open) =>
        set({ sidebarMobileOpen: open }),
    }),
    { name: "entity-ui" }
  )
)
