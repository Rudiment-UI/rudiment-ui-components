import { useRef } from 'react'
import { useSelectState, type SelectState, type SelectStateOptions } from 'react-stately'
import {
  useSelect,
  useButton,
  useListBox,
  useOption,
  usePopover,
  FocusScope,
  HiddenSelect,
  Overlay,
  useId,
} from 'react-aria'
import { useExitAnimation } from '@react-aria/utils'
import type { RefObject } from 'react'
import type { Key } from 'react-aria'
import { VisuallyHidden } from 'react-aria'
import { cn } from '@/utils/cn'
import type { DomRef } from '@/utils/domRef'
import { overlayTheme } from '@/utils/overlayTheme'
import { FieldLabelRow } from '../Input/FieldLabelRow'
import './select.css'

/** Props for `RudiSelect`. */
export interface RudiSelectProps<T extends object> {
  /**
   * `id` for the trigger `<button>`. Set it to link to the field, for example from a `RudiForm` error with a matching `fieldId`. The label and help text stay wired to it. Generated when unset.
   */
  id?: string
  /** Visible label and the field's accessible name. Required. */
  label: string
  /**
   * Hides the label visually but keeps it as the accessible name. A required field is still announced as required.
   * @default false
   */
  labelHidden?: boolean
  /**
   * Places the label above the control, or beside it at the start of the row, such as "Sort by" in a toolbar. Ignored with `labelHidden`.
   * @default 'top'
   */
  labelPosition?: 'top' | 'start'
  /** Content at the end of the label row, such as a "Forgot password?" link. It comes before the field in the Tab order. */
  labelEnd?: React.ReactNode
  /**
   * Word added, in parentheses and visually hidden, to the label of a required select, so a trigger button (which can't carry `aria-required`) still announces it. Used whenever `isRequired` is set, with a visible or hidden label. Translate it with the rest of the UI.
   * @default 'required'
   */
  requiredLabel?: string
  /**
   * The options as data, rendered by a `children` function. Give items an `id` or `key` for stable selection.
   * A `children` function needs `items`: without it, React Aria throws at render. Leave it out when `children`
   * lists the options as static `RudiOption` elements. Either way, in Next.js, write the options in a `'use client'` file.
   */
  items?: Iterable<T>
  /**
   * The options: static `RudiOption` elements for a fixed list, or, with `items`, a function that returns a `RudiOption` for each item.
   * In Next.js, write either form in a `'use client'` file. Static `RudiOption` children written in a Server Component
   * fail the build with an `Unknown element` error, and a Server Component can't pass a function.
   */
  children: NonNullable<SelectStateOptions<T>['children']> | ((item: T) => React.ReactNode)
  /** Controlled selected option key. Pair with `onSelectionChange`. */
  selectedKey?: Key | null
  /** Initial selected key for an uncontrolled select. */
  defaultSelectedKey?: Key | null
  /** Called with the chosen option's key (not an event). */
  onSelectionChange?: (key: Key | null) => void
  /**
   * Text shown when nothing is selected.
   * @default 'Select an option'
   */
  placeholder?: string
  /** Help text under the field. Hidden while `errorMessage` is shown. */
  description?: string
  /** Error text shown under the field. Setting it marks the field invalid. */
  errorMessage?: string
  /** Form field name. The selected option's key is submitted under this name in a native form. */
  name?: string
  /** Marks the field required for assistive tech and adds an asterisk to the label. It does not block native form submission. */
  isRequired?: boolean
  /** Disables the field. */
  isDisabled?: boolean
  /**
   * Keys of options that can't be chosen. They stay visible, look disabled, and arrow keys and typeahead skip them.
   */
  disabledKeys?: Iterable<Key>
  /**
   * Extra class names for the wrapper element, merged with the component's own classes.
   * The list renders in `<body>`, outside this element. To style it, use `popoverClassName`.
   */
  className?: string
  /**
   * Extra class names for the list's popover, merged with `rudi-select__popover`. The list renders in
   * `<body>`, so tokens set on a wrapper don't reach it. Set `--rudi-component-select-popover-*` tokens on
   * this class instead, in a stylesheet loaded after `rudiment-ui/styles`. The class stays on the popover
   * until it unmounts.
   *
   * @example
   * // .settings-list { --rudi-component-select-popover-bg: #f4f4f5; }
   * <RudiSelect label="Region" popoverClassName="settings-list" items={regions}>…</RudiSelect>
   */
  popoverClassName?: string
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function ChevronIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  )
}

interface PopoverInternalProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  state: SelectState<any>
  triggerRef: RefObject<HTMLButtonElement | null>
  popoverRef: DomRef<HTMLDivElement>
  className?: string
  children: React.ReactNode
}

function Popover({
  state,
  triggerRef,
  popoverRef,
  className,
  children,
}: PopoverInternalProps) {
  // usePopover centers under the trigger by default; anchor to its start edge instead.
  const { popoverProps } = usePopover(
    { triggerRef, popoverRef, placement: 'bottom start', offset: 4 },
    state,
  )
  // The hooks API doesn't set --trigger-width (only react-aria-components does), so supply it.
  const triggerWidth = triggerRef.current?.offsetWidth
  const { theme, style: themeStyle } = overlayTheme(triggerRef.current)
  // A portal keeps the list clear of ancestors that clip or scroll, such as a table.
  return (
    <Overlay disableFocusManagement>
      <div
        {...popoverProps}
        data-theme={theme}
        style={{
          ...themeStyle,
          ...popoverProps.style,
          ...(triggerWidth ? { '--trigger-width': `${triggerWidth}px` } : {}),
        } as React.CSSProperties}
        ref={popoverRef}
        className={cn('rudi-select__popover', className)}
      >
        {children}
      </div>
    </Overlay>
  )
}

interface ListBoxInternalProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  state: SelectState<any>
  listBoxRef: DomRef<HTMLUListElement>
  [key: string]: unknown
}

function ListBox({ state, listBoxRef, ...props }: ListBoxInternalProps) {
  const { listBoxProps } = useListBox(props, state, listBoxRef)
  return (
    <ul {...listBoxProps} ref={listBoxRef} className="rudi-select__listbox">
      {[...state.collection].map((item) => (
        <Option key={item.key} item={item} state={state} />
      ))}
    </ul>
  )
}

interface OptionInternalProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  item: any
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  state: SelectState<any>
}

function Option({ item, state }: OptionInternalProps) {
  const optionRef = useRef<HTMLLIElement>(null)
  const { optionProps, isSelected, isFocused, isFocusVisible, isDisabled } = useOption(
    { key: item.key },
    state,
    optionRef,
  )
  return (
    <li
      {...optionProps}
      ref={optionRef}
      className="rudi-select__option"
      data-focused={isFocused}
      data-focus-visible={isFocusVisible || undefined}
      data-disabled={isDisabled || undefined}
      aria-selected={isSelected}
    >
      {item.rendered}
    </li>
  )
}

/**
 * A dropdown for choosing one option from a list. List a fixed set of options as `RudiOption` children, or pass
 * data via `items` and render each entry with a `RudiOption` from a `children` function. `label` is required.
 * Use `RudiComboBox` when the list is long enough to need search.
 *
 * @example
 * <RudiSelect label="Country" items={countries} onSelectionChange={setCountry}>
 *   {(c) => <RudiOption key={c.id}>{c.name}</RudiOption>}
 * </RudiSelect>
 *
 * @example
 * <RudiSelect label="Size" defaultSelectedKey="m">
 *   <RudiOption key="s">Small</RudiOption>
 *   <RudiOption key="m">Medium</RudiOption>
 *   <RudiOption key="l">Large</RudiOption>
 * </RudiSelect>
 */
export function RudiSelect<T extends object>(props: RudiSelectProps<T>) {
  // Invalid follows `errorMessage`, as in RudiComboBox. `useSelect` doesn't put `aria-invalid` on the
  // trigger, so it's set on the <button> below.
  const isInvalid = !!props.errorMessage
  const requiredText = `(${props.requiredLabel ?? 'required'})`
  const ariaProps = { ...props, isInvalid, validationBehavior: 'aria' as const }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const state = useSelectState(ariaProps as any)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)
  const listBoxRef = useRef<HTMLUListElement>(null)
  const listNameId = useId()
  // Keeps the list mounted for one more render after it closes. If choosing an option opens a dialog,
  // the dialog remembers the option as the place to return focus to. React Aria swaps that for the
  // trigger when the list's FocusScope unmounts, but only if the dialog has mounted by then.
  const isExiting = useExitAnimation(popoverRef, state.isOpen)

  const {
    labelProps,
    triggerProps,
    valueProps,
    menuProps,
    descriptionProps,
    errorMessageProps,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } = useSelect(ariaProps as any, state, triggerRef)

  const { buttonProps } = useButton(triggerProps, triggerRef)

  return (
    <div
      className={cn(
        'rudi-select',
        props.labelPosition === 'start' && !props.labelHidden && 'rudi-field--label-start',
        props.className,
      )}
    >
      <FieldLabelRow end={props.labelEnd}>
        {props.labelHidden ? (
          <VisuallyHidden>
            <label {...labelProps}>
              {props.label}
              {props.isRequired && ` ${requiredText}`}
            </label>
          </VisuallyHidden>
        ) : (
          <label {...labelProps} className="rudi-select__label">
            {props.label}
            {/* The trigger is a button, which can't carry aria-required, so "(required)" goes in the
                name. The space is its own text node: inside the hidden span it would be dropped. */}
            {props.isRequired && (
              <>
                <span className="rudi-select__required" aria-hidden="true">
                  {' '}
                  *
                </span>
                {' '}
                <VisuallyHidden elementType="span">{requiredText}</VisuallyHidden>
              </>
            )}
          </label>
        )}
      </FieldLabelRow>
      <HiddenSelect
        state={state}
        triggerRef={triggerRef}
        label={props.label}
        name={props.name}
        isDisabled={props.isDisabled}
      />
      <button
        {...buttonProps}
        aria-invalid={isInvalid || undefined}
        ref={triggerRef}
        className={cn(
          'rudi-select__trigger',
          props.errorMessage && 'rudi-select__trigger--error',
        )}
      >
        <span {...valueProps}>
          {state.selectedItem
            ? state.selectedItem.rendered
            : props.placeholder || 'Select an option'}
        </span>
        <ChevronIcon aria-hidden="true" />
      </button>
      {(state.isOpen || isExiting) && (
        <Popover
          state={state}
          triggerRef={triggerRef}
          popoverRef={popoverRef}
          className={props.popoverClassName}
        >
          {/* The list is named from this span, not the label: while the list is open the page is
              inert, and Chromium then names it from the label's aria-hidden asterisk and drops the
              clipped "(required)". A `hidden` element referenced by aria-labelledby still counts. */}
          <span id={listNameId} hidden>
            {props.label}
            {props.isRequired ? ` ${requiredText}` : ''}
          </span>
          {/* Opening moves focus into the list and hides the rest of the page, so keep focus in
              the list until it closes, then hand it back to the trigger. */}
          <FocusScope contain={!isExiting} restoreFocus>
            <ListBox
              {...menuProps}
              aria-labelledby={listNameId}
              state={state}
              listBoxRef={listBoxRef}
            />
          </FocusScope>
        </Popover>
      )}
      {props.description && !props.errorMessage && (
        <p {...descriptionProps} className="rudi-select__description">
          {props.description}
        </p>
      )}
      {props.errorMessage && (
        <p {...errorMessageProps} className="rudi-select__error">
          {props.errorMessage}
        </p>
      )}
    </div>
  )
}
