import { useState, type ComponentType } from 'react'
import { I18nProvider } from 'react-aria'
import type { Meta, StoryObj } from '@storybook/react'
import { RudiSlider, type RudiSliderProps } from './Slider'
import { RudiButton } from '../Button/Button'
import { RudiForm } from '../Form/Form'
import { RudiNumberField } from '../NumberField/NumberField'
import { RudiStack } from '../../layouts/Stack/Stack'
import { RudiText } from '../../typography/Text/Text'

const meta = {
  title: 'Components/Forms/Slider',
  // Two call signatures make ComponentProps resolve to the pair, so name the number form here.
  component: RudiSlider as ComponentType<RudiSliderProps>,
  tags: ['autodocs', 'new'],
  parameters: {
    docs: {
      description: {
        component:
          'Chooses a number, or a low and high number, by dragging, pressing the track, or using the arrow keys. Pass a number for one thumb, or a `[low, high]` pair for a range. The value always shows as text.',
      },
    },
  },
  args: {
    label: 'Volume',
    defaultValue: 60,
    description: 'Applies to alerts and calls.',
  },
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    description: { control: 'text', table: { category: 'Content' } },
    errorMessage: { control: 'text', table: { category: 'Content' } },
    thumbLabels: { control: 'object', table: { category: 'Content' } },
    formatOptions: { control: 'object', table: { category: 'Content' } },
    formatValue: { control: false, table: { category: 'Content' } },
    name: { control: 'text', table: { category: 'Content' } },
    id: { control: 'text', table: { category: 'Content' } },
    labelHidden: { control: 'boolean', table: { category: 'Appearance' } },
    className: { control: 'text', table: { category: 'Appearance' } },
    value: { control: false, table: { category: 'State' } },
    defaultValue: { control: false, table: { category: 'State' } },
    minValue: { control: 'number', table: { category: 'State' } },
    maxValue: { control: 'number', table: { category: 'State' } },
    step: { control: 'number', table: { category: 'State' } },
    isDisabled: { control: 'boolean', table: { category: 'State' } },
    onChange: { action: 'changed', table: { category: 'Events' } },
    onChangeEnd: { action: 'changeEnd', table: { category: 'Events' } },
  },
} satisfies Meta<ComponentType<RudiSliderProps>>

export default meta
type Story = StoryObj<typeof meta>

const story = (text: string, code?: string) => ({
  docs: { description: { story: text }, ...(code && { source: { code } }) },
})

const dollars = { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } as const

export const Default: Story = {
  parameters: story(
    'Use a slider when an approximate value is fine and seeing the whole range helps. `description` says what the value affects.',
  ),
}

function PriceRange() {
  const [price, setPrice] = useState<[number, number]>([80, 240])
  return (
    <RudiSlider
      label="Price per night"
      thumbLabels={['Lowest', 'Highest']}
      minValue={0}
      maxValue={500}
      step={10}
      formatOptions={dollars}
      value={price}
      onChange={setPrice}
    />
  )
}

export const Range: Story = {
  name: 'Choosing a range',
  parameters: story(
    'Pass a `[low, high]` pair to filter between two numbers. `thumbLabels` names the thumbs, so their accessible names are "Lowest Price per night" and "Highest Price per night".',
    `function PriceRange() {
  const [price, setPrice] = useState<[number, number]>([80, 240])
  return (
    <RudiSlider
      label="Price per night"
      thumbLabels={['Lowest', 'Highest']}
      minValue={0}
      maxValue={500}
      step={10}
      formatOptions={{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }}
      value={price}
      onChange={setPrice}
    />
  )
}`,
  ),
  render: () => <PriceRange />,
}

export const Formatting: Story = {
  name: 'Currency, percent, and units',
  parameters: story(
    'Use `formatOptions` to show what the number means, on screen and to assistive technology. Percent values are fractions, so `0.15` shows 15%.',
  ),
  render: () => (
    <RudiStack space="content">
      <RudiSlider
        label="Budget"
        defaultValue={1200}
        maxValue={5000}
        step={100}
        formatOptions={{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }}
      />
      <RudiSlider label="Tip" defaultValue={0.15} maxValue={0.3} step={0.01} formatOptions={{ style: 'percent' }} />
      <RudiSlider
        label="Search radius"
        defaultValue={10}
        minValue={5}
        maxValue={50}
        step={5}
        formatOptions={{ style: 'unit', unit: 'mile', unitDisplay: 'long' }}
      />
    </RudiStack>
  ),
}

const sizes = ['Small', 'Medium', 'Large']

export const NamedSteps: Story = {
  name: 'Named steps',
  parameters: story(
    'Use `formatValue` when a word says more than the number. It replaces the number on screen and for assistive technology.',
    `const sizes = ['Small', 'Medium', 'Large']

<RudiSlider label="Thumbnail size" defaultValue={1} maxValue={2} formatValue={(value) => sizes[value]} />`,
  ),
  render: () => (
    <RudiSlider label="Thumbnail size" defaultValue={1} maxValue={2} formatValue={(value) => sizes[value]} />
  ),
}

function ResultsFilter() {
  const [distance, setDistance] = useState(10)
  const [loaded, setLoaded] = useState(10)
  return (
    <RudiStack space="content">
      <RudiSlider
        label="Distance"
        minValue={1}
        maxValue={50}
        value={distance}
        onChange={setDistance}
        onChangeEnd={setLoaded}
        formatOptions={{ style: 'unit', unit: 'kilometer' }}
      />
      <RudiText noMargin>Showing results within {loaded} km.</RudiText>
    </RudiStack>
  )
}

export const LoadingResults: Story = {
  name: 'Loading results after a change',
  parameters: story(
    '`onChange` runs on every step of a drag, so use it for state on the page. Send the request from `onChangeEnd`, which runs once with the final value when a drag or track press ends, a key is pressed, or assistive technology changes the value.',
    `function ResultsFilter() {
  const [distance, setDistance] = useState(10)
  const [loaded, setLoaded] = useState(10)
  return (
    <RudiStack space="content">
      <RudiSlider
        label="Distance"
        minValue={1}
        maxValue={50}
        value={distance}
        onChange={setDistance}
        onChangeEnd={setLoaded}
        formatOptions={{ style: 'unit', unit: 'kilometer' }}
      />
      <RudiText noMargin>Showing results within {loaded} km.</RudiText>
    </RudiStack>
  )
}`,
  ),
  render: () => <ResultsFilter />,
}

function LoanAmount() {
  const [amount, setAmount] = useState(12500)
  return (
    <RudiStack space="content">
      <RudiSlider
        label="Loan amount"
        minValue={1000}
        maxValue={50000}
        step={100}
        value={amount}
        onChange={setAmount}
        formatOptions={dollars}
      />
      <RudiNumberField
        label="Exact loan amount"
        minValue={1000}
        maxValue={50000}
        step={100}
        value={amount}
        onChange={(next) => setAmount(next ?? 1000)}
        formatOptions={dollars}
      />
    </RudiStack>
  )
}

export const ExactValue: Story = {
  name: 'Entering an exact value',
  parameters: story(
    'When the exact number matters, or the range has many steps, share the value with a `RudiNumberField`. People can then type it instead of aiming for it.',
    `function LoanAmount() {
  const [amount, setAmount] = useState(12500)
  const shared = {
    minValue: 1000,
    maxValue: 50000,
    step: 100,
    formatOptions: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 },
  } as const
  return (
    <RudiStack space="content">
      <RudiSlider {...shared} label="Loan amount" value={amount} onChange={setAmount} />
      <RudiNumberField
        {...shared}
        label="Exact loan amount"
        value={amount}
        onChange={(next) => setAmount(next ?? shared.minValue)}
      />
    </RudiStack>
  )
}`,
  ),
  render: () => <LoanAmount />,
}

export const HelpAndError: Story = {
  name: 'Help and error text',
  parameters: story(
    'Use `description` for what the value affects. `errorMessage` replaces it and marks every thumb invalid. Say what to change, and leave it unset while the value is valid.',
  ),
  render: () => (
    <RudiStack space="content">
      <RudiSlider label="Reminder" defaultValue={30} maxValue={60} step={5} description="Minutes before the meeting." />
      <RudiSlider
        label="Working hours"
        thumbLabels={['Start', 'End']}
        defaultValue={[9, 10]}
        maxValue={24}
        errorMessage="Choose at least four hours."
      />
    </RudiStack>
  ),
}

export const InAForm: Story = {
  name: 'Submitting in a form',
  parameters: story(
    'Give the slider a `name` to include it in the form data, and give a range a pair of names. The raw numbers are submitted, not the formatted text.',
    `// Your own request.
const search = (filters: object) =>
  fetch(\`/api/search?\${new URLSearchParams(Object.entries(filters))}\`)

<RudiForm aria-label="Search" onSubmit={(data) => search(Object.fromEntries(data))}>
  <RudiSlider label="Guests" name="guests" defaultValue={2} minValue={1} maxValue={12} />
  <RudiSlider label="Price" name={['minPrice', 'maxPrice']} defaultValue={[50, 200]} maxValue={500} />
  <RudiButton type="submit">Search</RudiButton>
</RudiForm>`,
  ),
  render: function InAForm() {
    const [sent, setSent] = useState('')
    return (
      <RudiForm aria-label="Search" onSubmit={(data) => setSent(JSON.stringify(Object.fromEntries(data)))}>
        <RudiSlider label="Guests" name="guests" defaultValue={2} minValue={1} maxValue={12} />
        <RudiSlider label="Price" name={['minPrice', 'maxPrice']} defaultValue={[50, 200]} maxValue={500} />
        <RudiButton type="submit">Search</RudiButton>
        {sent && <RudiText noMargin>Sent: {sent}</RudiText>}
      </RudiForm>
    )
  },
}

export const Disabled: Story = {
  parameters: story(
    "Use `isDisabled` for a value that can't be changed right now, and say why nearby. The value stays readable, and it isn't submitted.",
  ),
  render: () => (
    <RudiStack space="content">
      <RudiSlider label="Brightness" defaultValue={70} isDisabled description="Set by your battery saver." />
      <RudiSlider label="Quiet hours" thumbLabels={['Start', 'End']} defaultValue={[8, 18]} maxValue={24} isDisabled />
    </RudiStack>
  ),
}

export const RightToLeft: Story = {
  name: 'Right to left',
  parameters: story(
    "The slider mirrors with the locale from React Aria's `I18nProvider`, which also formats the number. Setting `dir` alone doesn't mirror it.",
    `import { I18nProvider } from 'react-aria'

<I18nProvider locale="ar-EG">
  <div dir="rtl" lang="ar">
    <RudiSlider label="السعر" thumbLabels={['الأدنى', 'الأعلى']} defaultValue={[20, 80]} />
  </div>
</I18nProvider>`,
  ),
  render: () => (
    <I18nProvider locale="ar-EG">
      <div dir="rtl" lang="ar">
        <RudiSlider label="السعر" thumbLabels={['الأدنى', 'الأعلى']} defaultValue={[20, 80]} />
      </div>
    </I18nProvider>
  ),
}
