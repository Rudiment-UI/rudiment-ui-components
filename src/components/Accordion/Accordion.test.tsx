import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { describe, expect, it, vi } from 'vitest'
import { RudiAccordion, RudiAccordionItem, type RudiAccordionProps } from './Accordion'

function Example(props: Partial<RudiAccordionProps>) {
  return (
    <RudiAccordion {...props}>
      <RudiAccordion.Item id="shipping" title="Shipping">Ships in two days.</RudiAccordion.Item>
      <RudiAccordion.Item id="returns" title="Returns">Send it back.</RudiAccordion.Item>
      <RudiAccordion.Item id="warranty" title="Warranty" isDisabled>Not covered.</RudiAccordion.Item>
    </RudiAccordion>
  )
}

const button = (name: string) => screen.getByRole('button', { name })
const open = () =>
  screen.getAllByRole('button').filter((el) => el.getAttribute('aria-expanded') === 'true').map((el) => el.textContent)

describe('Accordion', () => {
  it('renders each header as a button alone in a heading, named by the title (A1, A3)', async () => {
    const { container } = render(<Example className="mine" defaultExpandedKeys={['shipping']} />)
    expect(container.firstChild).toHaveClass('rudi-accordion', 'mine')
    for (const name of ['Shipping', 'Returns', 'Warranty']) {
      const heading = screen.getByRole('heading', { name, level: 3 })
      expect([...heading.children]).toEqual([button(name)])
      expect(button(name).querySelector('.rudi-accordion__icon')).toHaveAttribute('aria-hidden', 'true')
    }
    expect(await axe(container)).toHaveNoViolations()
  })

  it.each([1, 2, 3, 4, 5, 6] as const)('takes heading level %s (A2)', (headingLevel) => {
    render(<Example headingLevel={headingLevel} />)
    expect(screen.getByRole('heading', { name: 'Shipping', level: headingLevel }).tagName).toBe(`H${headingLevel}`)
  })

  it('points aria-controls at a panel that exists open and closed, and labels it (A5, A14)', () => {
    render(<Example defaultExpandedKeys={['shipping']} />)
    for (const name of ['Shipping', 'Returns']) {
      const panel = document.getElementById(button(name).getAttribute('aria-controls')!)!
      expect(panel).toHaveAttribute('role', 'group')
      expect(panel).toHaveAttribute('aria-labelledby', button(name).id)
    }
    expect(screen.getByRole('group', { name: 'Shipping' })).toHaveTextContent('Ships in two days.')
    expect(screen.queryByRole('group', { name: 'Returns' })).not.toBeInTheDocument()
    expect(screen.queryByRole('region')).not.toBeInTheDocument()
  })

  // In Safari 26, VoiceOver can't read content after a script removes `hidden="until-found"`
  // (https://bugs.webkit.org/show_bug.cgi?id=310623). Our panels avoid that only because React Aria also
  // changes `aria-hidden`. If an update drops the attribute, set it on the panel ourselves.
  it.each(['multiple', 'single'] as const)('switches aria-hidden on the panel as it opens and closes (%s)', async (expansionMode) => {
    render(<Example expansionMode={expansionMode} />)
    const panel = document.getElementById(button('Shipping').getAttribute('aria-controls')!)
    expect(panel).toHaveAttribute('aria-hidden', 'true')
    await userEvent.click(button('Shipping'))
    expect(panel).toHaveAttribute('aria-hidden', 'false')
    await userEvent.click(button('Shipping'))
    expect(panel).toHaveAttribute('aria-hidden', 'true')
  })

  it('opens several items, and reports every open id (A4, A23)', async () => {
    const onExpandedChange = vi.fn()
    render(<Example onExpandedChange={onExpandedChange} />)
    expect(open()).toEqual([])
    await userEvent.click(button('Returns'))
    await userEvent.click(button('Shipping'))
    expect(open()).toEqual(['Shipping', 'Returns'])
    await userEvent.click(button('Returns'))
    expect(onExpandedChange.mock.calls).toEqual([[['returns']], [['returns', 'shipping']], [['shipping']]])
  })

  it('opens one item at a time in single mode, and lets the open one close (A23)', async () => {
    const onExpandedChange = vi.fn()
    render(<Example expansionMode="single" onExpandedChange={onExpandedChange} />)
    await userEvent.click(button('Shipping'))
    await userEvent.click(button('Returns'))
    expect(open()).toEqual(['Returns'])
    await userEvent.click(button('Returns'))
    expect(open()).toEqual([])
    expect(onExpandedChange.mock.calls).toEqual([[['shipping']], [['returns']], [[]]])
  })

  it.each(['expandedKeys', 'defaultExpandedKeys'])('counts only the first of several %s in single mode, without calling back', (prop) => {
    const onExpandedChange = vi.fn()
    render(<Example expansionMode="single" {...{ [prop]: ['returns', 'shipping'] }} onExpandedChange={onExpandedChange} />)
    expect(open()).toEqual(['Returns'])
    expect(onExpandedChange).not.toHaveBeenCalled()
  })

  it('takes a plain array state setter', async () => {
    function Controlled() {
      const [keys, setKeys] = useState<string[]>([])
      return <Example expandedKeys={keys} onExpandedChange={setKeys} />
    }
    render(<Controlled />)
    await userEvent.click(button('Shipping'))
    expect(open()).toEqual(['Shipping'])
  })

  it('stays put when the app ignores the change (A11)', async () => {
    render(<Example expandedKeys={['shipping']} onExpandedChange={() => {}} />)
    await userEvent.click(button('Shipping'))
    await userEvent.click(button('Returns'))
    expect(open()).toEqual(['Shipping'])
  })

  it('disables the header natively, and keeps an open disabled item open (A12)', async () => {
    const { container } = render(<Example defaultExpandedKeys={['warranty']} />)
    expect(button('Warranty')).toBeDisabled()
    await userEvent.click(button('Warranty'))
    expect(open()).toEqual(['Warranty'])
    expect(await axe(container)).toHaveNoViolations()
  })

  it('submits fields in a closed panel', () => {
    const { container } = render(
      <form>
        <RudiAccordion>
          <RudiAccordionItem id="a" title="A" className="item"><input name="city" defaultValue="Oslo" /></RudiAccordionItem>
        </RudiAccordion>
      </form>,
    )
    expect([...new FormData(container.querySelector('form')!)]).toEqual([['city', 'Oslo']])
    expect(container.querySelector('.rudi-accordion__item')).toHaveClass('item')
  })

  it('explains itself when an item is rendered on its own', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<RudiAccordionItem id="a" title="A">Text</RudiAccordionItem>)).toThrow(/inside <RudiAccordion>/)
    vi.restoreAllMocks()
  })

})
