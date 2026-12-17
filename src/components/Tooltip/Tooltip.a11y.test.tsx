// Accessibility checks for the ref-free trigger (React 18 support). They cover what the main test
// file doesn't: the description reaching RudiIconButton, a description the consumer already set,
// Escape on a tooltip opened by hover, and a trigger that drops aria-describedby.
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect } from 'vitest'
import { RudiTooltip, RudiTooltipTrigger } from './Tooltip'
import { RudiButton } from '../Button/Button'
import { RudiIconButton } from '../IconButton/IconButton'
import { RudiIcon } from '../Icon/Icon'

describe('TooltipTrigger accessibility', () => {
  // WCAG 4.1.2, APG tooltip pattern: the focusable trigger references the tooltip.
  it('describes a RudiIconButton trigger, which is where tooltips are most often used', async () => {
    const user = userEvent.setup()
    render(
      <RudiTooltipTrigger delay={0}>
        <RudiIconButton aria-label="Refresh">
          <RudiIcon icon="mdi:refresh" />
        </RudiIconButton>
        <RudiTooltip>Refresh data</RudiTooltip>
      </RudiTooltipTrigger>,
    )
    await user.tab()
    const button = screen.getByRole('button', { name: 'Refresh' })
    expect(button).toHaveFocus()
    expect(button).toHaveAccessibleDescription('Refresh data')
  })

  // WCAG 1.4.13 (dismissible): Escape closes a tooltip opened by hover, without moving the pointer.
  it('closes a hover-opened tooltip on Escape', async () => {
    const user = userEvent.setup()
    render(
      <RudiTooltipTrigger delay={0}>
        <RudiButton>Save</RudiButton>
        <RudiTooltip>Saves the draft</RudiTooltip>
      </RudiTooltipTrigger>,
    )
    await user.hover(document.body) // React Aria ignores a hover that follows a key press.
    await user.hover(screen.getByRole('button'))
    expect(screen.getByRole('tooltip')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
  })

  // WCAG 1.3.1 / 4.1.2: a trigger that already has a description (a hint, an error) must keep it.
  it('keeps a description the consumer set on the trigger, closed and open', async () => {
    const user = userEvent.setup()
    render(
      <>
        <p id="hint">Drafts are kept for 30 days</p>
        <RudiTooltipTrigger delay={0}>
          <RudiButton aria-describedby="hint">Save</RudiButton>
          <RudiTooltip>Saves the draft</RudiTooltip>
        </RudiTooltipTrigger>
      </>,
    )
    const button = screen.getByRole('button', { name: 'Save' })
    expect(button).toHaveAccessibleDescription('Drafts are kept for 30 days')
    await user.tab()
    expect(button).toHaveAccessibleDescription(expect.stringContaining('Drafts are kept for 30 days'))
    expect(button).toHaveAccessibleDescription(expect.stringContaining('Saves the draft'))
  })

  // Documents the degraded case: a trigger that drops aria-describedby still shows the tooltip, but
  // screen reader users get no description. This test pins the current behavior so a change is seen.
  it('still opens for a trigger that drops aria-describedby, but the trigger has no description', async () => {
    function DropsDescription() {
      return <button type="button">Save</button>
    }
    const user = userEvent.setup()
    render(
      <RudiTooltipTrigger delay={0}>
        <DropsDescription />
        <RudiTooltip>Saves the draft</RudiTooltip>
      </RudiTooltipTrigger>,
    )
    await user.tab()
    expect(screen.getByRole('tooltip')).toBeInTheDocument()
    expect(screen.getByRole('button')).not.toHaveAccessibleDescription()
  })
})
