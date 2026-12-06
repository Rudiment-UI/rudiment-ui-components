import { render, screen, fireEvent, waitFor, createEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { describe, it, expect, vi } from 'vitest'
import { RudiFileUpload, type RudiFileUploadProps } from './FileUpload'
import { RudiForm } from '@/components/Form/Form'

const file = (name: string, type: string, size = 10) =>
  new File(['x'.repeat(size)], name, { type })

const field = (props: Partial<RudiFileUploadProps> = {}) => (
  <RudiFileUpload label="Attachments" {...props} />
)

const input = (container: HTMLElement) => container.querySelector<HTMLInputElement>('input[type="file"]')!
const zone = (container: HTMLElement) => container.querySelector<HTMLElement>('.rudi-file-upload__zone')!

/** A DataTransfer stand-in: jsdom has none. Items follow the DataTransferItem shape React Aria reads. */
function transfer(items: { file?: File; entryIsDirectory?: boolean; text?: string }[]) {
  return {
    dropEffect: 'copy',
    effectAllowed: 'all',
    types: items.map((i) => (i.file ? 'Files' : 'text/plain')),
    items: items.map((i) =>
      i.file
        ? {
            kind: 'file',
            type: i.file.type,
            getAsFile: () => i.file,
            webkitGetAsEntry: () => ({ isDirectory: !!i.entryIsDirectory, isFile: !i.entryIsDirectory, name: i.file!.name }),
          }
        : { kind: 'string', type: 'text/plain', getAsString: (cb: (s: string) => void) => cb(i.text ?? '') },
    ),
    files: items.filter((i) => i.file).map((i) => i.file),
    getData: () => '',
    setData: () => {},
  }
}

function drop(target: HTMLElement, items: Parameters<typeof transfer>[0]) {
  const dataTransfer = transfer(items)
  fireEvent(target, Object.assign(createEvent.dragEnter(target), { dataTransfer }))
  fireEvent(target, Object.assign(createEvent.dragOver(target), { dataTransfer }))
  fireEvent(target, Object.assign(createEvent.drop(target), { dataTransfer }))
}

describe('FileUpload', () => {
  it('renders the label, prompt and Browse button, with no axe violations', async () => {
    const { container } = render(
      field({ description: 'PDF up to 5 MB', isRequired: true, acceptedFileTypes: ['.pdf'] }),
    )
    expect(screen.getByText('Drag files here or')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Browse files' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('has no axe violations with custom children, an error and a hidden label', async () => {
    const { container } = render(
      field({ children: <p>Custom prompt</p>, errorMessage: 'Too big', labelHidden: true }),
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('names the zone with the label and links the description and error to the Browse button', () => {
    const { container, rerender } = render(field({ description: 'PDF only' }))
    expect(screen.getByRole('button', { name: 'Browse files' })).toHaveAccessibleDescription('PDF only')
    expect(screen.getByRole('button', { name: /Attachments/ })).toBeInTheDocument() // the zone's own button
    rerender(field({ description: 'PDF only', errorMessage: 'Wrong type' }))
    expect(screen.getByRole('button', { name: 'Browse files' })).toHaveAccessibleDescription('Wrong type')
    expect(screen.queryByText('PDF only')).not.toBeInTheDocument()
    expect(container.querySelector('.rudi-file-upload')).toHaveAttribute('data-invalid', 'true')
  })

  it('opens the file picker from the keyboard, with no dragging', async () => {
    const user = userEvent.setup()
    const { container } = render(field())
    const click = vi.spyOn(input(container), 'click')
    await user.tab()
    // The zone's own paste target comes first; the Browse button is next.
    while (document.activeElement !== screen.getByRole('button', { name: 'Browse files' })) await user.tab()
    await user.keyboard('{Enter}')
    expect(click).toHaveBeenCalledTimes(1)
  })

  it('passes the picker accept list and multiple flag to the input', () => {
    const { container } = render(field({ acceptedFileTypes: ['image/*', '.pdf'], allowsMultiple: true }))
    expect(input(container)).toHaveAttribute('accept', 'image/*,.pdf')
    expect(input(container)).toHaveAttribute('multiple')
  })

  it('validates browsed files: accepted ones go to onSelect, the rest to onReject', () => {
    const onSelect = vi.fn()
    const onReject = vi.fn()
    const { container } = render(
      field({ onSelect, onReject, acceptedFileTypes: ['image/*'], maxSize: 100, allowsMultiple: true }),
    )
    const ok = file('a.png', 'image/png')
    const wrongType = file('b.txt', 'text/plain')
    const tooBig = file('c.png', 'image/png', 101)
    fireEvent.change(input(container), { target: { files: [ok, wrongType, tooBig] } })
    expect(onSelect).toHaveBeenCalledWith([ok])
    expect(onReject).toHaveBeenCalledWith([
      { file: wrongType, reason: 'type' },
      { file: tooBig, reason: 'size' },
    ])
  })

  it('reports count rejections when several files are picked and multiple is off', () => {
    const onSelect = vi.fn()
    const onReject = vi.fn()
    const { container } = render(field({ onSelect, onReject }))
    const [a, b] = [file('a.png', 'image/png'), file('b.png', 'image/png')]
    fireEvent.change(input(container), { target: { files: [a, b] } })
    expect(onSelect).toHaveBeenCalledWith([a])
    expect(onReject).toHaveBeenCalledWith([{ file: b, reason: 'count' }])
  })

  it('does not call onSelect when nothing passes, and does not call onReject when all pass', () => {
    const onSelect = vi.fn()
    const onReject = vi.fn()
    const { container } = render(field({ onSelect, onReject, acceptedFileTypes: ['.pdf'] }))
    fireEvent.change(input(container), { target: { files: [file('a.png', 'image/png')] } })
    expect(onSelect).not.toHaveBeenCalled()
    expect(onReject).toHaveBeenCalledTimes(1)
    onReject.mockClear()
    fireEvent.change(input(container), { target: { files: [file('a.pdf', 'application/pdf')] } })
    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(onReject).not.toHaveBeenCalled()
  })

  it('clears the input before each pick so choosing the same file twice fires again', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const { container } = render(field({ onSelect }))
    const el = input(container)
    const same = file('a.png', 'image/png')
    await user.upload(el, same)
    expect(onSelect).toHaveBeenCalledTimes(1)
    // A real picker would leave the first file in place: the Browse press must reset it.
    expect(el.files).toHaveLength(1)
    await user.click(screen.getByRole('button', { name: 'Browse files' }))
    expect(el.value).toBe('')
    await user.upload(el, same)
    expect(onSelect).toHaveBeenCalledTimes(2)
  })

  it('validates dropped files the same way', async () => {
    const onSelect = vi.fn()
    const onReject = vi.fn()
    const { container } = render(
      field({ onSelect, onReject, acceptedFileTypes: ['image/*'], allowsMultiple: true }),
    )
    const ok = file('a.png', 'image/png')
    const bad = file('b.txt', 'text/plain')
    drop(zone(container), [{ file: ok }, { file: bad }])
    await waitFor(() => expect(onSelect).toHaveBeenCalledWith([ok]))
    expect(onReject).toHaveBeenCalledWith([{ file: bad, reason: 'type' }])
  })

  it('keeps one file and rejects the others when several are dropped without allowsMultiple', async () => {
    const onSelect = vi.fn()
    const onReject = vi.fn()
    const { container } = render(field({ onSelect, onReject }))
    const [a, b, c] = [file('a.png', 'image/png'), file('b.png', 'image/png'), file('c.png', 'image/png')]
    drop(zone(container), [{ file: a }, { file: b }, { file: c }])
    await waitFor(() => expect(onSelect).toHaveBeenCalledWith([a]))
    expect(onReject).toHaveBeenCalledWith([
      { file: b, reason: 'count' },
      { file: c, reason: 'count' },
    ])
  })

  it('ignores dropped directories and text', async () => {
    const onSelect = vi.fn()
    const onReject = vi.fn()
    const { container } = render(field({ onSelect, onReject, allowsMultiple: true }))
    const real = file('a.png', 'image/png')
    drop(zone(container), [
      { file: file('folder', ''), entryIsDirectory: true },
      { text: 'hello' },
      { file: real },
    ])
    await waitFor(() => expect(onSelect).toHaveBeenCalledWith([real]))
    expect(onReject).not.toHaveBeenCalled()
  })

  it('shows a distinct drag-over state and the active prompt', () => {
    const { container } = render(field({ dropActiveLabel: 'Release now' }))
    expect(zone(container)).not.toHaveAttribute('data-drop-target')
    fireEvent(
      zone(container),
      Object.assign(createEvent.dragEnter(zone(container)), { dataTransfer: transfer([{ file: file('a.png', 'image/png') }]) }),
    )
    expect(zone(container)).toHaveAttribute('data-drop-target', 'true')
    expect(screen.getByText('Release now')).toBeInTheDocument()
    expect(screen.queryByText('Drag files here or')).not.toBeInTheDocument()
  })

  it('uses overridden strings', () => {
    render(field({ dropLabel: 'Glissez ici ou', browseLabel: 'Parcourir' }))
    expect(screen.getByText('Glissez ici ou')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Parcourir' })).toBeInTheDocument()
  })

  it('replaces the prompt with children but keeps the Browse button', () => {
    render(field({ children: <p>Custom prompt</p> }))
    expect(screen.getByText('Custom prompt')).toBeInTheDocument()
    expect(screen.queryByText('Drag files here or')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Browse files' })).toBeInTheDocument()
  })

  it('disables the Browse button and ignores drops when disabled', async () => {
    const onSelect = vi.fn()
    const { container } = render(field({ isDisabled: true, onSelect }))
    expect(screen.getByRole('button', { name: 'Browse files' })).toBeDisabled()
    expect(zone(container)).toHaveAttribute('data-disabled', 'true')
    drop(zone(container), [{ file: file('a.png', 'image/png') }])
    await new Promise((r) => setTimeout(r, 20))
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('shows the required asterisk, hidden from assistive tech', () => {
    const { container } = render(field({ isRequired: true }))
    expect(container.querySelector('.rudi-file-upload__required')).toHaveAttribute('aria-hidden', 'true')
  })

  it('puts id on the Browse button so RudiForm can focus it', async () => {
    const user = userEvent.setup()
    render(
      <RudiForm errors={[{ message: 'Attach a file.', fieldId: 'files' }]} onSubmit={() => {}}>
        {field({ id: 'files' })}
        <button type="submit">Send</button>
      </RudiForm>,
    )
    expect(screen.getByRole('button', { name: 'Browse files' })).toHaveAttribute('id', 'files')
    expect(document.querySelectorAll('#files')).toHaveLength(1)
    await user.click(screen.getByRole('button', { name: 'Send' }))
    await user.click(screen.getByRole('link', { name: 'Attach a file.' }))
    expect(screen.getByRole('button', { name: 'Browse files' })).toHaveFocus()
  })

  it('merges className onto the wrapper', () => {
    const { container } = render(field({ className: 'mine' }))
    expect(container.firstElementChild).toHaveClass('rudi-file-upload', 'mine')
  })
})
