import { useContext, useLayoutEffect, useRef } from 'react'
import { useFocusVisible } from 'react-aria'
import {
  UNSTABLE_ToastRegion as ToastRegion,
  UNSTABLE_Toast as Toast,
  UNSTABLE_ToastContent as ToastContent,
  UNSTABLE_ToastStateContext as ToastStateContext,
  Text,
  Button as AriaButton,
  Link as AriaLink,
  type QueuedToast,
} from 'react-aria-components'
import { cn } from '@/utils/cn'
import { RudiIcon } from '@/components/Icon/Icon'
import { RudiIconButton } from '@/components/IconButton/IconButton'
import { toastQueue, type RudiToastContent, type RudiToastVariant } from './toastQueue'
import './toast.css'

/** Props for `RudiToastRegion`. */
export interface RudiToastRegionProps {
  /**
   * Where the toasts stack: the top or bottom inline-end corner of the viewport, or bottom center.
   * @default 'bottom-end'
   */
  placement?: 'top-end' | 'bottom-end' | 'bottom-center'
  /** Accessible name for the notifications landmark. Defaults to a localized "Notifications" label. */
  'aria-label'?: string
  /**
   * Accessible label of every toast's close button.
   * @default 'Close'
   */
  closeLabel?: string
  /** Class merged onto the region element. */
  className?: string
}

const VARIANT_ICON: Record<RudiToastVariant, string> = {
  info: 'lucide:info',
  success: 'lucide:circle-check',
  warning: 'lucide:triangle-alert',
  error: 'lucide:circle-alert',
}

// There's one region per app.
/** What had focus before it moved into the region. */
let origin: HTMLElement | null = null
/** False while a pointer is in use. Keyboards and screen readers stay in the region. */
let keyboard = false

// A component of its own: a toast that re-rendered as a press began would lose the press.
function WatchModality() {
  keyboard = useFocusVisible().isFocusVisible
  return null
}

const watchRegion = (region: HTMLDivElement | null) =>
  region?.addEventListener('focusin', ({ relatedTarget }) => {
    if (!region.contains(relatedTarget as Node | null)) origin = relatedTarget as HTMLElement | null
  })

/**
 * Keeps focus in a sensible place when the toast that has it is removed. React Aria does this only
 * for `alertdialog` toasts, so with `role="group"` focus would drop to `body`, and the region would
 * keep the other toasts' timers paused. Call while `toast` is still in the page.
 */
function handOffFocus(toast: Element) {
  if (!toast.contains(document.activeElement)) return
  const region = toast.closest('.rudi-toast-region')!
  // A live list: it has the toasts that are in the page whenever it's read.
  const toasts = region.getElementsByClassName('rudi-toast') as HTMLCollectionOf<HTMLElement>
  const index = [...toasts].indexOf(toast as HTMLElement)
  // After React has removed the toast: it ignores focus events while it updates the page.
  queueMicrotask(() => {
    // The nearest newer toast, as React Aria does, or else the newest left.
    const next = toasts[Math.max(index - 1, 0)] ?? toasts[toasts.length - 1]
    // With no toast left, React Aria restores focus. Focus moved by the app stays where it is.
    if (!next?.isConnected || document.activeElement !== document.body) return
    // Read before focusing: arriving from `body` resets it.
    const back = origin
    next.focus()
    if (keyboard) return
    // A pointer user leaves the region, or the timers would stay paused after the pointer does.
    next.blur()
    back?.focus({ preventScroll: true })
  })
}

function RudiToast({
  toast,
  closeLabel,
}: {
  toast: QueuedToast<RudiToastContent>
  closeLabel: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  // A layout effect's cleanup runs while the toast is still in the page, however it was closed.
  useLayoutEffect(() => {
    const element = ref.current!
    return () => handOffFocus(element)
  }, [])
  const state = useContext(ToastStateContext)
  const { title, description, variant, action } = toast.content
  const runAction = () => {
    action?.onPress?.()
    state?.close(toast.key)
  }

  return (
    <Toast
      ref={ref}
      toast={toast}
      className={cn('rudi-toast', `rudi-toast--${variant}`)}
      // React Aria uses `alertdialog`, which browsers report as a second alert around the one in the
      // content: Orca then read each toast four times. The content's own `alert` still announces it.
      render={(domProps) => <div {...domProps} role="group" aria-modal={undefined} />}
    >
      <RudiIcon icon={VARIANT_ICON[variant]} size="md" className="rudi-toast__icon" />
      <ToastContent className="rudi-toast__content">
        <Text slot="title" className="rudi-toast__title">
          {title}
        </Text>
        {description && (
          <Text slot="description" className="rudi-toast__description">
            {description}
          </Text>
        )}
        {action &&
          (action.href ? (
            <AriaLink href={action.href} onPress={runAction} className="rudi-toast__action">
              {action.label}
            </AriaLink>
          ) : (
            <AriaButton onPress={runAction} className="rudi-toast__action">
              {action.label}
            </AriaButton>
          ))}
      </ToastContent>
      <RudiIconButton
        aria-label={closeLabel}
        variant="ghost"
        size="sm"
        className="rudi-toast__close"
        onPress={() => state?.close(toast.key)}
      >
        <RudiIcon icon="lucide:x" size="sm" />
      </RudiIconButton>
    </Toast>
  )
}

/**
 * Renders toasts queued with `rudiToast`. Mount exactly one, near the app
 * root. It portals into `document.body` and renders nothing while the queue
 * is empty. The region is an ARIA landmark (F6 moves focus into it) and each
 * toast is announced to screen readers when it appears. When the toast that has focus closes,
 * focus moves to another toast, or back where it was. Queue toasts with `rudiToast`, not
 * through props.
 *
 * @example
 * <RudiToastRegion placement="bottom-end" />
 */
export function RudiToastRegion({
  placement = 'bottom-end',
  'aria-label': ariaLabel,
  closeLabel = 'Close',
  className,
}: RudiToastRegionProps) {
  return (
    <>
      <WatchModality />
      <ToastRegion
        ref={watchRegion}
        queue={toastQueue}
        aria-label={ariaLabel}
        className={cn('rudi-toast-region', `rudi-toast-region--${placement}`, className)}
      >
        {({ toast }) => <RudiToast toast={toast} closeLabel={closeLabel} />}
      </ToastRegion>
    </>
  )
}
