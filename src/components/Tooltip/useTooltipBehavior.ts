import { useEffect, useRef } from 'react'
import { mergeProps, useFocusVisible, useFocusWithin, useTooltipTrigger } from 'react-aria'
import { useTooltipTriggerState, type TooltipTriggerProps } from 'react-stately'

/**
 * Whether a point is over the tooltip, or on a straight path to it from the edge of the trigger that
 * faces it. The path narrows or widens from the trigger's width to the tooltip's, so it covers
 * diagonal moves but not the controls on either side of the trigger.
 */
function isOnTooltipPath(x: number, y: number, trigger: DOMRect, tooltip: DOMRect, isTurned = false): boolean {
  // A tooltip beside the trigger is turned to sit above it. Once only: boxes that overlap on neither
  // axis are still side by side after a turn.
  const turn = isTurned ? 0 : tooltip.left > trigger.right ? -1 : tooltip.right < trigger.left ? 1 : 0
  if (turn) {
    const turned = (box: DOMRect) =>
      new DOMRect(box.top, turn > 0 ? box.left : -box.right, box.height, box.width)
    return isOnTooltipPath(y, turn * x, turned(trigger), turned(tooltip), true)
  }
  const sideAt = (from: number, to: number, reachedAt: number) =>
    from + (to - from) * Math.min(1, (trigger.top - y) / (trigger.top - reachedAt))
  const left = sideAt(trigger.left, tooltip.left, tooltip.left > trigger.left ? tooltip.top : tooltip.bottom)
  const right = sideAt(trigger.right, tooltip.right, tooltip.right < trigger.right ? tooltip.top : tooltip.bottom)
  return y >= tooltip.top && y <= trigger.top && x >= left && x <= right
}

/**
 * Keeps the ref from `useTooltipBehavior` current. A separate component, so that the trigger doesn't
 * render again when the input method changes, which happens at the start of a press. An icon that
 * renders then gets a new element under the pointer, and the press is lost.
 */
export function TrackFocusVisible({ isFocusVisibleRef }: { isFocusVisibleRef: { current: boolean } }) {
  isFocusVisibleRef.current = useFocusVisible().isFocusVisible
  // In Firefox, Tab moves focus before React renders the change from mouse to keyboard. Without this,
  // the first Tab after a click opens no tooltip.
  useEffect(() => {
    const onKeyDown = ({ key }: KeyboardEvent) => {
      if (key === 'Tab') isFocusVisibleRef.current = true
    }
    const onPointerDown = () => {
      isFocusVisibleRef.current = false
    }
    document.addEventListener('keydown', onKeyDown, true)
    document.addEventListener('pointerdown', onPointerDown, true)
    return () => {
      document.removeEventListener('keydown', onKeyDown, true)
      document.removeEventListener('pointerdown', onPointerDown, true)
    }
  }, [isFocusVisibleRef])
  return null
}

/**
 * When a tooltip opens and closes, shared by `RudiTooltipTrigger` and the rail tooltip of
 * `RudiNavItem`. Spread `triggerProps` on the element at `areaRef`, and render `TrackFocusVisible`
 * beside it. The tooltip needs `pointer-events: none`, because hovering it is worked out from the
 * pointer's position.
 */
export function useTooltipBehavior(
  props: TooltipTriggerProps,
  /** The element that opens the tooltip. */
  areaRef: React.RefObject<HTMLElement | null>,
  findTooltip: () => Element | null | undefined,
) {
  const state = useTooltipTriggerState(props)
  const isHeldByFocus = useRef(false)
  const isLeaving = useRef(false)
  const isFocusVisibleRef = useRef(false)

  const {
    // Replaced by useFocusWithin, which also works on a wrapper and tells focus from hover.
    triggerProps: { onFocus: _onFocus, onBlur: _onBlur, tabIndex: _tabIndex, ...triggerProps },
    tooltipProps,
  } = useTooltipTrigger(
    // Its press handlers miss a trigger that stops propagation, and close on any other key.
    { ...props, shouldCloseOnPress: false },
    {
      ...state,
      // Leaving the trigger cancels a pending open. Once open, the effect below decides.
      close: (immediate) => {
        if (immediate || !state.isOpen) state.close(immediate)
      },
    },
    areaRef,
  )

  const { focusWithinProps } = useFocusWithin({
    isDisabled: props.isDisabled,
    onFocusWithin: (e) => {
      // A text field matches :focus-visible on a click too, which would undo closing on press.
      if (!isFocusVisibleRef.current || !e.target.matches(':focus-visible')) return
      isHeldByFocus.current = true
      state.open(true)
    },
    onBlurWithin: () => {
      isHeldByFocus.current = false
      state.close(true)
    },
  })

  // The tooltip ignores pointer events so that it never blocks a control under it, so hovering it
  // (WCAG 1.4.13) is worked out from where the pointer is.
  useEffect(() => {
    if (!state.isOpen) {
      isHeldByFocus.current = false
      isLeaving.current = false
      return
    }
    const onPointerChange = (e: PointerEvent) => {
      const area = areaRef.current
      const tooltip = findTooltip()
      if (isHeldByFocus.current || !area || !tooltip) return
      const isInside =
        e.type !== 'pointerleave' &&
        (e.composedPath().includes(area) ||
          isOnTooltipPath(e.clientX, e.clientY, area.getBoundingClientRect(), tooltip.getBoundingClientRect()))
      if (!isInside) {
        isLeaving.current = true
        state.close()
      } else if (isLeaving.current) {
        isLeaving.current = false
        state.open(true)
      }
    }
    const root = document.documentElement
    document.addEventListener('pointermove', onPointerChange)
    // Entering an iframe or scrolling moves the pointer off the trigger without a pointermove.
    document.addEventListener('pointerover', onPointerChange)
    root.addEventListener('pointerleave', onPointerChange)
    return () => {
      document.removeEventListener('pointermove', onPointerChange)
      document.removeEventListener('pointerover', onPointerChange)
      root.removeEventListener('pointerleave', onPointerChange)
    }
  }, [state, areaRef, findTooltip])

  return {
    state,
    isFocusVisibleRef,
    isHeldByFocus,
    tooltipId: tooltipProps.id,
    triggerProps: {
      ...mergeProps(triggerProps, focusWithinProps),
      // Capture, because React Aria buttons stop press events from bubbling. Closing waits until the
      // trigger has handled the event, for the reason given at TrackFocusVisible.
      onPointerDownCapture: () => {
        setTimeout(() => state.close(true))
      },
      onKeyDownCapture: (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') state.close(true)
      },
    },
  }
}
