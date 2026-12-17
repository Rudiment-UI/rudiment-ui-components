import { Popover, PopoverContext, type PopoverProps, useSlottedContext } from 'react-aria-components'
import { overlayTheme } from '@/utils/overlayTheme'

/**
 * React Aria's `Popover`, carrying the trigger's `data-theme` into the portal with `overlayTheme()`.
 * The trigger comes from the `PopoverContext` that `Select`, `DatePicker`, `MenuTrigger` and
 * `SubmenuTrigger` provide. Internal: not exported from the package.
 */
export function ThemedPopover(props: PopoverProps) {
  // Read on every render, not only while open: the popover stays mounted while `data-exiting` is set,
  // and the theme must hold through an exit animation.
  const { theme, style } = overlayTheme(useSlottedContext(PopoverContext)?.triggerRef?.current ?? null)
  // Spread `style` only when set. React Aria merges it with the context's `--trigger-width`.
  return <Popover {...props} data-theme={theme} {...(style ? { style } : {})} />
}
