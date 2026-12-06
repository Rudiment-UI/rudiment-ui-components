import React, { forwardRef, useContext } from 'react'
import { cn } from '@/utils/cn'
import { AppShellContext } from '@/components/AppShell/AppShellContext'
import { NavItemContext, type NavItemContextValue } from '@/components/NavItem/NavItemContext'
import './bottom-nav.css'

/** Props for `RudiBottomNav`. */
export interface RudiBottomNavProps {
  /** Accessible name of the `nav` landmark, such as "Main". */
  label: string
  /** Three to five `RudiNavItem` entries, each with an `icon` and a short label. */
  children: React.ReactNode
  /** Extra class names, merged with the built-in classes. */
  className?: string
}

const navItemContext: NavItemContextValue = { placement: 'bottom', isRail: false }

/**
 * Navigation bar fixed to the bottom of the viewport, for the main destinations on small screens. It holds `RudiNavItem` entries, shown as an icon above a label, all the same width. Inside `RudiAppShell` it shows only below the shell's `breakpoint`; pair it with `compactNav="hidden"` so it replaces the drawer. Outside a shell it always shows, and must come last in the page. Space for the bar is reserved below the content, including the device's safe area. The ref points to the `nav`.
 *
 * @example
 * <RudiBottomNav label="Main">
 *   <RudiNavItem label="Home" icon="mdi:home" href="/" isActive />
 *   <RudiNavItem label="Search" icon="mdi:magnify" href="/search" />
 *   <RudiNavItem label="Settings" icon="mdi:cog" href="/settings" />
 * </RudiBottomNav>
 */
export const RudiBottomNav = forwardRef<HTMLElement, RudiBottomNavProps>(
  function RudiBottomNav({ label, children, className }, ref) {
    const isStandalone = useContext(AppShellContext) === null
    return (
      <>
        {/* RudiAppShell pads its content column instead, wherever the bar is in its markup. */}
        {isStandalone && <div className="rudi-bottom-nav-spacer" />}
        <nav ref={ref} aria-label={label} className={cn('rudi-bottom-nav', className)}>
          <NavItemContext.Provider value={navItemContext}>{children}</NavItemContext.Provider>
        </nav>
      </>
    )
  },
)
