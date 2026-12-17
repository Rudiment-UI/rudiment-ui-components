import React, { forwardRef } from 'react'
import { useTooltip as useTooltipAria } from 'react-aria'
import type { AriaTooltipProps } from 'react-aria'
import { useObjectRef } from '@react-aria/utils'
import { cn } from '@/utils/cn'
import { TrackFocusVisible, useTooltipBehavior } from './useTooltipBehavior'
import './tooltip.css'

// Joins IDREF lists so the trigger keeps the consumer's own description (a hint, an error) next to
// the tooltip's. Returns undefined when empty, so no empty attribute is rendered.
function joinIds(...lists: unknown[]): string | undefined {
  const ids = lists.flatMap((list) => (typeof list === 'string' ? list.split(/\s+/) : []))
  return [...new Set(ids.filter(Boolean))].join(' ') || undefined
}

/** Props for `RudiTooltipTrigger`. */
export interface RudiTooltipTriggerProps {
  /**
   * Milliseconds the pointer must rest on the trigger before the tooltip opens. Keyboard focus
   * opens it immediately.
   * @default 500
   */
  delay?: number
  /**
   * Milliseconds to wait before closing after the pointer leaves the trigger and the tooltip. When
   * focus leaves, the tooltip closes immediately.
   * @default 0
   */
  closeDelay?: number
  /** Exactly two elements: the trigger (a focusable element or component that passes `aria-describedby` on to it, for example `RudiButton`), then the `RudiTooltip`. If the trigger drops `aria-describedby`, the tooltip still appears but screen readers don't announce it. */
  children: [React.ReactElement, React.ReactElement]
}

/**
 * Shows a `RudiTooltip` when its trigger is hovered or gets keyboard focus. Pressing the trigger or
 * `Escape` closes it. The pointer can move onto the tooltip without closing it, and clicks there go
 * to whatever is underneath. A tooltip opened by focus stays open until focus leaves. Takes exactly
 * two children, the trigger element then the `RudiTooltip`. The trigger is linked to the tooltip with
 * `aria-describedby`, so keep the tooltip to short supplementary text, not essential content or
 * interactive controls. The forwarded ref points at the wrapping `span`.
 *
 * @example
 * <RudiTooltipTrigger delay={300}>
 *   <RudiIconButton aria-label="Refresh" onPress={refresh}><RudiIcon icon="mdi:refresh" /></RudiIconButton>
 *   <RudiTooltip>Refresh data</RudiTooltip>
 * </RudiTooltipTrigger>
 */
export const RudiTooltipTrigger = forwardRef<HTMLSpanElement, RudiTooltipTriggerProps>(
  function RudiTooltipTrigger({ delay = 500, closeDelay = 0, children }, ref) {
    const wrapperRef = useObjectRef(ref)
    const { state, isFocusVisibleRef, tooltipId, triggerProps } = useTooltipBehavior(
      { delay, closeDelay },
      wrapperRef,
      () => wrapperRef.current?.querySelector('[role="tooltip"]'),
    )

    // A child rendered by a Server Component can arrive as a lazy reference, which cloneElement
    // can't read. Children.toArray resolves it.
    const [trigger, tooltip] = React.Children.toArray(children) as React.ReactElement<
      Record<string, unknown>
    >[]
    const { 'aria-describedby': ariaDescribedBy, ...eventProps } = triggerProps

    return (
      <span
        ref={wrapperRef}
        className="rudi-tooltip-trigger"
        {...eventProps}
      >
        <TrackFocusVisible isFocusVisibleRef={isFocusVisibleRef} />
        {React.cloneElement(trigger, {
          'aria-describedby': joinIds(trigger.props['aria-describedby'], ariaDescribedBy),
        })}
        {state.isOpen && React.cloneElement(tooltip, { id: tooltipId })}
      </span>
    )
  },
)

/** Props for `RudiTooltip`. Also accepts React Aria's `AriaTooltipProps`. */
export interface RudiTooltipProps extends AriaTooltipProps {
  /** Tooltip text. */
  children: React.ReactNode
  /** Class merged onto the tooltip element. */
  className?: string
}

/**
 * Tooltip bubble. Use only as the second child of `RudiTooltipTrigger`, which controls when it
 * appears and where the open state comes from.
 *
 * @example
 * <RudiTooltip>Copy to clipboard</RudiTooltip>
 */
export const RudiTooltip = forwardRef<HTMLSpanElement, RudiTooltipProps>(
  function RudiTooltip({ children, className, ...props }, ref) {
    const { tooltipProps } = useTooltipAria(props)

    return (
      <span
        {...tooltipProps}
        ref={ref}
        className={cn('rudi-tooltip', className)}
        role="tooltip"
      >
        {children}
      </span>
    )
  },
)
