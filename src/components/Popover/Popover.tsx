import {
  DialogTrigger as AriaDialogTrigger,
  Dialog as AriaDialog,
  Heading,
  Popover as AriaPopover,
  type PopoverProps as AriaPopoverProps,
} from 'react-aria-components'
import { cn } from '@/utils/cn'
import './popover.css'

/** Props for `RudiPopoverTrigger`. */
export interface RudiPopoverTriggerProps {
  /** Controls whether the popover is open. Pass it with `onOpenChange` to control it. */
  isOpen?: boolean
  /**
   * Whether the popover starts open when `isOpen` is not set.
   * @default false
   */
  defaultOpen?: boolean
  /** Called when the popover opens or closes, with the new state. */
  onOpenChange?: (isOpen: boolean) => void
  /** Exactly two children: the trigger (a `RudiButton` or `RudiIconButton`), then the `RudiPopover`. */
  children: React.ReactNode
}

/**
 * Connects a pressable trigger to a `RudiPopover`. It takes exactly two children: the trigger
 * element first (a `RudiButton` or `RudiIconButton`, which handle `onPress`), then the
 * `RudiPopover`. Open state is uncontrolled unless you pass `isOpen` and `onOpenChange`.
 *
 * @example
 * <RudiPopoverTrigger>
 *   <RudiButton variant="secondary">Filters</RudiButton>
 *   <RudiPopover title="Filters">
 *     <RudiInput label="Search" />
 *   </RudiPopover>
 * </RudiPopoverTrigger>
 */
export function RudiPopoverTrigger({ children, ...props }: RudiPopoverTriggerProps) {
  return <AriaDialogTrigger {...props}>{children}</AriaDialogTrigger>
}

interface RudiPopoverBaseProps {
  /**
   * Side of the trigger the popover opens on. It flips to the opposite side when there is no
   * room, and slides to stay inside the viewport.
   * @default 'bottom'
   */
  placement?: AriaPopoverProps['placement']
  /**
   * Distance in px between the trigger and the popover.
   * @default 8
   */
  offset?: number
  /**
   * Inner spacing of the panel. `none` is for content that draws its own edges, such as a list. It cuts off the focus ring of anything that touches the edge, so leave at least 4px around fields and buttons.
   * @default 'md'
   */
  padding?: 'none' | 'sm' | 'md' | 'lg'
  /**
   * Panel width: a number in px or any CSS length. Without it the panel fits its content, between
   * a minimum and a maximum width, and never wider than the viewport.
   */
  width?: number | string
  /** Panel content. Pass a function to receive `close`, which closes the popover. */
  children: React.ReactNode | ((options: { close: () => void }) => React.ReactNode)
  /** Class merged onto the popover panel. */
  className?: string
}

/** Props for `RudiPopover`. It needs a name: `title`, `aria-label`, or both. */
export type RudiPopoverProps = RudiPopoverBaseProps &
  (
    | {
        /** Heading shown at the top of the panel. It is the accessible name unless `aria-label` is also set. */
        title: string
        /** Accessible name of the panel. Overrides `title` for assistive technology. */
        'aria-label'?: string
      }
    | {
        /** Heading shown at the top of the panel. It is the accessible name unless `aria-label` is also set. */
        title?: undefined
        /** Accessible name of the panel. Overrides `title` for assistive technology. */
        'aria-label': string
      }
  )

/**
 * A floating panel for interactive content, opened by pressing its trigger. Place it inside
 * `RudiPopoverTrigger`, after the trigger. Focus moves into the panel when it opens and returns to
 * the trigger when it closes. Escape and a press outside close it. It flips near the viewport
 * edge, and tall content scrolls inside it. It opens on press only, never on hover. It needs a
 * name: pass `title` (shown as a heading) or `aria-label`.
 *
 * @example
 * <RudiPopoverTrigger>
 *   <RudiButton variant="secondary">Share</RudiButton>
 *   <RudiPopover title="Share this page" placement="bottom start">
 *     {({ close }) => (
 *       <>
 *         <RudiInput label="Email" />
 *         <RudiButton onPress={close}>Send</RudiButton>
 *       </>
 *     )}
 *   </RudiPopover>
 * </RudiPopoverTrigger>
 */
export function RudiPopover({
  placement = 'bottom',
  offset = 8,
  title,
  'aria-label': ariaLabel,
  padding = 'md',
  width,
  children,
  className,
}: RudiPopoverProps) {
  return (
    <AriaPopover
      placement={placement}
      offset={offset}
      className={cn(
        'rudi-popover',
        `rudi-popover--padding-${padding}`,
        width !== undefined && 'rudi-popover--fixed-width',
        className,
      )}
      style={
        width === undefined
          ? undefined
          : ({ '--popover-panel-width': typeof width === 'number' ? `${width}px` : width } as React.CSSProperties)
      }
    >
      <AriaDialog aria-label={ariaLabel} className="rudi-popover__dialog">
        {({ close }) => (
          <>
            {title && (
              <Heading slot="title" className="rudi-popover__title">
                {title}
              </Heading>
            )}
            {typeof children === 'function' ? children({ close }) : children}
          </>
        )}
      </AriaDialog>
    </AriaPopover>
  )
}
