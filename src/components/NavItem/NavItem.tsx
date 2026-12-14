import React, { forwardRef, useContext, useRef, useState } from 'react'
import { mergeProps, useButton, useLink } from 'react-aria'
import { Tooltip, TooltipTriggerStateContext } from 'react-aria-components'
import { useObjectRef } from '@react-aria/utils'
import { cn } from '@/utils/cn'
import { RudiIcon } from '@/components/Icon/Icon'
import { TrackFocusVisible, useTooltipBehavior } from '@/components/Tooltip/useTooltipBehavior'
import { NavItemContext, type NavItemContextValue } from './NavItemContext'
import './nav-item.css'

export interface RudiNavItemProps {
  /** Visible text and accessible name of the item. In a collapsed sidebar rail it moves to a tooltip and stays the accessible name. */
  label: string
  /** Iconify icon name shown before the label, such as `"mdi:home"`. Set it on every item that can appear in a sidebar rail, where an item without one shows the first letter of its label, or in `RudiBottomNav`. */
  icon?: string
  /** Marks the item as the current location and applies the active style; sets `aria-current`. */
  isActive?: boolean
  /** Renders the item as a link to this URL; without it the item is a button. Routes client-side under `RudiRouterProvider`. */
  href?: string
  /** Called when the item is activated by pointer, keyboard, or touch. Use this, not `onClick`. */
  onPress?: () => void
  /** Content shown after the label, such as a count. A sidebar rail shows a dot instead and puts the content in the tooltip; `RudiBottomNav` shows it on the corner of the icon. */
  badge?: React.ReactNode
  /** Prevents interaction and applies the disabled style. */
  isDisabled?: boolean
  /** Extra class names, merged with the built-in classes. */
  className?: string
}

/** Adds the ARIA props that `RudiAppShell.CollapseButton` needs and consumers don't. */
interface NavItemBaseProps extends RudiNavItemProps {
  'aria-expanded'?: boolean
  'aria-controls'?: string
}

interface NavItemElementProps extends NavItemBaseProps {
  /** Event handlers of the rail tooltip. */
  tooltipTriggerProps?: React.HTMLAttributes<HTMLElement>
}

function getClasses(
  isActive: boolean,
  className?: string,
  placement?: NavItemContextValue['placement'],
) {
  return cn(
    'rudi-nav-item',
    placement === 'bottom' && 'rudi-nav-item--stacked',
    isActive && 'rudi-nav-item--active',
    className,
  )
}

function renderContent(
  { icon, label, badge }: Pick<RudiNavItemProps, 'icon' | 'label' | 'badge'>,
  isRail: boolean,
) {
  return (
    <>
      {icon && <RudiIcon icon={icon} className="rudi-nav-item__icon" />}
      {isRail && !icon && (
        <span className="rudi-nav-item__initial" aria-hidden="true">
          {Array.from(label.trim())[0]}
        </span>
      )}
      <span className="rudi-nav-item__label">{label}</span>
      {badge && <span className="rudi-nav-item__badge">{badge}</span>}
    </>
  )
}

const NavItemLink = forwardRef<HTMLAnchorElement, NavItemElementProps>(
  function NavItemLink(
    { label, icon, isActive = false, href, onPress, badge, isDisabled = false, className, tooltipTriggerProps },
    forwardedRef,
  ) {
    const ref = useObjectRef(forwardedRef)
    const context = useContext(NavItemContext)
    const isRail = context?.isRail ?? false
    const { linkProps } = useLink(
      { href, isDisabled, onPress: onPress as () => void },
      ref,
    )

    return (
      <a
        {...mergeProps(linkProps, tooltipTriggerProps)}
        ref={ref}
        href={href}
        aria-current={isActive ? 'page' : undefined}
        className={getClasses(isActive, className, context?.placement)}
      >
        {renderContent({ icon, label, badge }, isRail)}
      </a>
    )
  },
)

const NavItemButton = forwardRef<HTMLButtonElement, NavItemElementProps>(
  function NavItemButton(
    { label, icon, isActive = false, onPress, badge, isDisabled = false, className, tooltipTriggerProps, ...ariaProps },
    forwardedRef,
  ) {
    const ref = useObjectRef(forwardedRef)
    const context = useContext(NavItemContext)
    const isRail = context?.isRail ?? false
    const { buttonProps } = useButton(
      {
        onPress,
        isDisabled,
        'aria-expanded': ariaProps['aria-expanded'],
        'aria-controls': ariaProps['aria-controls'],
      },
      ref,
    )

    return (
      <button
        {...mergeProps(buttonProps, tooltipTriggerProps)}
        ref={ref}
        aria-current={isActive ? 'true' : undefined}
        className={getClasses(isActive, className, context?.placement)}
      >
        {renderContent({ icon, label, badge }, isRail)}
      </button>
    )
  },
)

/** Whether the rail styles apply now. Below the shell's breakpoint the drawer shows the label, whatever the mode. */
const isLabelHidden = (item: HTMLElement | null) => {
  const label = item?.querySelector('.rudi-nav-item__label')
  return label != null && getComputedStyle(label).position === 'absolute'
}

/**
 * Shows the label beside an item in a sidebar rail. The tooltip is portalled, because the sidebar
 * scrolls and would clip it. The trigger stays mounted in every mode so that switching modes
 * doesn't remount the item and drop its focus.
 */
function RailTooltip({
  label,
  badge,
  isDisabled,
  itemRef,
  isRail,
  children,
}: Pick<RudiNavItemProps, 'label' | 'badge' | 'isDisabled'> & {
  itemRef: React.RefObject<HTMLElement | null>
  isRail: boolean
  children: (tooltipTriggerProps: React.HTMLAttributes<HTMLElement>) => React.ReactNode
}) {
  const [isOpen, setIsOpen] = useState(false)
  // Otherwise a tooltip that was open when the rail expanded is back when it collapses.
  if (isOpen && !isRail) setIsOpen(false)
  const tooltipRef = useRef<HTMLDivElement>(null)
  // Replaced on each scroll while focus holds the tooltip open, which positions it again.
  const [anchor, setAnchor] = useState({ key: 0, isHidden: false })
  const { state, isFocusVisibleRef, isHeldByFocus, triggerProps } = useTooltipBehavior(
    {
      delay: 300,
      closeDelay: 100,
      isDisabled: isDisabled || !isRail,
      isOpen: isRail && isOpen,
      onOpenChange: (open) => {
        setIsOpen(open && isLabelHidden(itemRef.current))
        setAnchor(({ key }) => ({ key, isHidden: false }))
      },
    },
    itemRef,
    () => tooltipRef.current,
  )
  // `Tooltip` only calls `close` when the sidebar scrolls. Tabbing to an item out of view causes that
  // scroll itself, so a focused item keeps its tooltip, hidden while the item is out of view.
  const onScroll = () => {
    const item = itemRef.current
    if (!isHeldByFocus.current || !item) return state.close(true)
    const { top, bottom } = item.getBoundingClientRect()
    const view = item.closest('aside')?.getBoundingClientRect()
    const middle = (top + bottom) / 2
    setAnchor(({ key }) => ({
      key: key + 1,
      isHidden: view != null && (middle < view.top || middle > view.bottom),
    }))
  }
  // The tooltip repeats the accessible name, so it isn't also a description.
  const { 'aria-describedby': _describedBy, ...tooltipTriggerProps } = triggerProps
  return (
    <TooltipTriggerStateContext.Provider value={{ ...state, close: onScroll }}>
      <TrackFocusVisible isFocusVisibleRef={isFocusVisibleRef} />
      {children(tooltipTriggerProps)}
      <Tooltip
        key={anchor.key}
        style={{ visibility: anchor.isHidden ? 'hidden' : undefined }}
        ref={tooltipRef}
        triggerRef={itemRef}
        placement="end"
        offset={8}
        className="rudi-nav-item-tooltip"
      >
        {label}
        {badge}
      </Tooltip>
    </TooltipTriggerStateContext.Provider>
  )
}

/** `RudiNavItem` without its closed prop interface. Internal: used by `RudiAppShell.CollapseButton`. */
export const NavItemBase = forwardRef<HTMLElement, NavItemBaseProps>(
  function NavItemBase(props, forwardedRef) {
    const ref = useObjectRef(forwardedRef)
    const context = useContext(NavItemContext)
    const renderItem = (tooltipTriggerProps?: React.HTMLAttributes<HTMLElement>) =>
      props.href ? (
        <NavItemLink
          {...props}
          tooltipTriggerProps={tooltipTriggerProps}
          ref={ref as React.RefObject<HTMLAnchorElement>}
        />
      ) : (
        <NavItemButton
          {...props}
          tooltipTriggerProps={tooltipTriggerProps}
          ref={ref as React.RefObject<HTMLButtonElement>}
        />
      )
    if (context?.placement !== 'sidebar') return renderItem()
    return (
      <RailTooltip
        label={props.label}
        badge={props.badge}
        isDisabled={props.isDisabled}
        itemRef={ref}
        isRail={context.isRail}
      >
        {renderItem}
      </RailTooltip>
    )
  },
)

/**
 * Navigation entry for a sidebar or `RudiBottomNav`: an `a` when `href` is set, otherwise a `button`. It adapts to its container: icon and label in a row in `RudiAppShell.Sidebar`, icon only with a tooltip when that sidebar is a rail, and icon above label in `RudiBottomNav`. It does not spread DOM props. The ref points to whichever element renders.
 *
 * @example
 * <RudiNavItem label="Projects" icon="mdi:folder" href="/projects" isActive />
 */
export const RudiNavItem = forwardRef<HTMLElement, RudiNavItemProps>(
  function RudiNavItem(props, ref) {
    return <NavItemBase {...props} ref={ref} />
  },
)
