// The types callbacks use must come from the package itself, because an app can't always import from its
// dependencies. `tsc` checks this file: at runtime these tests always pass.
import type * as Aria from 'react-aria-components'
import { expectTypeOf, it } from 'vitest'
import type { Key, RudiTableProps, RudiTabsProps, Selection, SortDescriptor } from './index'

it('exports the types that callbacks use', () => {
  expectTypeOf<Key>().toEqualTypeOf<Aria.Key>()
  expectTypeOf<Selection>().toEqualTypeOf<Aria.Selection>()
  expectTypeOf<SortDescriptor>().toEqualTypeOf<Aria.SortDescriptor>()
  expectTypeOf<(key: Key) => void>().toExtend<NonNullable<RudiTabsProps['onSelectionChange']>>()
  expectTypeOf<(keys: Selection) => void>().toExtend<NonNullable<RudiTableProps['onSelectionChange']>>()
  expectTypeOf<(sort: SortDescriptor) => void>().toExtend<NonNullable<RudiTableProps['onSortChange']>>()
})
