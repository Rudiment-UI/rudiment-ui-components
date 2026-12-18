import { useContext } from 'react'
import type { ReactNode } from 'react'
import {
  Autocomplete,
  Button,
  Input,
  Label,
  ListBox,
  SearchField,
  Select,
  SelectStateContext,
  SelectValue,
  Text,
} from 'react-aria-components'
import { VisuallyHidden, useFilter, useId } from 'react-aria'
import type { Key } from 'react-aria'
import { cn } from '@/utils/cn'
import { ThemedPopover } from '@/utils/ThemedPopover'
import { RudiIcon } from '@/components/Icon/Icon'
import '../Input/field-label.css'
import './search-select.css'

/** Props for `RudiSearchSelect`. */
export interface RudiSearchSelectProps {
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
  /**
   * Word added, in parentheses and visually hidden, to the label of a required field, so the trigger button (which can't carry `aria-required`) still announces it. Used whenever `isRequired` is set, with a visible or hidden label. Translate it with the rest of the UI.
   * @default 'required'
   */
  requiredLabel?: string
  /** The options: `RudiSearchSelectOption` and `RudiSearchSelectSection` elements. Each option needs a unique `id` and a `textValue`. */
  children: ReactNode
  /** Controlled selected option key. Pair with `onSelectionChange`. */
  selectedKey?: Key | null
  /** Initial selected key for an uncontrolled field. */
  defaultSelectedKey?: Key | null
  /** Called with the chosen option's key (not an event). */
  onSelectionChange?: (key: Key | null) => void
  /** Keys of options that cannot be chosen. They still show in the list. */
  disabledKeys?: Iterable<Key>
  /**
   * Text shown on the trigger when nothing is selected.
   * @default 'Select an option'
   */
  placeholder?: string
  /**
   * Accessible name of the search field in the panel.
   * @default 'Search'
   */
  searchLabel?: string
  /**
   * Placeholder text of the search field.
   * @default 'Search'
   */
  searchPlaceholder?: string
  /**
   * Text shown in the panel when no option matches the search.
   * @default 'No results found'
   */
  emptyMessage?: string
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
   * Extra class names for the wrapper element, merged with the component's own classes.
   * The panel renders in `<body>`, outside this element. To style it, use `popoverClassName`.
   */
  className?: string
  /**
   * Extra class names for the panel's popover, merged with `rudi-search-select__popover`. The panel renders in
   * `<body>`, so tokens set on a wrapper don't reach it. Set `--rudi-component-search-select-popover-*` tokens on
   * this class instead, in a stylesheet loaded after `rudiment-ui/styles`.
   *
   * @example
   * // .settings-list { --rudi-component-search-select-popover-bg: #f4f4f5; }
   * <RudiSearchSelect label="Country" popoverClassName="settings-list">…</RudiSearchSelect>
   */
  popoverClassName?: string
}

/** Escape closes the whole panel at once; the search field would otherwise clear its text first. */
function SearchInput({ searchLabel, searchPlaceholder }: { searchLabel: string; searchPlaceholder: string }) {
  const state = useContext(SelectStateContext)
  return (
    <SearchField
      autoFocus
      aria-label={searchLabel}
      className="rudi-search-select__search"
    >
      <RudiIcon icon="lucide:search" size="sm" className="rudi-search-select__search-icon" />
      <Input
        placeholder={searchPlaceholder}
        className="rudi-search-select__search-input"
        onKeyDownCapture={(e) => {
          if (e.key === 'Escape') {
            e.stopPropagation()
            state?.close()
          }
        }}
      />
    </SearchField>
  )
}

/**
 * A select with a search field and optional titled sections. The trigger looks like `RudiSelect`; the panel
 * holds a search field above the options. Use it for a list that is too long to scan or that has natural groups, such
 * as countries by region. Use `RudiSelect` for a short list, and `RudiComboBox` when people should type into the field itself.
 * Build the options from `RudiSearchSelectOption` and `RudiSearchSelectSection`. `label` is required.
 *
 * @example
 * <RudiSearchSelect label="Country" onSelectionChange={setCountry}>
 *   <RudiSearchSelectSection title="Europe">
 *     <RudiSearchSelectOption id="fr" textValue="France">France</RudiSearchSelectOption>
 *   </RudiSearchSelectSection>
 * </RudiSearchSelect>
 */
export function RudiSearchSelect({
  id,
  label,
  labelHidden = false,
  labelPosition = 'top',
  requiredLabel = 'required',
  children,
  selectedKey,
  defaultSelectedKey,
  onSelectionChange,
  disabledKeys,
  placeholder = 'Select an option',
  searchLabel = 'Search',
  searchPlaceholder = 'Search',
  emptyMessage = 'No results found',
  description,
  errorMessage,
  name,
  isRequired,
  isDisabled,
  className,
  popoverClassName,
}: RudiSearchSelectProps) {
  const { contains } = useFilter({ sensitivity: 'base' })
  const isInvalid = !!errorMessage
  const requiredText = `(${requiredLabel})`
  const listNameId = useId()

  return (
    <Select
      id={id}
      selectedKey={selectedKey}
      defaultSelectedKey={defaultSelectedKey}
      onSelectionChange={(key) => onSelectionChange?.(key as Key | null)}
      disabledKeys={disabledKeys}
      placeholder={placeholder}
      name={name}
      isRequired={isRequired}
      isDisabled={isDisabled}
      isInvalid={isInvalid || undefined}
      validationBehavior="aria"
      className={cn(
        'rudi-search-select',
        labelPosition === 'start' && !labelHidden && 'rudi-field--label-start',
        className,
      )}
    >
      {labelHidden ? (
        <VisuallyHidden>
          <Label>
            {label}
            {isRequired && ` ${requiredText}`}
          </Label>
        </VisuallyHidden>
      ) : (
        <Label className="rudi-search-select__label">
          {label}
          {/* The trigger is a button, which can't carry aria-required, so "(required)" goes in the
              name. The space is its own text node: inside the hidden span it would be dropped. */}
          {isRequired && (
            <>
              <span className="rudi-search-select__required" aria-hidden="true">
                {' '}
                *
              </span>
              {' '}
              <VisuallyHidden elementType="span">{requiredText}</VisuallyHidden>
            </>
          )}
        </Label>
      )}
      {/* Button drops aria-invalid passed as a prop, so it goes on the element it renders. */}
      <Button
        className="rudi-search-select__trigger"
        render={(domProps) => <button {...domProps} aria-invalid={isInvalid || undefined} />}
      >
        <SelectValue<{ selectedContent?: ReactNode }> className="rudi-search-select__value">
          {({ selectedItem, defaultChildren }) => selectedItem?.selectedContent ?? defaultChildren}
        </SelectValue>
        <RudiIcon icon="lucide:chevrons-up-down" size="sm" />
      </Button>
      {description && !isInvalid && (
        <Text slot="description" className="rudi-search-select__description">
          {description}
        </Text>
      )}
      {isInvalid && (
        <Text slot="errorMessage" className="rudi-search-select__error">
          {errorMessage}
        </Text>
      )}
      <ThemedPopover
        placement="bottom start"
        offset={4}
        className={cn('rudi-search-select__popover', popoverClassName)}
      >
        {/* The popover's inline max-height holds the room in the viewport. The panel holds the token, so
            the smaller of the two wins. */}
        <div className="rudi-search-select__panel">
          {/* The list is named from this span, not the label: while the panel is open the page is
              inert, and Chromium then drops the label's text. A `hidden` element referenced by
              aria-labelledby still counts. */}
          <span id={listNameId} hidden>
            {label}
            {isRequired ? ` ${requiredText}` : ''}
          </span>
          <Autocomplete filter={(textValue, input) => contains(textValue, input)}>
            <SearchInput searchLabel={searchLabel} searchPlaceholder={searchPlaceholder} />
            <ListBox
              aria-labelledby={listNameId}
              className="rudi-search-select__listbox"
              renderEmptyState={() => <p className="rudi-search-select__empty">{emptyMessage}</p>}
            >
              {children}
            </ListBox>
          </Autocomplete>
        </div>
      </ThemedPopover>
    </Select>
  )
}
