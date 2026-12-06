import { Header, ListBoxSection } from 'react-aria-components'
import type { ReactNode } from 'react'

/** Props for `RudiSearchSelectSection`. */
export interface RudiSearchSelectSectionProps {
  /** Visible heading of the group. It also names the group for screen readers. */
  title: string
  /** The `RudiSearchSelectOption` elements in this group. */
  children: ReactNode
}

/**
 * A titled group of options inside a `RudiSearchSelect`. A section with no options left after the search is hidden.
 *
 * @example
 * <RudiSearchSelectSection title="Europe">
 *   <RudiSearchSelectOption id="fr" textValue="France">France</RudiSearchSelectOption>
 * </RudiSearchSelectSection>
 */
export function RudiSearchSelectSection({ title, children }: RudiSearchSelectSectionProps) {
  return (
    <ListBoxSection className="rudi-search-select__section">
      <Header className="rudi-search-select__heading">{title}</Header>
      {children}
    </ListBoxSection>
  )
}
