import { VisuallyHidden } from 'react-aria'
import { cn } from '@/utils/cn'
import { RudiIcon } from '@/components/Icon/Icon'
import './stepper.css'

/**
 * Progress state of a step: finished, in progress, not yet reached, or blocked.
 * `error` marks the step where progress has stopped and needs attention (overdue, failed, rejected); like `current`, it is the step the process is on.
 */
export type RudiStepStatus = 'complete' | 'current' | 'upcoming' | 'error'

/** One step in a `RudiStepper`. */
export interface RudiStepperStep {
  /** Step title. */
  label: string
  /** Secondary text shown under the label. */
  description?: string
  /** Iconify icon name for the node. Falls back to a check (complete), an alert (error) or the step number. */
  icon?: string
  /**
   * Progress state of the step. An `error` step is shown in the error color with an alert icon; say what went wrong in `description`, because color and icon aren't announced.
   * @default 'upcoming'
   */
  status?: RudiStepStatus
}

/** Props for `RudiStepper`. */
export interface RudiStepperProps {
  /** Steps in order. */
  steps: RudiStepperStep[]
  /**
   * `horizontal` is a progress track; `vertical` is a timeline.
   * @default 'horizontal'
   */
  orientation?: 'horizontal' | 'vertical'
  /**
   * `default` shows a node and label per step. `segments` is a compact row of bars, one per step, with no visible labels, for a wizard or onboarding where the step count matters more than the names.
   * In `segments` the labels, descriptions and statuses are visually hidden but still read by screen readers, and `orientation` is ignored: the bars always run in a row. An `error` step is striped as well as colored, so it does not rely on color alone.
   * @default 'default'
   */
  variant?: 'default' | 'segments'
  /**
   * Size of the step nodes and text, or the thickness of the bars in the `segments` variant.
   * @default 'md'
   */
  size?: 'sm' | 'md'
  /**
   * Text read after each step's label in the `segments` variant, where status is otherwise only shown by color. Override it to translate. Steps without a status read as `upcoming`. Not used in the `default` variant.
   * @default { complete: 'Complete', current: 'Current', upcoming: 'Upcoming', error: 'Error' }
   */
  statusLabels?: Partial<Record<RudiStepStatus, string>>
  /** Extra class names, merged with the component's own classes rather than replacing them. */
  className?: string
}

const DEFAULT_STATUS_LABELS: Record<RudiStepStatus, string> = {
  complete: 'Complete',
  current: 'Current',
  upcoming: 'Upcoming',
  error: 'Error',
}

function nodeContent(step: RudiStepperStep, index: number) {
  // The node sets the color (white on a filled node), even when an app overrides the icon color token.
  if (step.icon) return <RudiIcon icon={step.icon} size="sm" color="currentColor" />
  if (step.status === 'complete') return <RudiIcon icon="lucide:check" size="sm" color="currentColor" />
  if (step.status === 'error') return <RudiIcon icon="lucide:circle-alert" size="sm" color="currentColor" />
  return <span className="rudi-stepper__number">{index + 1}</span>
}

/**
 * Ordered list of steps that shows progress through a multi-step process. Display only: it has no internal state or navigation, so set each step's `status` from your own state.
 * The `segments` variant shows the same steps as a compact row of bars. The step with `status: 'current'` or `'error'` gets `aria-current="step"`; steps without a status are treated as `upcoming`.
 * @example
 * ```tsx
 * <RudiStepper
 *   steps={[
 *     { label: 'Cart', status: 'complete' },
 *     { label: 'Payment', status: 'current' },
 *     { label: 'Confirm' },
 *   ]}
 * />
 * ```
 */
export function RudiStepper({
  steps,
  orientation = 'horizontal',
  variant = 'default',
  size = 'md',
  statusLabels,
  className,
}: RudiStepperProps) {
  if (variant === 'segments') {
    const labels = { ...DEFAULT_STATUS_LABELS, ...statusLabels }
    return (
      <ol className={cn('rudi-stepper', 'rudi-stepper--segments', `rudi-stepper--${size}`, className)}>
        {steps.map((step, i) => {
          const status = step.status ?? 'upcoming'
          const active = status === 'current' || status === 'error'
          return (
            <li
              key={`${step.label}-${i}`}
              className={cn('rudi-stepper__step', `rudi-stepper__step--${status}`)}
              aria-current={active ? 'step' : undefined}
            >
              <span className="rudi-stepper__segment" aria-hidden="true" />
              <VisuallyHidden>
                {step.label}, {labels[status]}
                {step.description ? `. ${step.description}` : ''}
              </VisuallyHidden>
            </li>
          )
        })}
      </ol>
    )
  }

  return (
    <ol
      className={cn(
        'rudi-stepper',
        `rudi-stepper--${orientation}`,
        `rudi-stepper--${size}`,
        className,
      )}
    >
      {steps.map((step, i) => {
        const status = step.status ?? 'upcoming'
        const active = status === 'current' || status === 'error'
        const filled = status === 'complete' || active
        // A connector is "filled" once the step it leads into is reached.
        const nextReached =
          i < steps.length - 1 && (steps[i + 1].status ?? 'upcoming') !== 'upcoming'
        return (
          <li
            key={`${step.label}-${i}`}
            className={cn('rudi-stepper__step', `rudi-stepper__step--${status}`)}
            aria-current={active ? 'step' : undefined}
          >
            <div className="rudi-stepper__marker">
              {i > 0 && (
                <span
                  className={cn(
                    'rudi-stepper__connector',
                    'rudi-stepper__connector--before',
                    filled && 'rudi-stepper__connector--filled',
                  )}
                  aria-hidden="true"
                />
              )}
              <span
                className={cn(
                  'rudi-stepper__node',
                  filled && 'rudi-stepper__node--filled',
                  status === 'error' && 'rudi-stepper__node--error',
                )}
              >
                {nodeContent(step, i)}
              </span>
              {i < steps.length - 1 && (
                <span
                  className={cn(
                    'rudi-stepper__connector',
                    'rudi-stepper__connector--after',
                    nextReached && 'rudi-stepper__connector--filled',
                  )}
                  aria-hidden="true"
                />
              )}
            </div>
            <div className="rudi-stepper__content">
              <span className="rudi-stepper__label">{step.label}</span>
              {step.description && (
                <span className="rudi-stepper__description">{step.description}</span>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
