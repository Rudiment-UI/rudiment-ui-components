// Forced colors: Windows contrast themes. The browser drops shadows and replaces the page's colors,
// so a state drawn only with a fill disappears. These tests compare what is painted, in a light and
// a dark contrast theme.
import type { ReactElement, ReactNode } from 'react'
import { beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { addStyle, can, centerOf, click, contrast, emulateMedia, mount, mouse, press, settle, systemColor } from '@/test-browser'
import * as Rudi from './index'

const schemes = ['light', 'dark'] as const
/** Pixels in the smallest mark there is, the 8 by 2 px dash of a mixed checkbox, less its corners. */
const MARK = 12
const noop = () => {}

/** What an element looks like, as RGBA bytes. */
async function pixels(element: Element) {
  // Vitest finds the element again by test id. Without one it would go by the text.
  element.setAttribute('data-testid', 'shot')
  const base64 = await page.getByTestId('shot').screenshot({ save: false })
  element.removeAttribute('data-testid')
  const bytes = Uint8Array.from(atob(base64), (character) => character.charCodeAt(0))
  const image = await createImageBitmap(new Blob([bytes], { type: 'image/png' }))
  const context = new OffscreenCanvas(image.width, image.height).getContext('2d')!
  context.drawImage(image, 0, 0)
  return context.getImageData(0, 0, image.width, image.height)
}

const colorAt = (image: ImageData, index: number) => `rgb(${image.data.slice(index * 4, index * 4 + 3).join(' ')})`

const ratios = new Map<string, number>()
function ratio(a: string, b: string) {
  const key = a + b
  if (!ratios.has(key)) ratios.set(key, a === b ? 1 : contrast(a, b))
  return ratios.get(key)!
}

/** How many pixels of `image` differ by at least 3:1 from `other`: a second picture, or a color. */
function visiblyDifferent(image: ImageData, other: ImageData | string) {
  let count = 0
  for (let i = 0; i < image.width * image.height; i++) {
    if (ratio(colorAt(image, i), typeof other === 'string' ? other : colorAt(other, i)) >= 3) count++
  }
  return count
}

function countColor(image: ImageData, color: string) {
  let count = 0
  for (let i = 0; i < image.width * image.height; i++) if (ratio(colorAt(image, i), color) < 1.02) count++
  return count
}

async function paint(element: ReactNode, open?: () => Promise<void>, selector = '[data-stage]') {
  // The transform keeps `position: fixed` components inside.
  const stage = { inlineSize: 360, minBlockSize: 90, padding: 12, transform: 'translate(0)' }
  const { unmount } = mount(<div data-stage="" style={stage}>{element}</div>)
  await settle()
  await open?.()
  const image = await pixels(document.querySelector(selector)!)
  unmount()
  return image
}

describe.skipIf(!can.forceColors).each(schemes)('in a %s contrast theme', (scheme) => {
  beforeEach(async () => {
    await emulateMedia({ 'forced-colors': 'active', 'prefers-color-scheme': scheme })
    // Weight and motion can't stand in for a marker, so neither may count as one.
    addStyle('* { font-weight: 400 !important; animation: none !important; transition: none !important; caret-color: transparent !important }')
    expect(matchMedia('(forced-colors: active)').matches).toBe(true)
  })

  /** [name, one state, the other state]: the two must look different. */
  const states: [string, ReactElement, ReactElement][] = [
    ...(['primary', 'secondary', 'neutral', 'destructive', 'ghost'] as const).flatMap((variant): [string, ReactElement, ReactElement][] => [
      [`Button ${variant}: pressed`, <Rudi.RudiButton variant={variant} isSelected>Bold</Rudi.RudiButton>, <Rudi.RudiButton variant={variant} isSelected={false}>Bold</Rudi.RudiButton>],
      [`IconButton ${variant}: pressed`, <Rudi.RudiIconButton aria-label="Bold" variant={variant} isSelected><Rudi.RudiIcon icon="lucide:x" /></Rudi.RudiIconButton>, <Rudi.RudiIconButton aria-label="Bold" variant={variant} isSelected={false}><Rudi.RudiIcon icon="lucide:x" /></Rudi.RudiIconButton>],
    ]),
    ['Switch: on', <Rudi.RudiSwitch isSelected>Wi-Fi</Rudi.RudiSwitch>, <Rudi.RudiSwitch isSelected={false}>Wi-Fi</Rudi.RudiSwitch>],
    ['Switch: on, disabled', <Rudi.RudiSwitch isSelected isDisabled>Wi-Fi</Rudi.RudiSwitch>, <Rudi.RudiSwitch isSelected={false} isDisabled>Wi-Fi</Rudi.RudiSwitch>],
    ['Checkbox: checked', <Rudi.RudiCheckbox isSelected>Tea</Rudi.RudiCheckbox>, <Rudi.RudiCheckbox isSelected={false}>Tea</Rudi.RudiCheckbox>],
    ['Checkbox: mixed', <Rudi.RudiCheckbox isIndeterminate>Tea</Rudi.RudiCheckbox>, <Rudi.RudiCheckbox isSelected={false}>Tea</Rudi.RudiCheckbox>],
    ['Checkbox: mixed, disabled', <Rudi.RudiCheckbox isIndeterminate isDisabled>Tea</Rudi.RudiCheckbox>, <Rudi.RudiCheckbox isSelected={false} isDisabled>Tea</Rudi.RudiCheckbox>],
    ['Checkbox chip: checked', <Rudi.RudiCheckbox variant="chip" isSelected>Tea</Rudi.RudiCheckbox>, <Rudi.RudiCheckbox variant="chip" isSelected={false}>Tea</Rudi.RudiCheckbox>],
    ['Checkbox chip: mixed', <Rudi.RudiCheckbox variant="chip" isIndeterminate>Tea</Rudi.RudiCheckbox>, <Rudi.RudiCheckbox variant="chip" isSelected={false}>Tea</Rudi.RudiCheckbox>],
    ...(['default', 'card'] as const).flatMap((variant): [string, ReactElement, ReactElement][] =>
      [false, true].map((isDisabled) => {
        const group = (value: string) => (
          <Rudi.RudiRadioGroup label="Size" variant={variant} value={value} isDisabled={isDisabled}>
            <Rudi.RudiRadio value="s">Small</Rudi.RudiRadio>
          </Rudi.RudiRadioGroup>
        )
        return [`Radio ${variant}: selected${isDisabled ? ', disabled' : ''}`, group('s'), group('none')]
      }),
    ),
    ...[false, true].map((isDisabled): [string, ReactElement, ReactElement] => {
      const control = (value: string) => (
        <Rudi.RudiSegmentedControl label="View" value={value} isDisabled={isDisabled}>
          <Rudi.RudiSegment value="a">Day</Rudi.RudiSegment>
          <Rudi.RudiSegment value="b">Week</Rudi.RudiSegment>
        </Rudi.RudiSegmentedControl>
      )
      return [`SegmentedControl: selected${isDisabled ? ', disabled' : ''}`, control('a'), control('b')]
    }),
    ...(['underline', 'pill'] as const).flatMap((variant) =>
      (['horizontal', 'vertical'] as const).map((orientation): [string, ReactElement, ReactElement] => {
        const tabs = (selectedKey: string) => (
          <Rudi.RudiTabs selectedKey={selectedKey} orientation={orientation}>
            <Rudi.RudiTabList aria-label="Orders" variant={variant}>
              <Rudi.RudiTab id="a">Open</Rudi.RudiTab>
              <Rudi.RudiTab id="b" badge={<Rudi.RudiBadge>3</Rudi.RudiBadge>}>Done</Rudi.RudiTab>
            </Rudi.RudiTabList>
          </Rudi.RudiTabs>
        )
        return [`Tabs ${variant} ${orientation}: selected`, tabs('a'), tabs('b')]
      }),
    ),
    ['NavItem: current page', <Rudi.RudiNavItem label="Home" href="#" isActive />, <Rudi.RudiNavItem label="Home" href="#" />],
    [
      'NavItem in a bottom bar: current page',
      <Rudi.RudiBottomNav label="Main"><Rudi.RudiNavItem label="Home" icon="lucide:x" href="#" isActive /></Rudi.RudiBottomNav>,
      <Rudi.RudiBottomNav label="Main"><Rudi.RudiNavItem label="Home" icon="lucide:x" href="#" /></Rudi.RudiBottomNav>,
    ],
    [
      'LinkList: current item',
      <Rudi.RudiLinkList label="Notes"><Rudi.RudiLinkListItem title="Plan" description="Today" href="#" isActive /></Rudi.RudiLinkList>,
      <Rudi.RudiLinkList label="Notes"><Rudi.RudiLinkListItem title="Plan" description="Today" href="#" /></Rudi.RudiLinkList>,
    ],
    ['Pagination: current page', <Rudi.RudiPagination page={2} pageCount={4} onPageChange={noop} />, <Rudi.RudiPagination page={3} pageCount={4} onPageChange={noop} />],
    ['Rating: full and empty stars', <Rudi.RudiRating value={3} />, <Rudi.RudiRating value={2} />],
    ['Rating input: full and empty stars', <Rudi.RudiRating value={3} onChange={noop} />, <Rudi.RudiRating value={2} onChange={noop} />],
    ['ProgressBar: value', <Rudi.RudiProgressBar label="Upload" value={60} />, <Rudi.RudiProgressBar label="Upload" value={30} />],
    ['ProgressBar with its own color: value', <Rudi.RudiProgressBar label="Upload" value={60} color="#f0f" />, <Rudi.RudiProgressBar label="Upload" value={30} color="#f0f" />],
    ['CircularProgress: value', <Rudi.RudiCircularProgress label="Upload" value={60} />, <Rudi.RudiCircularProgress label="Upload" value={30} />],
    ['Slider: value', <Rudi.RudiSlider label="Volume" value={60} />, <Rudi.RudiSlider label="Volume" value={30} />],
    ...(['default', 'segments'] as const).flatMap((variant): [string, ReactElement, ReactElement][] => {
      const steps = (status: 'complete' | 'current' | 'upcoming' | 'error') => (
        <Rudi.RudiStepper variant={variant} steps={[{ label: 'Pay', status, icon: 'lucide:x' }, { label: 'Ship', status: 'upcoming', icon: 'lucide:x' }]} />
      )
      return [
        [`Stepper ${variant}: complete`, steps('complete'), steps('upcoming')],
        [`Stepper ${variant}: current`, steps('current'), steps('upcoming')],
        [`Stepper ${variant}: error, not started`, steps('error'), steps('upcoming')],
        [`Stepper ${variant}: error, complete`, steps('error'), steps('complete')],
      ]
    }),
    [
      'Table: some rows selected',
      <SelectableTable selected={['1']} />,
      <SelectableTable selected={[]} />,
    ],
    [
      'Table: a selected row without checkboxes',
      <SelectableTable selected={['1']} selectionBehavior="replace" />,
      <SelectableTable selected={[]} selectionBehavior="replace" />,
    ],
    ...([
      ['Input', Rudi.RudiInput],
      ['Input with a slot', (props: { label: string; errorMessage?: string }) => <Rudi.RudiInput {...props} end="kg" />],
      ['Textarea', Rudi.RudiTextarea],
      ['NumberField', Rudi.RudiNumberField],
      ['DatePicker', Rudi.RudiDatePicker],
      ['DateRangePicker', Rudi.RudiDateRangePicker],
      ['Slider', Rudi.RudiSlider],
      ['FileUpload', Rudi.RudiFileUpload],
      ['Select', (props: { label: string; errorMessage?: string }) => <Rudi.RudiSelect {...props}><Rudi.RudiOption key="a">A</Rudi.RudiOption></Rudi.RudiSelect>],
      ['ComboBox', (props: { label: string; errorMessage?: string }) => <Rudi.RudiComboBox {...props}><Rudi.RudiOption key="a">A</Rudi.RudiOption></Rudi.RudiComboBox>],
      ['SearchSelect', (props: { label: string; errorMessage?: string }) => <Rudi.RudiSearchSelect {...props}><Rudi.RudiSearchSelectOption id="a" textValue="A">A</Rudi.RudiSearchSelectOption></Rudi.RudiSearchSelect>],
      ['Radio card', (props: { label: string; errorMessage?: string }) => <Rudi.RudiRadioGroup {...props} variant="card"><Rudi.RudiRadio value="s">Small</Rudi.RudiRadio></Rudi.RudiRadioGroup>],
      ['Checkbox chip', (props: { label: string; errorMessage?: string }) => <Rudi.RudiCheckboxGroup {...props} variant="chip"><Rudi.RudiCheckbox value="s">Small</Rudi.RudiCheckbox></Rudi.RudiCheckboxGroup>],
    ] as [string, (props: { label: string; description?: string; errorMessage?: string }) => ReactElement][]).map(
      ([name, Field]): [string, ReactElement, ReactElement] => [
        `${name}: invalid`,
        <div className="field"><Field label="Weight" errorMessage="x" /></div>,
        <div className="field"><Field label="Weight" description="x" /></div>,
      ],
    ),
  ]

  it.each(states)('%s is visible', async (_name, on, off) => {
    expect(visiblyDifferent(await paint(on), await paint(off))).toBeGreaterThan(MARK)
  })

  /** Things whose shape or edge was only a fill or a shadow. */
  const shapes: [string, ReactElement][] = [
    ['Switch, off', <Rudi.RudiSwitch aria-label="Wi-Fi" isSelected={false} />],
    ['ProgressBar, empty', <Rudi.RudiProgressBar label="Upload" labelHidden value={0} />],
    ['CircularProgress, empty', <Rudi.RudiCircularProgress label=" " value={0} />],
    ['Badge', <Rudi.RudiBadge>{'\u00a0'}</Rudi.RudiBadge>],
    ['Badge dot', <Rudi.RudiBadge dot variant="error" />],
    ...(['default', 'success', 'warning', 'error', 'info'] as const).map((tone): [string, ReactElement] => [`Dot ${tone}`, <Rudi.RudiDot tone={tone} />]),
    ['Avatar', <Rudi.RudiAvatar name=" " />],
    ['Divider', <Rudi.RudiDivider />],
    ['Divider with a label', <Rudi.RudiDivider label=" " />],
    ['Divider, vertical', <div style={{ display: 'flex', blockSize: 40 }}><Rudi.RudiDivider orientation="vertical" /></div>],
    ['StackedBar', <Rudi.RudiStackedBar label="Spent" labelHidden showLegend={false} segments={[{ label: 'Rent', value: 3 }, { label: 'Food', value: 1 }]} />],
    ['Card', <Rudi.RudiCard variant="default"><Rudi.RudiCardBody>{'\u00a0'}</Rudi.RudiCardBody></Rudi.RudiCard>],
    ['Card, elevated', <Rudi.RudiCard variant="elevated"><Rudi.RudiCardBody>{'\u00a0'}</Rudi.RudiCardBody></Rudi.RudiCard>],
    ['Box, inverted', <Rudi.RudiBox invert>{' '}</Rudi.RudiBox>],
    ['Stepper connectors', <Rudi.RudiStepper steps={[{ label: ' ' }, { label: ' ' }]} />],
    ['Stepper segments', <Rudi.RudiStepper variant="segments" steps={[{ label: 'A', status: 'upcoming' }]} />],
    ['Dot, pulsing', <Rudi.RudiDot tone="error" pulse />],
    ['Sparkline', <Rudi.RudiSparkline label="Sales" data={[1, 3, 2]} />],
  ]

  it.each(shapes)('%s has a visible shape', async (_name, element) => {
    expect(visiblyDifferent(await paint(element), systemColor('Canvas'))).toBeGreaterThan(MARK)
  })

  const disabled: [string, ReactElement][] = [
    ['Button', <Rudi.RudiButton isDisabled>Save</Rudi.RudiButton>],
    ['Button, loading', <Rudi.RudiButton isLoading>Save</Rudi.RudiButton>],
    ['Button, pressed', <Rudi.RudiButton isDisabled isSelected>Save</Rudi.RudiButton>],
    ['IconButton', <Rudi.RudiIconButton aria-label="Close" isDisabled><Rudi.RudiIcon icon="lucide:x" /></Rudi.RudiIconButton>],
    ['FloatingActionButton', <Rudi.RudiFloatingActionButton label="Add" icon="lucide:x" isDisabled onPress={noop} />],
    ['Switch', <Rudi.RudiSwitch isDisabled>Wi-Fi</Rudi.RudiSwitch>],
    ['Checkbox', <Rudi.RudiCheckbox isDisabled isSelected>Tea</Rudi.RudiCheckbox>],
    ['Checkbox chip', <Rudi.RudiCheckbox variant="chip" isDisabled>Tea</Rudi.RudiCheckbox>],
    ['Checkbox chip, checked', <Rudi.RudiCheckbox variant="chip" isDisabled isSelected>Tea</Rudi.RudiCheckbox>],
    ['Radio card, selected', <Rudi.RudiRadioGroup label="Size" variant="card" value="s" isDisabled><Rudi.RudiRadio value="s">Small</Rudi.RudiRadio></Rudi.RudiRadioGroup>],
    ['Radio', <Rudi.RudiRadioGroup label="Size" isDisabled><Rudi.RudiRadio value="s">Small</Rudi.RudiRadio></Rudi.RudiRadioGroup>],
    ['SegmentedControl', <Rudi.RudiSegmentedControl label="View" isDisabled value="a"><Rudi.RudiSegment value="a">Day</Rudi.RudiSegment></Rudi.RudiSegmentedControl>],
    ['Slider', <Rudi.RudiSlider label="Volume" isDisabled defaultValue={50} />],
    ['Input', <Rudi.RudiInput label="Name" isDisabled value="Ada" />],
    ['Input with a slot', <Rudi.RudiInput label="Weight" isDisabled value="3" end="kg" />],
    ['Textarea', <Rudi.RudiTextarea label="Name" isDisabled value="Ada" />],
    ['NumberField', <Rudi.RudiNumberField label="Count" isDisabled value={3} />],
    ['DatePicker', <Rudi.RudiDatePicker label="Start" isDisabled value="2026-01-05" />],
    ['Select', <Rudi.RudiSelect label="Size" isDisabled selectedKey="a"><Rudi.RudiOption key="a">Small</Rudi.RudiOption></Rudi.RudiSelect>],
    ['ComboBox', <Rudi.RudiComboBox label="Size" isDisabled selectedKey="a"><Rudi.RudiOption key="a">Small</Rudi.RudiOption></Rudi.RudiComboBox>],
    ['SearchSelect', <Rudi.RudiSearchSelect label="Size" isDisabled selectedKey="a"><Rudi.RudiSearchSelectOption id="a" textValue="Small">Small</Rudi.RudiSearchSelectOption></Rudi.RudiSearchSelect>],
    ['FileUpload', <Rudi.RudiFileUpload label="Photo" isDisabled />],
    ['Tab', <Rudi.RudiTabs><Rudi.RudiTabList aria-label="Orders"><Rudi.RudiTab id="a">Open</Rudi.RudiTab><Rudi.RudiTab id="b" isDisabled>Done</Rudi.RudiTab></Rudi.RudiTabList></Rudi.RudiTabs>],
    ['NavItem button', <Rudi.RudiNavItem label="Home" isDisabled />],
    ['NavItem link', <Rudi.RudiNavItem label="Home" href="#" isDisabled />],
    ['LinkListItem button', <Rudi.RudiLinkList label="Notes"><Rudi.RudiLinkListItem title="Plan" onPress={noop} isDisabled /></Rudi.RudiLinkList>],
    ['LinkListItem link', <Rudi.RudiLinkList label="Notes"><Rudi.RudiLinkListItem title="Plan" description="Draft" end="New" href="#" isDisabled /></Rudi.RudiLinkList>],
    ['Tag', <Rudi.RudiTag isDisabled onPress={noop}>Tea</Rudi.RudiTag>],
    ['Pagination control', <Rudi.RudiPagination page={1} pageCount={4} onPageChange={noop} />],
    ['Accordion', <Rudi.RudiAccordion><Rudi.RudiAccordionItem id="a" title="Plan" isDisabled>Text</Rudi.RudiAccordionItem></Rudi.RudiAccordion>],
  ]

  it.each(disabled)('%s uses the system color for disabled, at full strength', async (_name, element) => {
    // Large, because small letters can be so thin that no pixel has their full color. That depends on the font.
    addStyle('[data-stage] { zoom: 2.5 }')
    expect(countColor(await paint(element), systemColor('GrayText'))).toBeGreaterThan(50)
    const { container } = mount(element)
    // Text in a link gets the color of a working link when the theme gives it a color of its own.
    const inLink = [...container.querySelectorAll('a[aria-disabled] *')].filter((el) => el.textContent)
    for (const el of inLink) expect(getComputedStyle(el).color, el.className).toBe(systemColor('GrayText'))
    const label = container.querySelector('.rudi-checkbox, .rudi-radio')
    if (label) expect(getComputedStyle(label).color).toBe(systemColor('GrayText'))
    const faded = [...container.querySelectorAll('*')].filter((el) => !el.matches('input') && getComputedStyle(el).opacity !== '1')
    expect(faded.map((el) => el.className)).toEqual([])
  })

  it('keeps the gap in the loading spinner', async () => {
    const { container } = mount(<Rudi.RudiButton isLoading>Save</Rudi.RudiButton>)
    const style = getComputedStyle(container.querySelector('.rudi-button__spinner')!)
    expect(style.borderRightColor).toBe('rgba(0, 0, 0, 0)')
    expect(style.borderLeftColor).toBe(systemColor('GrayText'))
  })

  describe('open lists', () => {
    const openField = async () => { await click(document.querySelector('[data-stage] button')!) }
    // Off the list, so no option is hovered.
    const openAndLeave = async () => { await openField(); await mouse.move(990, 710); await settle() }
    const isolated = async (element: ReactElement, selector: string) => paint(element, openAndLeave, selector)

    it('Select: the chosen option is visible', async () => {
      const select = (key: string) => (
        <Rudi.RudiSelect label="Size" selectedKey={key}><Rudi.RudiOption key="s">Small</Rudi.RudiOption><Rudi.RudiOption key="m">Medium</Rudi.RudiOption></Rudi.RudiSelect>
      )
      expect(visiblyDifferent(await isolated(select('s'), '.rudi-select__popover'), await isolated(select('m'), '.rudi-select__popover'))).toBeGreaterThan(MARK)
    })

    it('ComboBox: the option the arrow keys are on is visible', async () => {
      mount(<Rudi.RudiComboBox label="Size"><Rudi.RudiOption key="s">Small</Rudi.RudiOption><Rudi.RudiOption key="m">Medium</Rudi.RudiOption></Rudi.RudiComboBox>)
      await press('{Tab}{ArrowDown}{ArrowDown}')
      const [first, second] = document.querySelectorAll('[role="option"]')
      expect(getComputedStyle(first).outlineStyle).toBe('none')
      expect(getComputedStyle(second).outlineWidth).toBe('2px')
    })

    it('Select: keeps the focus ring on the option with keyboard focus', async () => {
      mount(<Rudi.RudiSelect label="Size"><Rudi.RudiOption key="s">Small</Rudi.RudiOption></Rudi.RudiSelect>)
      await press('{Tab}{Enter}')
      expect(getComputedStyle(document.querySelector('[role="option"]')!).outlineWidth).toBe('2px')
    })

    it('ComboBox: the chosen option is visible', async () => {
      mount(<Rudi.RudiComboBox label="Size" defaultSelectedKey="s"><Rudi.RudiOption key="s">Small</Rudi.RudiOption></Rudi.RudiComboBox>)
      await click(document.querySelector('.rudi-combo-box__button')!)
      const option = document.querySelector('[role="option"][aria-selected="true"]')!
      expect(getComputedStyle(option, '::before').backgroundColor).toBe(systemColor('Highlight'))
    })

    it.each(['single', 'multiple'] as const)('Menu: a checked item is visible, %s', async (selectionMode) => {
      const menu = (key: string) => (
        <Rudi.RudiMenuTrigger>
          <Rudi.RudiButton>Sort</Rudi.RudiButton>
          <Rudi.RudiMenu selectionMode={selectionMode} selectedKeys={[key]}>
            <Rudi.RudiMenuItem id="a">Name</Rudi.RudiMenuItem>
            <Rudi.RudiMenuItem id="b">Date</Rudi.RudiMenuItem>
            <Rudi.RudiMenuItem id="c">Size</Rudi.RudiMenuItem>
          </Rudi.RudiMenu>
        </Rudi.RudiMenuTrigger>
      )
      mount(menu('b'))
      await click(document.querySelector('.rudi-button')!)
      const [first, second] = document.querySelectorAll('.rudi-menu__item')
      expect(second.getAttribute('aria-checked')).toBe('true')
      expect(getComputedStyle(second, '::before').backgroundColor).toBe(systemColor('Highlight'))
      expect(getComputedStyle(first, '::before').content).toBe('none')
    })

    it('Menu: hovering an item, separators, and the submenu arrow are visible', async () => {
      mount(
        <Rudi.RudiMenuTrigger>
          <Rudi.RudiButton>File</Rudi.RudiButton>
          <Rudi.RudiMenu>
            <Rudi.RudiMenuItem id="a">Open</Rudi.RudiMenuItem>
            <Rudi.RudiMenuItem id="b" isDisabled>Save</Rudi.RudiMenuItem>
            <Rudi.RudiMenuSeparator />
            <Rudi.RudiSubmenuTrigger><Rudi.RudiMenuItem id="c">Share</Rudi.RudiMenuItem><Rudi.RudiMenu><Rudi.RudiMenuItem id="d">Email</Rudi.RudiMenuItem></Rudi.RudiMenu></Rudi.RudiSubmenuTrigger>
          </Rudi.RudiMenu>
        </Rudi.RudiMenuTrigger>,
      )
      await click(document.querySelector('.rudi-button')!)
      const [open, save, share] = document.querySelectorAll('.rudi-menu__item')
      const { x, y } = centerOf(open)
      await mouse.move(x, y)
      await settle()
      expect(getComputedStyle(open).outlineStyle).toBe('solid')
      expect(getComputedStyle(save).color).toBe(systemColor('GrayText'))
      expect(getComputedStyle(document.querySelector('.rudi-menu__separator')!).backgroundColor).toBe(systemColor('CanvasText'))
      const arrow = getComputedStyle(share, '::after')
      expect(arrow.borderTopColor).toBe('rgba(0, 0, 0, 0)')
      expect(arrow.borderLeftColor).toBe(systemColor('CanvasText'))
    })
  })

  describe('date pickers', () => {
    it('shows which segment has focus', async () => {
      const field = <Rudi.RudiDatePicker label="Start" value="2026-01-05" />
      const focus = (index: number) => async () => {
        document.querySelectorAll<HTMLElement>('[role="spinbutton"]')[index].focus()
        await settle()
      }
      expect(visiblyDifferent(await paint(field, focus(0)), await paint(field, focus(1)))).toBeGreaterThan(MARK)
    })

    it('shows the chosen day, the range, and today', async () => {
      const today = new Date()
      const day = (n: number) => `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(n).padStart(2, '0')}`
      mount(<Rudi.RudiDateRangePicker label="Stay" defaultValue={{ start: day(10), end: day(13) }} />)
      await click(document.querySelector('.rudi-date-picker__trigger')!)
      const selected = document.querySelectorAll('.rudi-date-picker__cell[data-selected]')
      expect(selected).toHaveLength(4)
      for (const cell of selected) {
        expect(getComputedStyle(cell).backgroundColor).toBe(systemColor('Highlight'))
        expect(getComputedStyle(cell).color).toBe(systemColor('HighlightText'))
      }
      const now = document.querySelector('.rudi-date-picker__cell[data-today]')!
      expect(getComputedStyle(now).outlineStyle).toBe('solid')
    })
  })

  it('shows the edges of panels that have only a fill or a shadow', async () => {
    const edge = (selector: string) => {
      const style = getComputedStyle(document.querySelector(selector)!)
      return style.borderLeftStyle === 'solid' || style.outlineStyle === 'solid'
    }
    mount(
      <>
        <Rudi.RudiDialog isOpen onClose={noop} title="Delete?">Text</Rudi.RudiDialog>
        <Rudi.RudiKanbanBoard columns={[{ id: 'a', title: 'To do', items: [] }]} onCardMove={noop} renderCard={() => null} />
      </>,
    )
    expect(edge('.rudi-dialog')).toBe(true)
    expect(edge('.rudi-kanban__column')).toBe(true)
    mount(<Rudi.RudiDrawer isOpen onClose={noop} title="Edit">Text</Rudi.RudiDrawer>)
    expect(edge('.rudi-drawer')).toBe(true)
  })

  it('shows a tooltip\'s edge', async () => {
    const { container } = mount(
      <>
        <button>Before</button>
        <Rudi.RudiTooltipTrigger delay={0}><Rudi.RudiButton>Save</Rudi.RudiButton><Rudi.RudiTooltip>Draft</Rudi.RudiTooltip></Rudi.RudiTooltipTrigger>
      </>,
    )
    // Where Tab starts depends on what the last test left behind, and differs between browsers.
    container.querySelector('button')!.focus()
    await press('{Tab}')
    expect(getComputedStyle(document.querySelector('.rudi-tooltip')!).outlineStyle).toBe('solid')
  })

  it.each([
    ['BarChart', <Rudi.RudiBarChart label="Sales" data={[{ month: 'Jan', sales: 3 }, { month: 'Feb', sales: 5 }]} indexKey="month" dataKeys={['sales']} />],
    ['LineChart', <Rudi.RudiLineChart label="Sales" data={[{ month: 'Jan', sales: 3 }, { month: 'Feb', sales: 5 }]} indexKey="month" dataKeys={['sales']} />],
  ])('%s: axis text and lines use the system color, whatever the theme', async (_name, element) => {
    const { container } = mount(<div style={{ inlineSize: 400 }}>{element}</div>)
    for (let i = 0; i < 10; i++) await settle()
    const text = container.querySelector('.recharts-cartesian-axis-tick-value')!
    const line = container.querySelector('.recharts-cartesian-axis-line')!
    expect(getComputedStyle(text).fill).toBe(systemColor('CanvasText'))
    expect(getComputedStyle(line).stroke).toBe(systemColor('CanvasText'))
  })
})

function SelectableTable({ selected, selectionBehavior }: { selected: string[]; selectionBehavior?: 'replace' }) {
  return (
    <Rudi.RudiTable aria-label="Orders" selectionMode="multiple" selectionBehavior={selectionBehavior} selectedKeys={selected}>
      <Rudi.RudiTableHeader><Rudi.RudiTableColumn isRowHeader>Name</Rudi.RudiTableColumn></Rudi.RudiTableHeader>
      <Rudi.RudiTableBody>
        <Rudi.RudiTableRow id="1"><Rudi.RudiTableCell>One</Rudi.RudiTableCell></Rudi.RudiTableRow>
        <Rudi.RudiTableRow id="2"><Rudi.RudiTableCell>Two</Rudi.RudiTableCell></Rudi.RudiTableRow>
      </Rudi.RudiTableBody>
    </Rudi.RudiTable>
  )
}
