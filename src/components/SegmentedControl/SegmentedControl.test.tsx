import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { describe, it, expect, vi } from 'vitest'
import { RudiSegmentedControl } from './SegmentedControl'
import { RudiSegment } from './Segment'

function Range(props: Partial<React.ComponentProps<typeof RudiSegmentedControl>>) {
  return (
    <RudiSegmentedControl label="Range" {...props}>
      <RudiSegment value="1d">1D</RudiSegment>
      <RudiSegment value="1w">1W</RudiSegment>
      <RudiSegment value="1m">1M</RudiSegment>
    </RudiSegmentedControl>
  )
}

describe('RudiSegmentedControl', () => {
  it('is a radio group named by its label, with a radio per segment', () => {
    render(<Range />)
    expect(screen.getByRole('radiogroup', { name: 'Range' })).toBeInTheDocument()
    expect(screen.getAllByRole('radio')).toHaveLength(3)
    expect(screen.getByRole('radio', { name: '1W' })).toBeInTheDocument()
  })

  it('shows the label by default', () => {
    render(<Range />)
    expect(screen.getByText('Range')).toHaveClass('rudi-segmented-control__label')
  })

  it('keeps the label as the accessible name when labelHidden', () => {
    render(<Range labelHidden />)
    expect(screen.getByRole('radiogroup', { name: 'Range' })).toBeInTheDocument()
    expect(screen.getByText('Range')).not.toHaveClass('rudi-segmented-control__label')
  })

  it('selects the defaultValue and marks the segment', () => {
    render(<Range defaultValue="1w" />)
    expect(screen.getByRole('radio', { name: '1W' })).toBeChecked()
    expect(screen.getByRole('radio', { name: '1W' }).closest('label')).toHaveClass('rudi-segment--selected')
    expect(screen.getByRole('radio', { name: '1D' }).closest('label')).not.toHaveClass('rudi-segment--selected')
  })

  it('calls onChange with the value string on click', async () => {
    const onChange = vi.fn()
    render(<Range onChange={onChange} />)
    await userEvent.click(screen.getByText('1M'))
    expect(onChange).toHaveBeenCalledWith('1m')
  })

  it('follows a controlled value', () => {
    const { rerender } = render(<Range value="1d" />)
    expect(screen.getByRole('radio', { name: '1D' })).toBeChecked()
    rerender(<Range value="1m" />)
    expect(screen.getByRole('radio', { name: '1M' })).toBeChecked()
  })

  it('moves the selection with the arrow keys, from one Tab stop', async () => {
    const onChange = vi.fn()
    render(<Range defaultValue="1d" onChange={onChange} />)
    await userEvent.tab()
    expect(screen.getByRole('radio', { name: '1D' })).toHaveFocus()
    await userEvent.keyboard('{ArrowRight}')
    expect(onChange).toHaveBeenLastCalledWith('1w')
    expect(screen.getByRole('radio', { name: '1W' })).toBeChecked()
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}')
    expect(onChange).toHaveBeenLastCalledWith('1m')
  })

  it('applies size and fullWidth classes', () => {
    const { container } = render(<Range size="sm" fullWidth />)
    expect(container.firstChild).toHaveClass('rudi-segmented-control--full')
    expect(screen.getByRole('radio', { name: '1D' }).closest('label')).toHaveClass('rudi-segment--sm')
  })

  it('defaults to the md size', () => {
    render(<Range />)
    expect(screen.getByRole('radio', { name: '1D' }).closest('label')).toHaveClass('rudi-segment--md')
  })

  it('disables every segment with isDisabled', async () => {
    const onChange = vi.fn()
    render(<Range isDisabled onChange={onChange} />)
    screen.getAllByRole('radio').forEach((radio) => expect(radio).toBeDisabled())
    await userEvent.click(screen.getByText('1M'))
    expect(onChange).not.toHaveBeenCalled()
  })

  it('disables a single segment', () => {
    render(
      <RudiSegmentedControl label="Range">
        <RudiSegment value="1d">1D</RudiSegment>
        <RudiSegment value="1y" isDisabled>
          1Y
        </RudiSegment>
      </RudiSegmentedControl>,
    )
    expect(screen.getByRole('radio', { name: '1Y' })).toBeDisabled()
    expect(screen.getByRole('radio', { name: '1D' })).toBeEnabled()
  })

  it('names an icon-only segment from aria-label', () => {
    render(
      <RudiSegmentedControl label="View">
        <RudiSegment value="chart" icon="mdi:chart-line" aria-label="Chart" />
        <RudiSegment value="table" icon="mdi:table" aria-label="Table" />
      </RudiSegmentedControl>,
    )
    expect(screen.getByRole('radio', { name: 'Chart' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Chart' }).closest('label')).toHaveClass('rudi-segment--icon-only')
  })

  it('shows an icon beside the label', () => {
    const { container } = render(
      <RudiSegmentedControl label="Layout">
        <RudiSegment value="list" icon="mdi:view-list">
          List
        </RudiSegment>
      </RudiSegmentedControl>,
    )
    expect(container.querySelector('.rudi-segment__icon')).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'List' })).toBeInTheDocument()
  })

  it('throws when a segment is used outside a control', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<RudiSegment value="a">A</RudiSegment>)).toThrow(/inside a RudiSegmentedControl/)
    error.mockRestore()
  })

  it('merges className', () => {
    const { container } = render(<Range className="custom" />)
    expect(container.firstChild).toHaveClass('rudi-segmented-control', 'custom')
  })

  it('has no axe violations', async () => {
    const { container } = render(<Range defaultValue="1w" />)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('has no axe violations with a hidden label and icon-only segments', async () => {
    const { container } = render(
      <RudiSegmentedControl label="View" labelHidden>
        <RudiSegment value="chart" icon="mdi:chart-line" aria-label="Chart" />
        <RudiSegment value="table" icon="mdi:table" aria-label="Table" />
      </RudiSegmentedControl>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
