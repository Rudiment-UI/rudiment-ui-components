import { useRef, useState, useLayoutEffect } from 'react'
import { useComboBoxState, type ComboBoxState, type ComboBoxStateOptions } from 'react-stately'
import {
  useComboBox,
  useButton,
  useListBox,
  useOption,
  usePopover,
  useFilter,
  DismissButton,
  Overlay,
  VisuallyHidden,
} from 'react-aria'
import { useEvent } from '@react-aria/utils'
import type { CSSProperties, ReactNode, RefObject } from 'react'
import type { Key } from 'react-aria'
import { cn } from '@/utils/cn'
import type { DomRef } from '@/utils/domRef'
import { overlayTheme } from '@/utils/overlayTheme'
import { RudiIcon } from '@/components/Icon/Icon'
import '../Input/field-label.css'
import './combo-box.css'

// Static `RudiOption` children: react-stately's collection children minus the render function.
type StaticOptions<T> = Exclude<ComboBoxStateOptions<T>['children'], undefined | ((item: T) => unknown)>

/**
 * Props for `RudiComboBox`.
 *
 * @typeParam T - The type of each item in `items`.
 * @typeParam I - The type of `items` itself, inferred. A `children` function is allowed only when `items` is set,
 * because React Aria needs the data to call it. Leave it out when you name the type, as in `RudiComboBoxProps<City>`.
 */
export interface RudiComboBoxProps<T extends object, I extends Iterable<T> | undefined = Iterable<T> | undefined> {
  /**
   * `id` for the `<input>`. Set it to link to the field, for example from a `RudiForm` error with a matching `fieldId`. The label and help text stay wired to it. Generated when unset.
   */
  id?: string
  /** Visible label. Required for accessibility. */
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
  /**
   * The options as data, rendered by a `children` function. Leave it out when `children` lists the options as
   * static `RudiOption` elements. Either way, give rich option content a `textValue` so it can be filtered.
   */
  items?: Iterable<T> & I
  /**
   * The options: static `RudiOption` elements for a fixed list, or, with `items`, a function that returns a `RudiOption` for each item.
   */
  children: StaticOptions<T> | (I extends undefined ? never : (item: T) => ReactNode)
  /** The selected option key (controlled). */
  selectedKey?: Key | null
  /** The initially selected option key (uncontrolled). */
  defaultSelectedKey?: Key | null
  /**
   * Called with the newly selected key, or `null` when the selection is cleared. When you control both
   * `selectedKey` and `inputValue`, this also runs with the current key when the field loses focus, so
   * that you can reset the text. Compare the key with the current one before you open a dialog or save.
   */
  onSelectionChange?: (key: Key | null) => void
  /** The text in the input (controlled). */
  inputValue?: string
  /** The initial text in the input (uncontrolled). */
  defaultInputValue?: string
  /** Called with the input text whenever it changes. */
  onInputChange?: (value: string) => void
  /** Hint text shown in the input while it is empty. */
  placeholder?: string
  /** Help text under the field. Hidden while `errorMessage` is shown. */
  description?: string
  /** Error text shown under the field. Setting it marks the field invalid. */
  errorMessage?: string
  /**
   * Marks the field required and adds an asterisk to the label.
   * @default false
   */
  isRequired?: boolean
  /**
   * Disables the input and the chevron button.
   * @default false
   */
  isDisabled?: boolean
  /**
   * Keys of options that can't be chosen. They stay visible, look disabled, and arrow keys skip them.
   */
  disabledKeys?: Iterable<Key>
  /** Form field name. The input's text is submitted under this name. */
  name?: string
  /** What opens the list: typing (`input`), focusing the field (`focus`), or only the arrow keys / chevron button (`manual`).
   * @default 'input'
   */
  menuTrigger?: 'focus' | 'input' | 'manual'
  /** Keep typed text that matches no option instead of reverting to the selected option on blur. */
  allowsCustomValue?: boolean
  /**
   * Message shown in the popover when the typed text matches no option.
   * @default 'No matches'
   */
  emptyMessage?: string
  /**
   * Extra class names for the wrapper element, merged with the component's own classes.
   * The list renders in `<body>`, outside this element. To style it, use `popoverClassName`.
   */
  className?: string
  /**
   * Extra class names for the list's popover, merged with `rudi-combo-box__popover`. The list renders in
   * `<body>`, so tokens set on a wrapper don't reach it. Set `--rudi-component-combo-box-popover-*` tokens on
   * this class instead, in a stylesheet loaded after `rudiment-ui/styles`.
   *
   * @example
   * // .settings-list { --rudi-component-combo-box-popover-bg: #f4f4f5; }
   * <RudiComboBox label="City" popoverClassName="settings-list" items={cities}>…</RudiComboBox>
   */
  popoverClassName?: string
}

interface PopoverInternalProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  state: ComboBoxState<any>
  triggerRef: RefObject<HTMLDivElement | null>
  popoverRef: DomRef<HTMLDivElement>
  className?: string
  children: ReactNode
}

function Popover({ state, triggerRef, popoverRef, className, children }: PopoverInternalProps) {
  const { popoverProps } = usePopover(
    { triggerRef, popoverRef, isNonModal: true, placement: 'bottom start', offset: 4 },
    state,
  )
  // Match the popover to the field width.
  const [triggerWidth, setTriggerWidth] = useState<number>()
  useLayoutEffect(() => {
    setTriggerWidth(triggerRef.current?.offsetWidth)
  }, [triggerRef])

  const { theme, style: themeStyle } = overlayTheme(triggerRef.current)
  const style = {
    ...themeStyle,
    ...popoverProps.style,
    ...(triggerWidth ? { '--trigger-width': `${triggerWidth}px` } : {}),
  } as CSSProperties

  // A portal keeps the list clear of ancestors that clip or scroll, such as a table.
  return (
    <Overlay disableFocusManagement>
      <div
        {...popoverProps}
        data-theme={theme}
        ref={popoverRef}
        style={style}
        className={cn('rudi-combo-box__popover', className)}
      >
        {children}
        <DismissButton onDismiss={state.close} />
      </div>
    </Overlay>
  )
}

interface ListBoxInternalProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  state: ComboBoxState<any>
  listBoxRef: DomRef<HTMLUListElement>
  [key: string]: unknown
}

function ListBox({ state, listBoxRef, ...props }: ListBoxInternalProps) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { listBoxProps } = useListBox(props as any, state, listBoxRef)
  return (
    <ul {...listBoxProps} ref={listBoxRef} className="rudi-combo-box__listbox">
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
  state: ComboBoxState<any>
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
      className="rudi-combo-box__option"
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
 * A searchable select: a text input that filters a list of options by case- and accent-insensitive substring
 * match. Options are `RudiOption` elements, the same as `RudiSelect`: static children for a fixed list, or `items`
 * plus a `children` function. Prefer `RudiSelect` for short lists.
 * `label` is required. The text in the input, not the selected key, is what a `name`d form field submits.
 *
 * @example
 * <RudiComboBox label="City" items={cities} onSelectionChange={setCity}>
 *   {(c) => <RudiOption key={c.id}>{c.name}</RudiOption>}
 * </RudiComboBox>
 *
 * @example
 * <RudiComboBox label="Time zone">
 *   <RudiOption key="utc">UTC</RudiOption>
 *   <RudiOption key="est">Eastern Time</RudiOption>
 *   <RudiOption key="pst">Pacific Time</RudiOption>
 * </RudiComboBox>
 */
export function RudiComboBox<T extends object, I extends Iterable<T> | undefined = undefined>(props: RudiComboBoxProps<T, I>) {
  const {
    label,
    labelHidden = false,
    labelPosition = 'top',
    description,
    errorMessage,
    isRequired = false,
    isDisabled = false,
    menuTrigger = 'input',
    emptyMessage = 'No matches',
    placeholder,
    className,
    popoverClassName,
  } = props

  const { contains } = useFilter({ sensitivity: 'base' })
  const isInvalid = !!errorMessage

  // `items` is passed as `defaultItems`: react-stately treats `items` as
  // externally filtered and skips `defaultFilter`. The collection is still
  // rebuilt from it on every render, so changing `items` works as expected.
  // With static children both are undefined and the collection, still
  // filtered by `defaultFilter`, is built from the children.
  const ariaProps = {
    ...props,
    items: undefined,
    defaultItems: props.items,
    menuTrigger,
    isRequired,
    isDisabled,
    isInvalid,
    validationBehavior: 'aria' as const,
    allowsEmptyCollection: true,
    defaultFilter: contains,
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const state = useComboBoxState<T>(ariaProps as any)

  const fieldRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const listBoxRef = useRef<HTMLUListElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)

  const {
    labelProps,
    inputProps,
    listBoxProps,
    buttonProps: triggerProps,
    descriptionProps,
    errorMessageProps,
  } = useComboBox(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    { ...(ariaProps as any), inputRef, buttonRef, listBoxRef, popoverRef },
    state,
  )

  // When a dialog opened from here closes, its FocusScope sends this event to the input before it
  // moves focus back. useComboBox cancels it, as a collection that focuses its own items would, and
  // then focuses nothing. `setOpen` undoes the open that `menuTrigger="focus"` runs on every focus.
  useEvent(inputRef, 'react-aria-focus-scope-restore', () => {
    inputRef.current?.focus({ preventScroll: true })
    state.setOpen(false)
  })

  const { buttonProps } = useButton(triggerProps, buttonRef)
  const isEmpty = state.collection.size === 0

  return (
    <div
      className={cn(
        'rudi-combo-box',
        labelPosition === 'start' && !labelHidden && 'rudi-field--label-start',
        className,
      )}
    >
      {labelHidden ? (
        <VisuallyHidden>
          <label {...labelProps}>{label}</label>
        </VisuallyHidden>
      ) : (
        <label {...labelProps} className="rudi-combo-box__label">
          {label}
          {isRequired && (
            <span className="rudi-combo-box__required" aria-hidden="true">
              {' '}
              *
            </span>
          )}
        </label>
      )}
      <div
        ref={fieldRef}
        className={cn(
          'rudi-combo-box__field',
          isInvalid && 'rudi-combo-box__field--error',
          isDisabled && 'rudi-combo-box__field--disabled',
        )}
      >
        <input
          {...inputProps}
          ref={inputRef}
          placeholder={placeholder}
          className="rudi-combo-box__input"
        />
        <button {...buttonProps} ref={buttonRef} className="rudi-combo-box__button">
          <RudiIcon icon="lucide:chevrons-up-down" size="sm" />
        </button>
      </div>
      {state.isOpen && (
        <Popover
          state={state}
          triggerRef={fieldRef}
          popoverRef={popoverRef}
          className={popoverClassName}
        >
          <ListBox {...listBoxProps} state={state} listBoxRef={listBoxRef} />
          {isEmpty && <p className="rudi-combo-box__empty">{emptyMessage}</p>}
        </Popover>
      )}
      {description && !isInvalid && (
        <p {...descriptionProps} className="rudi-combo-box__description">
          {description}
        </p>
      )}
      {isInvalid && (
        <p {...errorMessageProps} className="rudi-combo-box__error">
          {errorMessage}
        </p>
      )}
    </div>
  )
}
