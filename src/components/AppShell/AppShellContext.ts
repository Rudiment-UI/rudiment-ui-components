import { createContext } from 'react'
import type React from 'react'

export type SidebarMode = 'full' | 'rail' | 'hidden'

export interface AppShellContextValue {
  isSidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void
  toggleSidebar: () => void
  sidebarMode: SidebarMode
  /** Switches mode for a collapse button, keeping focus if the pressed button goes away. */
  collapseSidebar: (mode: SidebarMode) => void
  hasDrawer: boolean
  sidebarId: string
  mainId: string
  menuButtonRef: React.RefObject<HTMLSpanElement | null>
}

/** Null outside `RudiAppShell`. In its own file so `RudiBottomNav` can read it without importing the shell. */
export const AppShellContext = createContext<AppShellContextValue | null>(null)
