// A consumer's view of the published types. Imports resolve to dist/ through package.json "exports"
// (a package can import itself by name), so run `npm run build` first. Not part of the library.
import { useRef, useState } from 'react'
import {
  RudiButton,
  RudiCard,
  RudiCardHeader,
  RudiHeading,
  RudiInput,
  RudiOption,
  RudiSelect,
  RudiStack,
  RudiTooltip,
  RudiTooltipTrigger,
  useChartTheme,
  useLoadingButton,
  type RudiButtonProps,
} from 'rudiment-ui'
import { cn } from 'rudiment-ui/cn'

const countries = [
  { id: 'ca', name: 'Canada' },
  { id: 'mx', name: 'Mexico' },
]

// A consumer's own component that forwards to a library one.
function SaveButton(props: RudiButtonProps) {
  return <RudiButton {...props} variant="primary" />
}

export function Consumer() {
  // useRef<T>(null) is RefObject<T> under @types/react 18 and RefObject<T | null> under 19.
  const buttonRef = useRef<HTMLButtonElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const chartRef = useRef<HTMLDivElement>(null)
  const [name, setName] = useState('')
  const theme = useChartTheme(chartRef)
  const { buttonProps } = useLoadingButton({ 'aria-label': 'Save' }, false, buttonRef)

  return (
    <RudiStack as="main" space="content" className={cn('app', name && 'app--named')}>
      <RudiHeading level={1}>Settings</RudiHeading>
      <RudiCard>
        <RudiCard.Header>Profile</RudiCard.Header>
        <RudiCardHeader>Also by name</RudiCardHeader>
      </RudiCard>
      <RudiInput ref={inputRef} label="Name" value={name} onChange={(value: string) => setName(value)} />
      <RudiSelect label="Country" items={countries}>
        {(c) => <RudiOption key={c.id}>{c.name}</RudiOption>}
      </RudiSelect>
      <RudiTooltipTrigger>
        <RudiButton ref={buttonRef} onPress={() => inputRef.current?.focus()}>
          Focus
        </RudiButton>
        <RudiTooltip>Moves focus to the name field</RudiTooltip>
      </RudiTooltipTrigger>
      <SaveButton>Save</SaveButton>
      <button {...buttonProps} ref={buttonRef} />
      <div ref={chartRef} style={{ color: theme.colors[0] }} />
    </RudiStack>
  )
}
