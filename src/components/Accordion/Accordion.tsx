import React, { createContext, useContext, useEffect, useRef } from 'react'
import { mergeProps, useButton, useDisclosure, type PressEvent } from 'react-aria'
import { useDisclosureGroupState, useDisclosureState, type DisclosureGroupState } from 'react-stately'
import { useLayoutEffect } from '@react-aria/utils'
import { cn } from '@/utils/cn'
import { RudiIcon } from '../Icon/Icon'
import './accordion.css'

/** Props for `RudiAccordion`. */
export interface RudiAccordionProps {
  /** The `RudiAccordionItem` elements. */
  children: React.ReactNode
  /**
   * Heading level of every item's title. Set it one below the heading that introduces the accordion, so the page's outline stays in order.
   * @default 3
   */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6
  /**
   * `multiple` lets people open any number of items. `single` closes the open item when another opens, and keeps the pressed header in view. The open item can always be closed.
   * @default 'multiple'
   */
  expansionMode?: 'multiple' | 'single'
  /** Controlled list of open item `id`s. Pair with `onExpandedChange`. With `expansionMode="single"`, only the first one counts. */
  expandedKeys?: string[]
  /** `id`s of the items open at first render, uncontrolled. With `expansionMode="single"`, only the first one counts. */
  defaultExpandedKeys?: string[]
  /** Called with the `id`s of every open item when one opens or closes, including when a link on the same page, find in page, or a `RudiForm` error opens it. */
  onExpandedChange?: (keys: string[]) => void
  /** Extra class names, merged with the component's own classes. */
  className?: string
}

/** Props for `RudiAccordionItem`. */
export interface RudiAccordionItemProps {
  /** Key used in `expandedKeys`. It isn't a DOM `id`. To link to a section, put an `id` on an element inside the panel. A link on the same page opens the item only in browsers that support `hidden="until-found"`. A link from another page, or opening the address directly, may leave it closed. */
  id: string
  /** Header text, and the accessible name of the header button. */
  title: string
  /** Panel content. It stays mounted while the item is closed, so fields keep their values and are submitted. */
  children: React.ReactNode
  /**
   * Stops people from opening or closing the item, and takes its header out of the tab order. An open item stays open, unless another one opens with `expansionMode="single"`. Say on the page why it's unavailable.
   * @default false
   */
  isDisabled?: boolean
  /** Extra class names for the item's outer element, merged with the component's own classes. */
  className?: string
}

const AccordionContext = createContext<{
  group: DisclosureGroupState
  headingLevel: NonNullable<RudiAccordionProps['headingLevel']>
} | null>(null)

/** The element that scrolls `element` vertically. */
function scrollerOf(element: Element): Element {
  const root = document.scrollingElement ?? document.documentElement
  for (let node = element.parentElement; node && node !== root; node = node.parentElement) {
    // The browser applies the body's overflow to the window, unless <html> sets its own.
    if (node === document.body && getComputedStyle(document.documentElement).overflowY === 'visible') break
    if (node.scrollHeight > node.clientHeight && /auto|scroll/.test(getComputedStyle(node).overflowY)) return node
  }
  return root
}

/**
 * One section of a `RudiAccordion`: a heading with a button that shows and hides its panel. The same component as `RudiAccordion.Item`; use this name in a Server Component.
 *
 * @example
 * <RudiAccordionItem id="shipping" title="Shipping">Ships in two days.</RudiAccordionItem>
 */
export function RudiAccordionItem({ id, title, isDisabled = false, className, children }: RudiAccordionItemProps) {
  const accordion = useContext(AccordionContext)
  if (!accordion) throw new Error('RudiAccordionItem must be rendered inside <RudiAccordion>.')
  const { group, headingLevel } = accordion
  const Heading = `h${headingLevel}` as 'h3'
  const isExpanded = group.expandedKeys.has(id)

  const headingRef = useRef<HTMLHeadingElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  // When the app closes a panel that holds focus, focus would fall to <body>. This runs before
  // useDisclosure hides the panel. A disabled button can't take focus, so its heading does.
  useLayoutEffect(() => {
    if (isExpanded || !panelRef.current?.contains(document.activeElement)) return
    ;(isDisabled ? headingRef : triggerRef).current?.focus()
  }, [isExpanded, isDisabled])

  const state = useDisclosureState({
    isExpanded,
    // useDisclosure disables only the button. A link or find in page would still open the panel.
    onExpandedChange: () => {
      if (!isDisabled) group.toggleKey(id)
    },
  })
  const { buttonProps, panelProps } = useDisclosure({ isDisabled }, state, panelRef)

  // In single mode, the item that closes can be above this one, which would pull the pressed header
  // up the page, often out of view. Remember where it was, and scroll by the distance it moved.
  const pressed = useRef<{ top: number; scroller: Element } | null>(null)
  const remember = ({ target }: PressEvent) => {
    pressed.current = { top: target.getBoundingClientRect().top, scroller: scrollerOf(target) }
  }
  const { buttonProps: triggerProps, isPressed } = useButton(
    mergeProps(
      {
        // useDisclosure toggles on press start for a key, and on press for everything else.
        onPressStart: (event: PressEvent) => event.pointerType === 'keyboard' && remember(event),
        onPress: (event: PressEvent) => event.pointerType !== 'keyboard' && remember(event),
        // The app may ignore the press. Don't scroll for it later.
        onBlur: () => {
          pressed.current = null
        },
      },
      buttonProps,
    ),
    triggerRef,
  )
  // The app may open the item later. If the person scrolls first, keep the header where they put it. Once
  // it's below what they can see, they're reading something else, so leave the page alone.
  useEffect(() => {
    const onScroll = ({ target }: Event) => {
      const from = pressed.current
      const trigger = triggerRef.current
      if (!from || !trigger || !(target as Node).contains(trigger)) return
      const { top } = trigger.getBoundingClientRect()
      const isWindow = from.scroller === document.scrollingElement
      const bottom = isWindow ? window.innerHeight : from.scroller.getBoundingClientRect().bottom
      pressed.current = top < Math.min(bottom, window.innerHeight) ? { ...from, top } : null
    }
    window.addEventListener('scroll', onScroll, { capture: true, passive: true })
    return () => window.removeEventListener('scroll', onScroll, { capture: true })
  }, [])

  useLayoutEffect(() => {
    const from = pressed.current
    const trigger = triggerRef.current
    pressed.current = null
    if (!isExpanded || !from || !trigger) return
    const moved = () => trigger.getBoundingClientRect().top - from.top
    if (!moved()) return
    // 'instant' overrides a page's `scroll-behavior: smooth`.
    from.scroller.scrollBy({ top: moved(), behavior: 'instant' })
    // With too little content left to scroll, the header can't go back. Keep it in view.
    if (Math.abs(moved()) >= 1) trigger.scrollIntoView({ block: 'nearest', behavior: 'instant' })
  }, [isExpanded])

  return (
    <div className={cn('rudi-accordion__item', className)}>
      <Heading ref={headingRef} tabIndex={isDisabled ? -1 : undefined} className="rudi-accordion__heading">
        <button
          {...triggerProps}
          ref={triggerRef}
          className="rudi-accordion__trigger"
          data-pressed={isPressed || undefined}
        >
          <span className="rudi-accordion__title">{title}</span>
          <RudiIcon icon="lucide:chevron-down" size="md" className="rudi-accordion__icon" />
        </button>
      </Heading>
      <div {...panelProps} ref={panelRef} className="rudi-accordion__panel">
        <div className="rudi-accordion__content">{children}</div>
      </div>
    </div>
  )
}

function AccordionRoot({
  headingLevel = 3,
  expansionMode = 'multiple',
  expandedKeys,
  defaultExpandedKeys,
  onExpandedChange,
  className,
  children,
}: RudiAccordionProps) {
  const isSingle = expansionMode === 'single'
  // Left to React Aria, extra keys would open first and then close in an effect, which calls onExpandedChange.
  const limit = (keys?: string[]) => (isSingle ? keys?.slice(0, 1) : keys)
  const group = useDisclosureGroupState({
    allowsMultipleExpanded: !isSingle,
    expandedKeys: limit(expandedKeys),
    defaultExpandedKeys: limit(defaultExpandedKeys),
    onExpandedChange: (keys) => onExpandedChange?.([...keys] as string[]),
  })

  return (
    <AccordionContext.Provider value={{ group, headingLevel }}>
      <div className={cn('rudi-accordion', className)}>{children}</div>
    </AccordionContext.Provider>
  )
}

/**
 * A list of sections that people open and close, each under a real heading. Use it when a page has several sections of the same kind and most people read only a few. Keep required text, errors, and terms out of a closed panel. Content stays in the page while it's closed, and a `RudiForm` error for a field in it opens the section. Find in page, and a link on the same page to an `id` inside the section, open it only in browsers that support `hidden="until-found"`. A link from another page, or opening the address directly, may leave it closed. For one piece of optional help, use native `<details>`.
 *
 * @example
 * <RudiAccordion headingLevel={3} defaultExpandedKeys={['shipping']}>
 *   <RudiAccordion.Item id="shipping" title="Shipping">Ships in two days.</RudiAccordion.Item>
 *   <RudiAccordion.Item id="returns" title="Returns">Send it back within 30 days.</RudiAccordion.Item>
 * </RudiAccordion>
 */
export const RudiAccordion = Object.assign(AccordionRoot, {
  /** One section: a heading with a button, and the panel it opens. */
  Item: RudiAccordionItem,
})
