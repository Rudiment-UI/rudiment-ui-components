import { Children, isValidElement, type ComponentType, type ReactNode } from 'react'

/** The fields React itself uses to load a `lazy` component. They aren't public API. */
interface LazyType {
  _init?: (payload: unknown) => unknown
  _payload?: unknown
}

/**
 * Separates the footer from the rest of a dialog's or drawer's children, so that it can render
 * outside the scrolling body. From a Server Component, the type of a child is a lazy reference to
 * the component instead of the component, so it is resolved the way React does when it renders: a
 * component that hasn't loaded yet suspends. If React ever drops these fields, the footer renders in
 * the body. Call it only where the children would render too.
 *
 * The footer doesn't move itself through context and a portal, because that would also move one that
 * is nested in a `form`, and its submit button would stop working.
 */
export function splitFooter(children: ReactNode, Footer: ComponentType<never>) {
  const body: ReactNode[] = []
  const footer: ReactNode[] = []
  for (const child of Children.toArray(children)) {
    let type: unknown = isValidElement(child) && child.type
    const lazy = type as LazyType
    if (lazy._init) type = lazy._init(lazy._payload)
    ;(type === Footer ? footer : body).push(child)
  }
  return { body, footer }
}
