// A consumer's view of the published types. Imports resolve to dist/ through package.json "exports"
// (a package can import itself by name), so run `npm run build` first. Not part of the library.
import { useRef, useState } from 'react'
import {
  RudiAccordion,
  RudiAccordionItem,
  RudiButton,
  RudiCard,
  RudiCardHeader,
  RudiHeading,
  RudiInput,
  RudiOption,
  RudiSelect,
  RudiSlider,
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
  const [open, setOpen] = useState<string[]>([])
  const [volume, setVolume] = useState(60)
  const [price, setPrice] = useState<[number, number]>([20, 80])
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
      <RudiAccordion expandedKeys={open} onExpandedChange={setOpen}>
        <RudiAccordion.Item id="a" title="A">Text</RudiAccordion.Item>
        <RudiAccordionItem id="b" title="B">Text</RudiAccordionItem>
      </RudiAccordion>
      <RudiSlider label="Volume" value={volume} onChange={setVolume} />
      <RudiSlider label="Price" value={price} onChange={setPrice} onChangeEnd={([low, high]) => setVolume(high - low)} />
      <SaveButton>Save</SaveButton>
      <button {...buttonProps} ref={buttonRef} />
      <div ref={chartRef} style={{ color: theme.colors[0] }} />
    </RudiStack>
  )
}
