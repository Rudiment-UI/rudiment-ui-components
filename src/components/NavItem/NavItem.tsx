import React, { forwardRef, useContext, useState } from 'react'
import { useButton, useLink } from 'react-aria'
import { Tooltip, TooltipTrigger } from 'react-aria-components'
import { useObjectRef } from '@react-aria/utils'
import { cn } from '@/utils/cn'
import { RudiIcon } from '@/components/Icon/Icon'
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

const NavItemLink = forwardRef<HTMLAnchorElement, NavItemBaseProps>(
  function NavItemLink(
    { label, icon, isActive = false, href, onPress, badge, isDisabled = false, className },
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
        {...linkProps}
        ref={ref}
        href={href}
        aria-current={isActive ? 'page' : undefined}
        // The rail tooltip repeats the accessible name, so it isn't also a description.
        aria-describedby={isRail ? undefined : linkProps['aria-describedby']}
        className={getClasses(isActive, className, context?.placement)}
      >
        {renderContent({ icon, label, badge }, isRail)}
      </a>
    )
  },
)

const NavItemButton = forwardRef<HTMLButtonElement, NavItemBaseProps>(
  function NavItemButton(
    { label, icon, isActive = false, onPress, badge, isDisabled = false, className, ...ariaProps },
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
        {...buttonProps}
        ref={ref}
        aria-current={isActive ? 'true' : undefined}
        aria-describedby={isRail ? undefined : buttonProps['aria-describedby']}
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
  itemRef,
  isRail,
  children,
}: Pick<RudiNavItemProps, 'label' | 'badge'> & {
  itemRef: React.RefObject<HTMLElement | null>
  isRail: boolean
  children: React.ReactNode
}) {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <TooltipTrigger
      delay={300}
      closeDelay={100}
      isDisabled={!isRail}
      isOpen={isRail && isOpen}
      onOpenChange={(open) => setIsOpen(open && isLabelHidden(itemRef.current))}
    >
      {children}
      <Tooltip placement="end" offset={8} className="rudi-nav-item-tooltip">
        {label}
        {badge}
      </Tooltip>
    </TooltipTrigger>
  )
}

/** `RudiNavItem` without its closed prop interface. Internal: used by `RudiAppShell.CollapseButton`. */
export const NavItemBase = forwardRef<HTMLElement, NavItemBaseProps>(
  function NavItemBase(props, forwardedRef) {
    const ref = useObjectRef(forwardedRef)
    const context = useContext(NavItemContext)
    const item = props.href ? (
      <NavItemLink {...props} ref={ref as React.RefObject<HTMLAnchorElement>} />
    ) : (
      <NavItemButton {...props} ref={ref as React.RefObject<HTMLButtonElement>} />
    )
    if (context?.placement !== 'sidebar') return item
    return (
      <RailTooltip label={props.label} badge={props.badge} itemRef={ref} isRail={context.isRail}>
        {item}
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
