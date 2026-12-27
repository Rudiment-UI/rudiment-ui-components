// The same check as consumer.tsx for the paths of single components, such as `rudiment-ui/button`.
import * as root from 'rudiment-ui'
import { RudiButton, type RudiButtonProps } from 'rudiment-ui/button'
import { RudiCard, RudiCardHeader } from 'rudiment-ui/card'
import { RudiKanbanBoard } from 'rudiment-ui/kanban-board'
import { RudiOption, RudiSelect } from 'rudiment-ui/select'
import { RudiStack, type RudiSpace } from 'rudiment-ui/stack'
import { rudiToast } from 'rudiment-ui/toast'
import { useChartTheme } from 'rudiment-ui/use-chart-theme'
import 'rudiment-ui/styles'
import 'rudiment-ui/styles/button'
import 'rudiment-ui/styles/tokens'

// Fails when a type is missing and falls back to `any`, or differs from the one in `rudiment-ui`.
type Same<A, B> = 0 extends 1 & A ? never : [A, B] extends [B, A] ? true : never
export const same: [
  Same<typeof RudiButton, typeof root.RudiButton>,
  Same<typeof RudiCard, typeof root.RudiCard>,
  Same<typeof RudiKanbanBoard, typeof root.RudiKanbanBoard>,
  Same<typeof RudiSelect, typeof root.RudiSelect>,
  Same<typeof rudiToast, typeof root.rudiToast>,
  Same<typeof useChartTheme, typeof root.useChartTheme>,
] = [true, true, true, true, true, true]

const space: RudiSpace = 'content'

export function SaveCard(props: RudiButtonProps) {
  return (
    <RudiStack space={space}>
      <RudiCard>
        <RudiCardHeader>Order 1042</RudiCardHeader>
      </RudiCard>
      <RudiSelect label="Size">
        <RudiOption key="s">Small</RudiOption>
      </RudiSelect>
      <RudiButton {...props} onPress={(event) => rudiToast.success(event.pointerType)} />
      {/* @ts-expect-error: not a variant */}
      <RudiButton variant="loud">Save</RudiButton>
    </RudiStack>
  )
}
