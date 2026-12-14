import type { CSSProperties } from 'react'

/**
 * Attributes that carry the trigger's theme to an overlay rendered in a portal. Themes cascade from
 * the nearest `data-theme`, and a portal leaves that element behind, so the overlay repeats the
 * attribute and the theme's typeface. A theme on `<html>` or `<body>` already reaches the portal.
 */
export function overlayTheme(trigger: Element | null): { theme?: string; style?: CSSProperties } {
  const themed = trigger?.closest('[data-theme]')
  if (!trigger || !themed || themed.contains(trigger.ownerDocument.body)) return {}
  return {
    theme: themed.getAttribute('data-theme') ?? undefined,
    // The field's own element, because browsers give a <button> its own font.
    style: { fontFamily: getComputedStyle(trigger.parentElement ?? trigger).fontFamily },
  }
}
