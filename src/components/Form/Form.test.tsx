import { useState } from 'react'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { describe, it, expect, vi } from 'vitest'
import { RudiForm } from './Form'
import { RudiInput } from '../Input/Input'
import { RudiRadioGroup } from '../RadioGroup/RadioGroup'
import { RudiRadio } from '../RadioGroup/Radio'
import { RudiDatePicker } from '../DatePicker/DatePicker'
import { RudiRouterProvider } from '../RouterProvider/RouterProvider'

function Booking({ onValid = () => {} }: { onValid?: (data: FormData) => void }) {
  const [errors, setErrors] = useState<string[]>([])
  return (
    <RudiForm
      aria-label="Booking"
      errors={errors}
      onSubmit={(data) => {
        const problems = data.get('reference') ? [] : ['Reference is required.']
        setErrors(problems)
        if (!problems.length) onValid(data)
      }}
    >
      <RudiInput label="Reference" name="reference" />
      <button type="submit">Book</button>
    </RudiForm>
  )
}

describe('Form', () => {
  it('submits FormData without reloading', async () => {
    const onValid = vi.fn()
    render(<Booking onValid={onValid} />)
    await userEvent.type(screen.getByLabelText('Reference'), 'REF-1')
    await userEvent.click(screen.getByRole('button', { name: 'Book' }))
    expect(onValid.mock.calls[0][0].get('reference')).toBe('REF-1')
  })

  it('shows and focuses an error summary', async () => {
    render(<Booking />)
    await userEvent.click(screen.getByRole('button', { name: 'Book' }))
    expect(screen.getByText('1 problem to fix')).toBeInTheDocument()
    expect(screen.getByText('Reference is required.')).toBeInTheDocument()
    expect(screen.getByText('1 problem to fix').closest('.rudi-form__summary')).toHaveFocus()
  })

  it('removes the summary once fixed', async () => {
    render(<Booking />)
    await userEvent.click(screen.getByRole('button', { name: 'Book' }))
    await userEvent.type(screen.getByLabelText('Reference'), 'REF-1')
    await userEvent.click(screen.getByRole('button', { name: 'Book' }))
    expect(screen.queryByText('1 problem to fix')).not.toBeInTheDocument()
  })

  it('pluralizes and accepts a custom title', () => {
    const { rerender } = render(
      <RudiForm errors={['A', 'B']}>
        <span />
      </RudiForm>,
    )
    expect(screen.getByText('2 problems to fix')).toBeInTheDocument()
    rerender(
      <RudiForm errors={['A']} errorTitle={() => 'Fix this first'}>
        <span />
      </RudiForm>,
    )
    expect(screen.getByText('Fix this first')).toBeInTheDocument()
  })

  it('has no accessibility violations with errors shown', async () => {
    const { container } = render(
      <RudiForm aria-label="Booking" errors={['Reference is required.']}>
        <RudiInput label="Reference" errorMessage="Reference is required." />
      </RudiForm>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
  it('does not steal focus when errors change while editing', async () => {
    function Live() {
      const [value, setValue] = useState('')
      const [submitted, setSubmitted] = useState(false)
      const errors = submitted && !value ? ['Reference is required.'] : submitted && value.length < 3 ? ['Too short.'] : []
      return (
        <RudiForm aria-label="Live" errors={errors} onSubmit={() => setSubmitted(true)}>
          <RudiInput label="Reference" value={value} onChange={setValue} />
          <button type="submit">Book</button>
        </RudiForm>
      )
    }
    render(<Live />)
    await userEvent.click(screen.getByRole('button', { name: 'Book' }))
    expect(screen.getByText('1 problem to fix').closest('.rudi-form__summary')).toHaveFocus()
    await userEvent.click(screen.getByLabelText('Reference'))
    await userEvent.keyboard('a')
    expect(screen.getByText('Too short.')).toBeInTheDocument()
    expect(screen.getByLabelText('Reference')).toHaveFocus()
  })

  describe('linked errors', () => {
    const linked = (
      <RudiForm
        aria-label="Shipment"
        errors={[
          { message: 'Enter a reference.', fieldId: 'reference' },
          { message: 'Choose a service.', fieldId: 'service' },
          { message: 'Choose a pickup date.', fieldId: 'pickup' },
          { message: 'Missing field.', fieldId: 'nowhere' },
          'Something went wrong.',
        ]}
      >
        <RudiInput id="reference" label="Reference" errorMessage="Enter a reference." />
        <RudiRadioGroup id="service" label="Service" errorMessage="Choose a service.">
          <RudiRadio value="air">Air</RudiRadio>
          <RudiRadio value="ground">Ground</RudiRadio>
        </RudiRadioGroup>
        <RudiDatePicker id="pickup" label="Pickup date" errorMessage="Choose a pickup date." />
      </RudiForm>
    )

    it('renders entries with a fieldId as links and plain strings as text', () => {
      render(linked)
      expect(screen.getByRole('link', { name: 'Enter a reference.' })).toHaveAttribute('href', '#reference')
      expect(screen.getByRole('link', { name: 'Choose a service.' })).toHaveAttribute('href', '#service')
      expect(screen.queryByRole('link', { name: 'Something went wrong.' })).not.toBeInTheDocument()
      expect(screen.getByText('Something went wrong.').tagName).toBe('LI')
      expect(screen.getByText('5 problems to fix')).toBeInTheDocument()
    })

    it('focuses a focusable target directly and scrolls it to the center', async () => {
      const scrollIntoView = vi.fn()
      Element.prototype.scrollIntoView = scrollIntoView
      render(linked)
      await userEvent.click(screen.getByRole('link', { name: 'Enter a reference.' }))
      expect(screen.getByRole('textbox', { name: 'Reference' })).toHaveFocus()
      expect(scrollIntoView).toHaveBeenCalledWith(expect.objectContaining({ block: 'center' }))
      expect(window.location.hash).toBe('')
      delete (Element.prototype as Partial<Element>).scrollIntoView
    })

    it('falls back to the first focusable descendant of a wrapper', async () => {
      render(linked)
      await userEvent.click(screen.getByRole('link', { name: 'Choose a service.' }))
      expect(screen.getByRole('radio', { name: 'Air' })).toHaveFocus()
      await userEvent.click(screen.getByRole('link', { name: 'Choose a pickup date.' }))
      const group = screen.getByRole('group', { name: 'Pickup date' })
      expect(document.activeElement).toBe(within(group).getAllByRole('spinbutton')[0])
    })

    it('works from the keyboard', async () => {
      render(linked)
      screen.getByRole('link', { name: 'Enter a reference.' }).focus()
      await userEvent.keyboard('{Enter}')
      expect(screen.getByRole('textbox', { name: 'Reference' })).toHaveFocus()
    })

    it('does nothing harmful when the target does not exist', async () => {
      render(linked)
      const link = screen.getByRole('link', { name: 'Missing field.' })
      await userEvent.click(link)
      expect(link).toHaveFocus()
      expect(window.location.hash).toBe('')
    })

    it('does not hand the link to a mounted router', async () => {
      const navigate = vi.fn()
      render(<RudiRouterProvider navigate={navigate}>{linked}</RudiRouterProvider>)
      await userEvent.click(screen.getByRole('link', { name: 'Enter a reference.' }))
      expect(navigate).not.toHaveBeenCalled()
      expect(screen.getByRole('textbox', { name: 'Reference' })).toHaveFocus()
    })

    it('tolerates repeated messages', () => {
      const error = vi.spyOn(console, 'error').mockImplementation(() => {})
      render(
        <RudiForm errors={['Required.', 'Required.', { message: 'Required.', fieldId: 'a' }]}>
          <span />
        </RudiForm>,
      )
      expect(screen.getAllByText('Required.')).toHaveLength(3)
      expect(error).not.toHaveBeenCalledWith(expect.stringContaining('same key'), expect.anything(), expect.anything())
      error.mockRestore()
    })

    it('has no accessibility violations', async () => {
      const { container } = render(linked)
      expect(await axe(container)).toHaveNoViolations()
    })
  })
})
