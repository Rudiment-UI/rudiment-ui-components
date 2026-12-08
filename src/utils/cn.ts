import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Joins class names with `clsx` and resolves conflicting Tailwind utilities with `tailwind-merge`.
 * Falsy values are dropped. Components use it so a consumer's `className` is merged, not replaced.
 * Custom `text-*` font sizes look like colors to `tailwind-merge`, so it can drop one; see the Tailwind CSS guide.
 * In a Next.js Server Component, import it from `rudiment-ui/cn`; the main entry is client-only.
 *
 * @example
 * cn('rudi-button', isBusy && 'rudi-button--busy', className)
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
