import { createContext } from 'react'

/** Where a `RudiNavItem` sits, set by the container that holds it. */
export interface NavItemContextValue {
  placement: 'sidebar' | 'bottom'
  /** The sidebar is in rail mode. CSS decides whether the rail shows at the current width. */
  isRail: boolean
}

/** Null outside `RudiAppShell.Sidebar` and `RudiBottomNav`, where an item always shows icon and label in a row. */
export const NavItemContext = createContext<NavItemContextValue | null>(null)
