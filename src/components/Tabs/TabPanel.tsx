import {
  TabPanel as AriaTabPanel,
  type TabPanelProps as AriaTabPanelProps,
} from 'react-aria-components'
import { cn } from '@/utils/cn'

/** Props for `RudiTabPanel`. Inherits `shouldForceMount` from React Aria's `TabPanel`. */
export interface RudiTabPanelProps extends Omit<AriaTabPanelProps, 'className' | 'style' | 'id'> {
  /**
   * Must match the `id` of the `RudiTab` that controls this panel. Changing it on a mounted panel
   * remounts the panel's content, so focus and unsaved input inside the panel are lost. Put
   * content that must persist outside the panel.
   */
  id: string
  /** Class merged onto the panel element. */
  className?: string
}

/**
 * Content shown when its tab is selected. Only the selected panel is rendered. Its `id` must match
 * a `RudiTab` `id`.
 *
 * @example
 * <RudiTabPanel id="all">All shipments</RudiTabPanel>
 */
export function RudiTabPanel({ id, className, ...props }: RudiTabPanelProps) {
  // React Aria keeps the DOM id from the first render, so without a key the selected tab's
  // `aria-controls` names a missing element once `id` changes (one panel following the route).
  return (
    <AriaTabPanel key={id} {...props} id={id} className={cn('rudi-tab-panel', className)} />
  )
}
