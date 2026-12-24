import React, { forwardRef, useEffect, useRef, useState } from 'react'
import { useObjectRef } from '@react-aria/utils'
import { cn } from '@/utils/cn'
import { RudiAlert } from '@/components/Alert/Alert'
import { RudiLink } from '@/components/Link/Link'
import './form.css'

/**
 * One entry in `RudiForm`'s error summary. With a `fieldId`, the entry renders as a link to
 * `#<fieldId>`; activating it focuses that field (or the first focusable control inside it) and
 * scrolls it into view, as in the GOV.UK error summary. A field in a closed `RudiAccordion` item opens
 * the item first. Every Rudi field takes an `id` for this.
 */
export interface RudiFormError {
  /** The problem, written as a fix ("Choose a service."). Shown in the summary. */
  message: string
  /**
   * The `id` of the field to link to, as passed to the field's `id` prop. When the element is not
   * focusable itself (a radio group, a date picker's field group), its first focusable descendant
   * is focused. Omit it for a problem that belongs to no single field.
   */
  fieldId?: string
}

/**
 * Props for `RudiForm`. Also accepts native `<form>` attributes except `onSubmit` and `children`,
 * and spreads them onto the element. `noValidate` defaults to `true`, so validation is left to the app.
 */
export interface RudiFormProps
  extends Omit<React.FormHTMLAttributes<HTMLFormElement>, 'onSubmit' | 'children'> {
  /** Called on submit with the form's data. The page never reloads. */
  onSubmit?: (data: FormData, event: React.FormEvent<HTMLFormElement>) => void
  /**
   * Problems to fix, shown as a summary at the top. After each submit that leaves
   * problems, the summary receives focus so keyboard and screen-reader users land
   * on it. Updating `errors` while the user edits never moves focus.
   *
   * Each entry is a message string or a `RudiFormError`. An entry with a `fieldId` renders as a
   * link; activating it moves focus to that field (or the first focusable control inside it) and
   * scrolls it to the middle of the viewport, instead of jumping to the anchor.
   * @default []
   */
  errors?: Array<string | RudiFormError>
  /**
   * Builds the summary heading from the error count.
   * @default defaultTitle
   */
  errorTitle?: (count: number) => string
  /** The form's fields and buttons. */
  children: React.ReactNode
  /** Extra class names for the form element, merged with the component's own classes. */
  className?: string
}

const FOCUSABLE = [
  'input:not([type="hidden"]):not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'button:not([disabled])',
  '[tabindex]',
]
  .map((selector) => `${selector}:not([tabindex="-1"])`)
  .join(', ')

/** Focuses the element with `id` (or its first focusable descendant) and scrolls it into view. */
function focusField(id: string) {
  const target = document.getElementById(id)
  if (!target) return
  const control = target.matches(FOCUSABLE)
    ? target
    : target.querySelector<HTMLElement>(FOCUSABLE)
  if (!control) return
  const reduceMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  // Opens every closed `RudiAccordion` panel around the field, outermost first, as the browser does for a
  // plain link. React Aria listens for this event and opens the panel before the next line runs.
  document.querySelectorAll('[hidden="until-found"]').forEach((panel) => {
    if (panel.contains(control)) panel.dispatchEvent(new Event('beforematch'))
  })
  control.focus({ preventScroll: true })
  control.scrollIntoView?.({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' })
}

const defaultTitle = (count: number) => `${count} ${count === 1 ? 'problem' : 'problems'} to fix`

/**
 * A `<form>` that collects submitted values as `FormData`, never reloads the page, and shows a focusable error summary when `errors` is non-empty. Validate in `onSubmit` and pass the messages back via `errors`; field-level `errorMessage` props are set separately on each field. Give an entry a `fieldId` (`{ message, fieldId }`) and the matching field an `id` to make the entry a link that focuses the field.
 *
 * @example
 * <RudiForm onSubmit={(data) => save(data)} errors={[{ message: 'Enter a name.', fieldId: 'name' }]}>
 *   <RudiInput id="name" label="Name" name="name" />
 *   <RudiButton type="submit">Save</RudiButton>
 * </RudiForm>
 */
export const RudiForm = forwardRef<HTMLFormElement, RudiFormProps>(function RudiForm(
  { onSubmit, errors = [], errorTitle = defaultTitle, noValidate = true, className, children, ...props },
  forwardedRef,
) {
  const ref = useObjectRef(forwardedRef)
  const summaryRef = useRef<HTMLDivElement>(null)
  const hasErrors = errors.length > 0
  const [submits, setSubmits] = useState(0)

  // Focus the summary after a submit that leaves problems (not while the user is editing).
  useEffect(() => {
    if (submits > 0 && hasErrors) summaryRef.current?.focus()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once per submit only
  }, [submits])

  return (
    <form
      {...props}
      ref={ref}
      noValidate={noValidate}
      className={cn('rudi-form', className)}
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit?.(new FormData(event.currentTarget), event)
        setSubmits((n) => n + 1)
      }}
    >
      {hasErrors && (
        <div ref={summaryRef} tabIndex={-1} className="rudi-form__summary">
          <RudiAlert variant="error" title={errorTitle(errors.length)}>
            <ul className="rudi-form__summary-list">
              {errors.map((error, index) => {
                const { message, fieldId } = typeof error === 'string' ? { message: error } : error
                return (
                  // Messages may repeat, so the index keeps keys unique.
                  <li key={`${index}:${message}`}>
                    {fieldId ? (
                      <RudiLink
                        href={`#${fieldId}`}
                        underline="always"
                        onClick={(event) => {
                          event.preventDefault()
                          focusField(fieldId)
                        }}
                      >
                        {message}
                      </RudiLink>
                    ) : (
                      message
                    )}
                  </li>
                )
              })}
            </ul>
          </RudiAlert>
        </div>
      )}
      {children}
    </form>
  )
})
