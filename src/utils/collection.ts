import type * as Aria from 'react-aria-components'

/** The `id` of an option, tab or row, as `onSelectionChange` passes it. The same type as React Aria's `Key`: a string or a number. */
export type Key = Aria.Key

/** The selected rows of a `RudiTable`. The same type as React Aria's `Selection`: `'all'`, or a `Set` of row `Key`s. */
export type Selection = Aria.Selection

/** The column a `RudiTable` is sorted by, and the direction. The same type as React Aria's `SortDescriptor`. */
export type SortDescriptor = Aria.SortDescriptor
