import React from 'react'
import { cn } from '@/utils/cn'
import './skip-link.css'

/** Props for `RudiSkipLink`. Also accepts any native anchor attribute, which is spread onto the `a` element. */
export interface RudiSkipLinkProps
  extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'children'> {
  /**
   * Fragment link to the main content, such as `#main`. The element with that id should have `tabIndex={-1}` so it can take focus.
   * @default '#main'
   */
  href?: string
  /**
   * Link text.
   * @default 'Skip to content'
   */
  children?: React.ReactNode
  /** Extra class names, merged with the component's own classes. */
  className?: string
}

/**
 * Link that lets keyboard and screen reader users jump past repeated navigation (WCAG 2.4.1). It is hidden until it receives focus, then appears at the top left of the viewport. Render it as the first focusable element on the page. Activating it moves focus to the target element. `RudiAppShell` renders one for you.
 *
 * @example
 * <RudiSkipLink href="#main" />
 * <nav>...</nav>
 * <main id="main" tabIndex={-1}>...</main>
 */
export const RudiSkipLink = React.forwardRef<HTMLAnchorElement, RudiSkipLinkProps>(
  function RudiSkipLink(
    { href = '#main', children = 'Skip to content', className, onClick, ...rest },
    ref,
  ) {
    const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
      onClick?.(event)
      if (event.defaultPrevented || !href.startsWith('#')) return
      // Move focus explicitly: a hash change alone leaves the keyboard position in the
      // link in some browsers and routers.
      const target = document.getElementById(decodeURIComponent(href.slice(1)))
      if (!target) return
      event.preventDefault()
      target.focus()
      target.scrollIntoView?.()
    }

    return (
      <a
        {...rest}
        ref={ref}
        href={href}
        className={cn('rudi-skip-link', className)}
        onClick={handleClick}
      >
        {children}
      </a>
    )
  },
)
