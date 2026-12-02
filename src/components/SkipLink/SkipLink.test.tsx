import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { describe, it, expect } from 'vitest'
import { RudiSkipLink } from './SkipLink'

function Page(props: { href?: string }) {
  return (
    <>
      <RudiSkipLink {...props} />
      <nav>
        <a href="/a">Nav link</a>
      </nav>
      <main id="main" tabIndex={-1}>
        <h1>Page</h1>
      </main>
    </>
  )
}

describe('SkipLink', () => {
  it('renders an anchor with the default href and label', () => {
    render(<Page />)
    const link = screen.getByRole('link', { name: 'Skip to content' })
    expect(link).toHaveAttribute('href', '#main')
    expect(link).toHaveClass('rudi-skip-link')
  })

  it('is the first tab stop and moves focus to its target', async () => {
    const user = userEvent.setup()
    render(<Page />)
    await user.tab()
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(screen.getByRole('main')).toHaveFocus()
  })

  it('has no accessibility violations', async () => {
    const { container } = render(<Page />)
    expect(await axe(container)).toHaveNoViolations()
  })
})
