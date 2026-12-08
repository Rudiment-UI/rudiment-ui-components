import React, { forwardRef, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useObjectRef } from '@react-aria/utils'
import { cn } from '@/utils/cn'
import { RudiIconButton } from '@/components/IconButton/IconButton'
import { RudiIcon } from '@/components/Icon/Icon'
import { NavItemBase } from '@/components/NavItem/NavItem'
import { NavItemContext, type NavItemContextValue } from '@/components/NavItem/NavItemContext'
import { RudiSkipLink } from '@/components/SkipLink/SkipLink'
import { AppShellContext, type SidebarMode } from './AppShellContext'
import './app-shell.css'

function useAppShell() {
  const ctx = useContext(AppShellContext)
  if (!ctx) {
    throw new Error(
      'RudiAppShell subcomponents must be rendered inside <RudiAppShell>.',
    )
  }
  return ctx
}

export interface RudiAppShellProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Width from which the sidebar is docked beside the content, as a spacing breakpoint: `sm` 40rem, `md` 48rem, `lg` 64rem, `xl` 80rem. Below it, `compactNav` decides what happens to the sidebar.
   *
   * @default 'lg'
   */
  breakpoint?: 'sm' | 'md' | 'lg' | 'xl'
  /**
   * Navigation below `breakpoint`. `drawer` turns the sidebar into a drawer opened by `RudiAppShell.MenuButton`. `hidden` removes the sidebar and the menu button; give people another way to navigate, such as `RudiBottomNav`.
   *
   * @default 'drawer'
   */
  compactNav?: 'drawer' | 'hidden'
  /**
   * Controlled width of the docked sidebar: `full`, `rail` (icons only, with each label in a tooltip) or `hidden` (out of the layout, the tab order and the accessibility tree). Ignored below `breakpoint`, where the drawer always shows the full sidebar. Pair with `onSidebarModeChange`.
   */
  sidebarMode?: 'full' | 'rail' | 'hidden'
  /**
   * Initial sidebar mode when uncontrolled.
   *
   * @default 'full'
   */
  defaultSidebarMode?: 'full' | 'rail' | 'hidden'
  /** Called with the new mode when `RudiAppShell.CollapseButton` is pressed. */
  onSidebarModeChange?: (mode: 'full' | 'rail' | 'hidden') => void
  /** Controlled open state of the responsive sidebar drawer, which is only visible below `breakpoint`. Pair with `onSidebarOpenChange`. */
  isSidebarOpen?: boolean
  /** Called when the drawer requests an open-state change. */
  onSidebarOpenChange?: (open: boolean) => void
  /**
   * Initial open state when uncontrolled.
   *
   * @default false
   */
  defaultSidebarOpen?: boolean
  /**
   * Text of the skip link rendered as the shell's first focusable element; it moves focus to `RudiAppShell.Main`. Pass `false` to omit the link when the page provides its own.
   *
   * @default 'Skip to content'
   */
  skipLinkLabel?: string | false
  /** `RudiAppShell.Sidebar` and `RudiAppShell.Content`, plus any other layout children. */
  children: React.ReactNode
  /** Extra class names, merged with the built-in classes. */
  className?: string
}

export interface RudiAppShellSidebarProps
  extends React.HTMLAttributes<HTMLElement> {
  /** Overrides the sidebar width; any CSS length. Falls back to the `--rudi-component-app-shell-sidebar-width` token. */
  width?: string
  /**
   * Accessible name of the `aside` landmark; give it a specific name when the page has other complementary landmarks.
   *
   * @default 'Sidebar'
   */
  'aria-label'?: string
  /**
   * Accessible name of the backdrop, a button that closes the open drawer.
   *
   * @default 'Close navigation'
   */
  closeLabel?: string
  /** Navigation and other sidebar content, such as `RudiNavItem` entries. In a rail, nav items and a `RudiBrand` with a `mark` adapt; wrap anything else that doesn't fit in `RudiAppShell.SidebarSlot`. */
  children: React.ReactNode
  /** Extra class names, merged with the built-in classes. */
  className?: string
}

export interface RudiAppShellContentProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** The top bar and `RudiAppShell.Main`. */
  children: React.ReactNode
  /** Extra class names, merged with the built-in classes. */
  className?: string
}

/** Props for `RudiAppShell.Main`. Other DOM props go on the `main` element, except `id`, which the shell sets so the skip link can find it. */
export interface RudiAppShellMainProps
  extends Omit<React.HTMLAttributes<HTMLElement>, 'id'> {
  /** Max width of the centered content column; any CSS length. Falls back to the `--rudi-component-app-shell-main-max-width` token. */
  maxWidth?: string
  /** Padding around the content column; any CSS length. Falls back to the `--rudi-component-app-shell-main-padding` token. */
  padding?: string
  /** Page content; it is wrapped in an inner column limited by `maxWidth`. */
  children: React.ReactNode
  /** Extra class names, merged with the built-in classes. */
  className?: string
}

/** Props for `RudiAppShell.MenuButton`. The button takes no other DOM props. */
export interface RudiAppShellMenuButtonProps {
  /**
   * Accessible name of the button.
   *
   * @default 'Open navigation'
   */
  'aria-label'?: string
  /**
   * Iconify icon name for the hamburger.
   *
   * @default 'lucide:menu'
   */
  icon?: string
  /** Extra class names for the wrapper element, merged with the built-in classes. */
  className?: string
}

/** Props for `RudiAppShell.CollapseButton`. The button takes no other DOM props. */
export interface RudiAppShellCollapseButtonProps {
  /**
   * Mode the button collapses a full sidebar to. From either collapsed mode, it goes back to `full`.
   *
   * @default 'rail'
   */
  collapseTo?: 'rail' | 'hidden'
  /**
   * Label while the sidebar is full. Visible inside the sidebar, the accessible name elsewhere.
   *
   * @default 'Collapse sidebar'
   */
  collapseLabel?: string
  /**
   * Label while the sidebar is collapsed.
   *
   * @default 'Expand sidebar'
   */
  expandLabel?: string
  /**
   * Iconify icon name while the sidebar is full.
   *
   * @default 'lucide:panel-left-close'
   */
  collapseIcon?: string
  /**
   * Iconify icon name while the sidebar is collapsed.
   *
   * @default 'lucide:panel-left-open'
   */
  expandIcon?: string
  /** Extra class names for the wrapper element, merged with the built-in classes. */
  className?: string
}

/** Props for `RudiAppShell.SidebarSlot`. Other DOM props go on the `div`. */
export interface RudiAppShellSidebarSlotProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** Sidebar width the content is for. `full` also covers the drawer. At the other width it is removed from the page and from the accessibility tree. */
  showIn: 'full' | 'rail'
  /** Content for that width, such as a section heading or a wide logo. */
  children: React.ReactNode
  /** Extra class names, merged with the built-in classes. */
  className?: string
}

const AppShellRoot = forwardRef<HTMLDivElement, RudiAppShellProps>(
  function RudiAppShell(
    {
      breakpoint = 'lg',
      compactNav = 'drawer',
      sidebarMode,
      defaultSidebarMode = 'full',
      onSidebarModeChange,
      isSidebarOpen,
      onSidebarOpenChange,
      defaultSidebarOpen = false,
      skipLinkLabel = 'Skip to content',
      className,
      children,
      ...props
    },
    forwardedRef,
  ) {
    const ref = useObjectRef(forwardedRef)
    const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultSidebarOpen)
    const isControlled = isSidebarOpen !== undefined
    const hasDrawer = compactNav === 'drawer'
    const open = hasDrawer && (isControlled ? isSidebarOpen : uncontrolledOpen)

    const [uncontrolledMode, setUncontrolledMode] = useState<SidebarMode>(defaultSidebarMode)
    const mode = sidebarMode ?? uncontrolledMode

    const sidebarId = useId()
    const mainId = useId()
    const menuButtonRef = useRef<HTMLSpanElement>(null)

    const setSidebarOpen = (next: boolean) => {
      if (!isControlled) setUncontrolledOpen(next)
      onSidebarOpenChange?.(next)
    }

    // Escape closes the drawer and returns focus to the menu button.
    useEffect(() => {
      if (!open) return
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key !== 'Escape') return
        if (!isControlled) setUncontrolledOpen(false)
        onSidebarOpenChange?.(false)
        menuButtonRef.current?.querySelector('button')?.focus()
      }
      document.addEventListener('keydown', onKeyDown)
      return () => document.removeEventListener('keydown', onKeyDown)
    }, [open, isControlled, onSidebarOpenChange])

    const pressedButton = useRef<Element | null>(null)
    const collapseSidebar = (next: SidebarMode) => {
      pressedButton.current = document.activeElement
      if (sidebarMode === undefined) setUncontrolledMode(next)
      onSidebarModeChange?.(next)
    }

    // Hiding the sidebar hides a focused control inside it, and an app may unmount the button that
    // was pressed. Move focus to a collapse button that is still there, or to the page.
    const previousMode = useRef(mode)
    useLayoutEffect(() => {
      if (previousMode.current === mode) return
      previousMode.current = mode
      const pressed = pressedButton.current
      pressedButton.current = null

      const sidebar = document.getElementById(sidebarId)
      const active = document.activeElement
      const isHidden = (element: Element | null) =>
        mode === 'hidden' &&
        sidebar != null &&
        sidebar.contains(element) &&
        // In the drawer (position: fixed) the mode has no effect.
        getComputedStyle(sidebar).position !== 'fixed'
      const isUnmounted = pressed != null && !pressed.isConnected && active === document.body
      if (!isHidden(active) && !isUnmounted) return

      const buttons = ref.current?.querySelectorAll<HTMLElement>('.rudi-app-shell__collapse button')
      for (const button of buttons ?? []) {
        if (isHidden(button)) continue
        button.focus()
        if (document.activeElement === button) return
      }
      document.getElementById(mainId)?.focus()
    }, [mode, sidebarId, mainId, ref])

    return (
      <AppShellContext.Provider
        value={{
          isSidebarOpen: open,
          setSidebarOpen,
          toggleSidebar: () => setSidebarOpen(!open),
          sidebarMode: mode,
          collapseSidebar,
          hasDrawer,
          sidebarId,
          mainId,
          menuButtonRef,
        }}
      >
        <div
          ref={ref}
          className={cn(
            'rudi-app-shell',
            `rudi-app-shell--breakpoint-${breakpoint}`,
            mode !== 'full' && `rudi-app-shell--sidebar-${mode}`,
            !hasDrawer && 'rudi-app-shell--compact-nav-hidden',
            open && 'rudi-app-shell--sidebar-open',
            className,
          )}
          {...props}
        >
          {skipLinkLabel !== false && (
            <RudiSkipLink href={`#${mainId}`}>{skipLinkLabel}</RudiSkipLink>
          )}
          {children}
        </div>
      </AppShellContext.Provider>
    )
  },
)

/**
 * Navigation of a `RudiAppShell`, docked from the shell's `breakpoint` and a drawer below it. The same component as `RudiAppShell.Sidebar`; use this name in a Server Component.
 *
 * @example
 * <RudiAppShellSidebar><RudiNavItem label="Home" href="/" /></RudiAppShellSidebar>
 */
export function RudiAppShellSidebar({
  width,
  className,
  style,
  children,
  'aria-label': ariaLabel = 'Sidebar',
  closeLabel = 'Close navigation',
  ...props
}: RudiAppShellSidebarProps) {
  const { isSidebarOpen, setSidebarOpen, sidebarId, sidebarMode, hasDrawer } = useAppShell()
  const isRail = sidebarMode === 'rail'
  const navItemContext = useMemo<NavItemContextValue>(
    () => ({ placement: 'sidebar', isRail }),
    [isRail],
  )
  const customProperties: Record<string, string> = {}
  if (width) customProperties['--sidebar-width'] = width

  return (
    <>
      {hasDrawer && (
        <button
          type="button"
          aria-label={closeLabel}
          className="rudi-app-shell__backdrop"
          onClick={() => setSidebarOpen(false)}
          tabIndex={isSidebarOpen ? 0 : -1}
        />
      )}
      <aside
        id={sidebarId}
        className={cn('rudi-app-shell__sidebar', className)}
        aria-label={ariaLabel}
        style={{ ...customProperties, ...style } as React.CSSProperties}
        {...props}
      >
        <NavItemContext.Provider value={navItemContext}>{children}</NavItemContext.Provider>
      </aside>
    </>
  )
}

/**
 * Column beside the sidebar of a `RudiAppShell`, holding the top bar and the main area. The same component as `RudiAppShell.Content`; use this name in a Server Component.
 *
 * @example
 * <RudiAppShellContent><RudiAppShellMain>Page</RudiAppShellMain></RudiAppShellContent>
 */
export function RudiAppShellContent({
  className,
  children,
  ...props
}: RudiAppShellContentProps) {
  return (
    <div className={cn('rudi-app-shell__content', className)} {...props}>
      {children}
    </div>
  )
}

/**
 * The `main` landmark of a `RudiAppShell` and the target of its skip link. The same component as `RudiAppShell.Main`; use this name in a Server Component.
 *
 * @example
 * <RudiAppShellMain>{children}</RudiAppShellMain>
 */
export function RudiAppShellMain({
  maxWidth,
  padding,
  className,
  style,
  children,
  ...props
}: RudiAppShellMainProps) {
  const customProperties: Record<string, string> = {}
  if (maxWidth) customProperties['--app-shell-main-max-width'] = maxWidth
  if (padding) customProperties['--app-shell-main-padding'] = padding

  const { mainId } = useAppShell()

  return (
    <main
      {...props}
      id={mainId}
      tabIndex={-1}
      className={cn('rudi-app-shell__main', className)}
      style={{ ...customProperties, ...style } as React.CSSProperties}
    >
      <div className="rudi-app-shell__main-inner">{children}</div>
    </main>
  )
}

/**
 * Button that opens the sidebar drawer of a `RudiAppShell` on small screens. The same component as `RudiAppShell.MenuButton`; use this name in a Server Component.
 *
 * @example
 * <RudiTopBar start={<RudiAppShellMenuButton />} />
 */
export function RudiAppShellMenuButton({
  'aria-label': ariaLabel = 'Open navigation',
  icon = 'lucide:menu',
  className,
}: RudiAppShellMenuButtonProps) {
  const { toggleSidebar, isSidebarOpen, sidebarId, menuButtonRef, hasDrawer } = useAppShell()
  if (!hasDrawer) return null
  return (
    <span ref={menuButtonRef} className={cn('rudi-app-shell__menu', className)}>
      <RudiIconButton
        aria-label={ariaLabel}
        aria-expanded={isSidebarOpen}
        aria-controls={sidebarId}
        variant="ghost"
        onPress={toggleSidebar}
      >
        <RudiIcon icon={icon} />
      </RudiIconButton>
    </span>
  )
}

/**
 * Button that collapses and expands the docked sidebar of a `RudiAppShell`. The same component as `RudiAppShell.CollapseButton`; use this name in a Server Component.
 *
 * @example
 * <RudiAppShellSidebar><RudiAppShellCollapseButton /></RudiAppShellSidebar>
 */
export function RudiAppShellCollapseButton({
  collapseTo = 'rail',
  collapseLabel = 'Collapse sidebar',
  expandLabel = 'Expand sidebar',
  collapseIcon = 'lucide:panel-left-close',
  expandIcon = 'lucide:panel-left-open',
  className,
}: RudiAppShellCollapseButtonProps) {
  const { sidebarMode, collapseSidebar, sidebarId } = useAppShell()
  const isInSidebar = useContext(NavItemContext)?.placement === 'sidebar'
  const isFull = sidebarMode === 'full'
  const label = isFull ? collapseLabel : expandLabel
  const icon = isFull ? collapseIcon : expandIcon
  const buttonProps = {
    'aria-expanded': isFull,
    'aria-controls': sidebarId,
    onPress: () => collapseSidebar(isFull ? collapseTo : 'full'),
  }

  return (
    <span
      className={cn(
        'rudi-app-shell__collapse',
        isInSidebar && 'rudi-app-shell__collapse--row',
        className,
      )}
    >
      {isInSidebar ? (
        <NavItemBase {...buttonProps} label={label} icon={icon} />
      ) : (
        <RudiIconButton {...buttonProps} aria-label={label} variant="ghost">
          <RudiIcon icon={icon} />
        </RudiIconButton>
      )}
    </span>
  )
}

/**
 * Sidebar content that shows at only one sidebar width. The same component as `RudiAppShell.SidebarSlot`; use this name in a Server Component.
 *
 * @example
 * <RudiAppShellSidebarSlot showIn="full">Projects</RudiAppShellSidebarSlot>
 */
export function RudiAppShellSidebarSlot({
  showIn,
  className,
  children,
  ...props
}: RudiAppShellSidebarSlotProps) {
  return (
    <div
      className={cn('rudi-app-shell__sidebar-slot', `rudi-app-shell__sidebar-slot--${showIn}`, className)}
      {...props}
    >
      {children}
    </div>
  )
}

/**
 * Application frame with a sidebar and a content area. From `breakpoint` (`lg`, 64rem, by default) the sidebar is docked, and `sidebarMode` can collapse it to an icon rail or hide it. Below that it becomes a drawer that Escape and the backdrop close, or is removed with `compactNav="hidden"`. Compose it from `RudiAppShell.Sidebar` and `RudiAppShell.Content` (put `RudiTopBar` and `RudiAppShell.Main` inside Content). Use `RudiSidebar` for a simple two-panel layout inside a page instead. The parts throw if rendered outside it. It renders a skip link (`skipLinkLabel`) as its first focusable element. Open state and sidebar mode are uncontrolled unless `isSidebarOpen` and `sidebarMode` are set. Other DOM props go on the root `div`.
 *
 * @example
 * <RudiAppShell>
 *   <RudiAppShell.Sidebar aria-label="Main">
 *     <RudiNavItem label="Home" icon="mdi:home" href="/" />
 *     <RudiAppShell.CollapseButton />
 *   </RudiAppShell.Sidebar>
 *   <RudiAppShell.Content>
 *     <RudiTopBar start={<RudiAppShell.MenuButton />} />
 *     <RudiAppShell.Main>Page</RudiAppShell.Main>
 *   </RudiAppShell.Content>
 * </RudiAppShell>
 */
export const RudiAppShell = Object.assign(AppShellRoot, {
  /** Navigation (an `aside`), docked from the shell's `breakpoint` and a slide-over drawer below it; renders the drawer's backdrop. */
  Sidebar: RudiAppShellSidebar,
  /** Column beside the sidebar that holds the top bar and the main area. */
  Content: RudiAppShellContent,
  /** The page's `main` landmark and the skip link's target (it takes programmatic focus but is not a tab stop); centers its children in a padded column with a max width. */
  Main: RudiAppShellMain,
  /** Hamburger button that toggles the sidebar drawer; place it in the top bar's `start` slot. Shows only below the shell's `breakpoint`, and renders nothing with `compactNav="hidden"`. Escape returns focus to it. */
  MenuButton: RudiAppShellMenuButton,
  /** Button that switches the docked sidebar between full and collapsed. Shows only from the shell's `breakpoint`. Inside the sidebar it looks like a nav item with a visible label; elsewhere, such as the top bar, it is an icon button. With `collapseTo="hidden"`, put one outside the sidebar so people can bring the sidebar back. */
  CollapseButton: RudiAppShellCollapseButton,
  /** Wrapper for sidebar content that fits only one width, such as a section heading (`showIn="full"`) or a compact logo (`showIn="rail"`). */
  SidebarSlot: RudiAppShellSidebarSlot,
})
