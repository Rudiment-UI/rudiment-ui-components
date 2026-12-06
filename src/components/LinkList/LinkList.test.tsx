import { createRef } from 'react'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { describe, it, expect, vi } from 'vitest'
import { RudiRouterProvider } from '@/components/RouterProvider/RouterProvider'
import { RudiLinkList } from './LinkList'
import { RudiLinkListItem } from './LinkListItem'

describe('LinkList', () => {
  it('renders a list named by its visible label', () => {
    const ref = createRef<HTMLUListElement>()
    const { container } = render(
      <RudiLinkList ref={ref} label="Notes" className="mine">
        <RudiLinkListItem title="One" href="/1" />
        <RudiLinkListItem title="Two" href="/2" />
      </RudiLinkList>,
    )
    const list = screen.getByRole('list', { name: 'Notes' })
    expect(ref.current).toBe(list)
    expect(within(list).getAllByRole('listitem')).toHaveLength(2)
    expect(screen.getByText('Notes')).toHaveClass('rudi-link-list__label')
    expect(container.firstChild).toHaveClass('rudi-link-list', 'rudi-link-list--default', 'mine')
  })

  it('keeps a hidden label as the accessible name', () => {
    render(
      <RudiLinkList label="Notes" labelHidden density="compact">
        <RudiLinkListItem title="One" href="/1" />
      </RudiLinkList>,
    )
    expect(screen.getByRole('list', { name: 'Notes' })).toBeInTheDocument()
    expect(screen.getByText('Notes')).not.toHaveClass('rudi-link-list__label')
    expect(screen.getByText('Notes')).toHaveStyle({ position: 'absolute' })
  })

  it('puts the title, description and slots inside the one link', () => {
    const ref = createRef<HTMLElement>()
    render(
      <RudiLinkList label="Notes">
        <RudiLinkListItem
          ref={ref}
          title="Meal plan"
          description="29 Oct"
          start={<i data-testid="start" />}
          end="New"
          href="/1"
          className="row"
        />
      </RudiLinkList>,
    )
    const link = screen.getByRole('link', { name: /Meal plan.*29 Oct.*New/ })
    expect(link).toHaveAttribute('href', '/1')
    expect(link).toHaveClass('rudi-link-list__row', 'row')
    expect(link).toContainElement(screen.getByTestId('start'))
    expect(ref.current).toBe(link)
    expect(screen.getByRole('listitem').children).toHaveLength(1)
  })

  it('marks the current row: page for a link, true for a button', () => {
    render(
      <RudiLinkList label="Notes">
        <RudiLinkListItem title="Link" href="/1" isActive />
        <RudiLinkListItem title="Button" isActive />
        <RudiLinkListItem title="Other" href="/2" />
      </RudiLinkList>,
    )
    expect(screen.getByRole('link', { name: 'Link' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('button', { name: 'Button' })).toHaveAttribute('aria-current', 'true')
    expect(screen.getByRole('link', { name: 'Other' })).not.toHaveAttribute('aria-current')
  })

  it('calls onPress for pointer and keyboard', async () => {
    const user = userEvent.setup()
    const onPress = vi.fn()
    render(
      <RudiLinkList label="Notes">
        <RudiLinkListItem title="One" onPress={onPress} />
      </RudiLinkList>,
    )
    await user.click(screen.getByText('One'))
    await user.keyboard('{Enter}')
    await user.keyboard(' ')
    expect(onPress).toHaveBeenCalledTimes(3)
  })

  it('routes client-side under RudiRouterProvider', async () => {
    const navigate = vi.fn()
    render(
      <RudiRouterProvider navigate={navigate}>
        <RudiLinkList label="Notes">
          <RudiLinkListItem title="One" href="/1" />
        </RudiLinkList>
      </RudiRouterProvider>,
    )
    await userEvent.click(screen.getByRole('link', { name: 'One' }))
    expect(navigate).toHaveBeenCalledWith('/1', undefined)
  })

  it('disables links and buttons', async () => {
    const onPress = vi.fn()
    render(
      <RudiLinkList label="Notes">
        <RudiLinkListItem title="Link" href="/1" isDisabled onPress={onPress} />
        <RudiLinkListItem title="Button" isDisabled onPress={onPress} />
      </RudiLinkList>,
    )
    expect(screen.getByRole('link', { name: 'Link' })).toHaveAttribute('aria-disabled', 'true')
    expect(screen.getByRole('button', { name: 'Button' })).toBeDisabled()
    await userEvent.click(screen.getByText('Link'))
    await userEvent.click(screen.getByText('Button'))
    expect(onPress).not.toHaveBeenCalled()
  })

  it('has no accessibility violations', async () => {
    const { container } = render(
      <RudiLinkList label="Notes">
        <RudiLinkListItem title="One" description="Today" end="New" href="/1" isActive />
        <RudiLinkListItem title="Two" />
      </RudiLinkList>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
