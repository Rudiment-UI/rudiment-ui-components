import React, { useId } from 'react'
import { mergeProps, useLink, VisuallyHidden } from 'react-aria'
import { useObjectRef } from '@react-aria/utils'
import { cn } from '@/utils/cn'
import { RudiIcon } from '@/components/Icon/Icon'
import './link.css'

/** Props for `RudiLink`. Also accepts any native anchor attribute, which is spread onto the `a` element. */
export interface RudiLinkProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Destination URL. */
  href: string
  /**
   * `default` inherits weight and uses the brand color; `subtle` is muted until hover; `standalone` is a self-contained link (for example "Learn more") in a heavier weight, laid out inline-flex so an icon child sits beside the text.
   * @default 'default'
   */
  variant?: 'default' | 'subtle' | 'standalone'
  /**
   * When the underline is drawn.
   * @default 'hover'
   */
  underline?: 'always' | 'hover' | 'none'
  /**
   * Opens in a new tab with safe `rel`, appends an external-link icon, and tells screen reader users about the new tab with `externalLabel`.
   * @default false
   */
  external?: boolean
  /**
   * Added to an `external` link's name, visually hidden and in parentheses. Override it to translate. With an `aria-label`, which replaces the whole name, it becomes the link's description instead.
   * @default 'opens in a new tab'
   */
  externalLabel?: string
  /** Link text or content. */
  children: React.ReactNode
  /** Extra class names, merged with the component's own classes rather than replacing them. */
  className?: string
}

/**
 * Styled anchor for navigation. Use `RudiButton` for actions that do not navigate.
 * Same-tab clicks route client-side when a `RudiRouterProvider` is mounted, and behave as a plain link otherwise. With `external`, the link opens in a new tab with `rel="noreferrer noopener"` and shows an arrow icon, and its name ends with "(opens in a new tab)". Forwards its ref to the `a`.
 * @example
 * ```tsx
 * <RudiLink href="https://example.com/docs" external>
 *   Read the docs
 * </RudiLink>
 * ```
 */
export const RudiLink = React.forwardRef<HTMLAnchorElement, RudiLinkProps>(
  function RudiLink(
    {
      href,
      variant = 'default',
      underline = 'hover',
      external = false,
      externalLabel = 'opens in a new tab',
      children,
      className,
      ...rest
    },
    forwardedRef,
  ) {
    const ref = useObjectRef(forwardedRef)
    const newTabId = useId()
    // The hidden text isn't part of a name that comes from `aria-label`, so describe the link with it.
    const isNamed = Boolean(rest['aria-label'] || rest['aria-labelledby'])
    const describedBy = [rest['aria-describedby'], external && isNamed ? newTabId : undefined].filter(Boolean).join(' ')
    const externalProps = external
      ? { target: '_blank', rel: 'noreferrer noopener' }
      : {}
    // useLink routes same-tab clicks through RudiRouterProvider when one is
    // mounted (client-side navigation), and is a plain link otherwise.
    const { linkProps } = useLink({ href, ...externalProps }, ref)

    return (
      <a
        {...mergeProps(rest, linkProps)}
        {...externalProps}
        aria-describedby={describedBy || undefined}
        ref={ref}
        href={href}
        className={cn(
          'rudi-link',
          `rudi-link--${variant}`,
          `rudi-link--underline-${underline}`,
          className,
        )}
      >
        {children}
        {external && (
          <>
            <RudiIcon
              icon="lucide:arrow-up-right"
              size="sm"
              className="rudi-link__external-icon"
            />
            {/* A block, so the name has a space before it. A space in the text would show, or collapse. */}
            <VisuallyHidden elementType="span" id={isNamed ? newTabId : undefined} style={{ display: 'block' }}>
              ({externalLabel})
            </VisuallyHidden>
          </>
        )}
      </a>
    )
  },
)
