import { ListBoxItem } from 'react-aria-components'
import type { Key } from 'react-aria'
import type { ReactNode } from 'react'
import { RudiIcon } from '@/components/Icon/Icon'

/** Props for `RudiSearchSelectOption`. */
export interface RudiSearchSelectOptionProps {
  /** Unique key of the option. It is what `selectedKey`, `disabledKeys` and `onSelectionChange` use, and what a named form field submits. */
  id: Key
  /**
   * Plain text for the option. The search matches against it and screen readers announce it, so it is required.
   * Set it even when `children` is already a string.
   */
  textValue: string
  /** What the option shows in the list: text, or richer content such as an icon, a name and a code. The trigger shows the same content unless `selectedContent` is set. */
  children: ReactNode
  /** What the trigger shows when this option is selected, in place of `children`. Use it to drop secondary detail, such as a code, from the trigger. */
  selectedContent?: ReactNode
}

interface OptionValue {
  selectedContent?: ReactNode
}

/**
 * One option inside a `RudiSearchSelect` or a `RudiSearchSelectSection`. Not a `RudiOption`: that one belongs to
 * `RudiSelect` and `RudiComboBox`. The selected option shows a check mark.
 *
 * @example
 * <RudiSearchSelectOption id="fr" textValue="France">France</RudiSearchSelectOption>
 */
export function RudiSearchSelectOption({
  id,
  textValue,
  children,
  selectedContent,
}: RudiSearchSelectOptionProps) {
  const value: OptionValue = { selectedContent }
  return (
    <ListBoxItem
      id={id}
      textValue={textValue}
      value={value}
      className="rudi-search-select__option"
    >
      {({ isSelected }) => (
        <>
          <span className="rudi-search-select__option-content">{children}</span>
          {isSelected && (
            <RudiIcon icon="lucide:check" size="sm" className="rudi-search-select__check" />
          )}
        </>
      )}
    </ListBoxItem>
  )
}
