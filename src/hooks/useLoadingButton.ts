import { mergeProps, useButton, useFocusable } from 'react-aria'
import type { AriaButtonProps } from 'react-aria'
import type { ButtonHTMLAttributes, RefObject } from 'react'

/**
 * Button behavior with a loading state, for building custom buttons. Wraps React Aria's `useButton`.
 * While `isLoading`, the button ignores presses and sets `aria-busy` and `aria-disabled`, but not
 * `disabled`, so it keeps keyboard focus. Style it with `[aria-disabled='true']`.
 * Spread the returned `buttonProps` on a `<button>`; `RudiButton` uses this internally.
 *
 * @example
 * const ref = useRef<HTMLButtonElement>(null)
 * const { buttonProps } = useLoadingButton({ onPress: save }, isSaving, ref)
 * return <button {...buttonProps} ref={ref}>Save</button>
 */
export function useLoadingButton(
  ariaProps: AriaButtonProps,
  isLoading: boolean,
  ref: RefObject<HTMLButtonElement | null>,
  // Named, so the emitted .d.ts refers to the consumer's own React types. Inferred, it inlines every
  // attribute as @types/react 19 spells it, which doesn't compile against @types/react 18.
): { buttonProps: ButtonHTMLAttributes<HTMLButtonElement> } {
  const isDisabled = Boolean(ariaProps.isDisabled)
  // Disabled here means no press reaches the app or the form. It also drops the focus and key handlers,
  // which a loading button still needs because it can be focused.
  const { buttonProps } = useButton({ ...ariaProps, isDisabled: isDisabled || isLoading }, ref)
  const { onFocus, onBlur, onFocusChange, onKeyDown, onKeyUp, excludeFromTabOrder } = ariaProps
  const { focusableProps } = useFocusable(
    { onFocus, onBlur, onFocusChange, onKeyDown, onKeyUp, excludeFromTabOrder, isDisabled: isDisabled || !isLoading },
    ref,
  )
  if (!isLoading) return { buttonProps }
  // A menu trigger adds its own key handler here, even to a disabled button, and would open the menu.
  const { onKeyDown: _opensMenu, ...inertProps } = buttonProps
  return {
    buttonProps: {
      ...mergeProps(inertProps, focusableProps),
      disabled: isDisabled,
      'aria-disabled': true,
      'aria-busy': true,
    },
  }
}
