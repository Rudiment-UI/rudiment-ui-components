import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { VisuallyHidden } from 'react-aria'
import { cn } from '@/utils/cn'
import './character-count.css'

/** Builds the spoken text for a character count, for example `"12 of 100 characters"`. Pass your own to translate it. */
export type RudiCharacterCountLabel = (
  count: number,
  maxLength: number | undefined,
) => string

/** Default spoken text: `"12 of 100 characters"`, or `"12 characters"` without a limit. */
export const defaultCharacterCountLabel: RudiCharacterCountLabel = (
  count,
  maxLength,
) =>
  maxLength !== undefined
    ? `${count} of ${maxLength} characters`
    : `${count} ${count === 1 ? 'character' : 'characters'}`

/** How long the count must hold still before a screen reader is told about it. */
const ANNOUNCE_DELAY = 1000

/** The count is announced once fewer than this share of `maxLength` is left (at least one character). */
export function isNearLimit(count: number, maxLength: number | undefined) {
  if (maxLength === undefined) return false
  return maxLength - count <= Math.max(1, Math.ceil(maxLength * 0.1))
}

interface UseCharacterCountOptions {
  ref: React.RefObject<HTMLInputElement | HTMLTextAreaElement | null>
  enabled: boolean
  value: string | undefined
  defaultValue: string | undefined
  onChange: ((value: string) => void) | undefined
}

/**
 * Tracks the length of a text field, controlled or not. An uncontrolled field is also re-read after a
 * form reset. Lengths are UTF-16 code units, the same unit the native `maxlength` attribute counts.
 */
export function useCharacterCount({
  ref,
  enabled,
  value,
  defaultValue,
  onChange,
}: UseCharacterCountOptions) {
  const isControlled = value !== undefined
  const [uncontrolled, setUncontrolled] = useState(defaultValue?.length ?? 0)

  // Pick up whatever the browser put in the field (restored or autofilled text).
  useLayoutEffect(() => {
    if (enabled && !isControlled && ref.current) {
      setUncontrolled(ref.current.value.length)
    }
  }, [enabled, isControlled, ref])

  useEffect(() => {
    const form = ref.current?.form
    if (!enabled || isControlled || !form) return
    let timer: ReturnType<typeof setTimeout>
    // `reset` fires before the form clears its fields, so read the value afterwards.
    const onReset = () => {
      timer = setTimeout(() => setUncontrolled(ref.current?.value.length ?? 0), 0)
    }
    form.addEventListener('reset', onReset)
    return () => {
      clearTimeout(timer)
      form.removeEventListener('reset', onReset)
    }
  }, [enabled, isControlled, ref])

  const handleChange = (next: string) => {
    setUncontrolled(next.length)
    onChange?.(next)
  }

  return {
    count: isControlled ? value.length : uncontrolled,
    onChange: enabled ? handleChange : onChange,
  }
}

interface CharacterCountProps {
  /** Current length of the field. */
  count: number
  /** The field's `maxLength`, if any. */
  maxLength: number | undefined
  /** Spoken text builder. */
  countLabel: RudiCharacterCountLabel
  /** `id` for the description node the field points at with `aria-describedby`. */
  id: string
  className?: string
}

/**
 * The visible "12/100" counter. A visually hidden twin carries the spoken text and is the field's description,
 * which screen readers read on focus, not on every keystroke. A polite live region adds a message only
 * close to the limit, and only after typing pauses.
 */
export function CharacterCount({
  count,
  maxLength,
  countLabel,
  id,
  className,
}: CharacterCountProps) {
  const label = countLabel(count, maxLength)
  const near = isNearLimit(count, maxLength)
  const [announcement, setAnnouncement] = useState('')
  const previous = useRef(count)

  useEffect(() => {
    const changed = previous.current !== count
    previous.current = count
    // Nothing to say away from the limit, or before the text has been edited.
    if (!near || !changed) {
      if (!near) setAnnouncement('')
      return
    }
    const timer = setTimeout(() => setAnnouncement(label), ANNOUNCE_DELAY)
    return () => clearTimeout(timer)
  }, [count, near, label])

  return (
    <span
      className={cn(
        'rudi-character-count',
        maxLength !== undefined &&
          count >= maxLength &&
          'rudi-character-count--at-limit',
        className,
      )}
    >
      <span aria-hidden="true">
        {maxLength !== undefined ? `${count}/${maxLength}` : count}
      </span>
      <VisuallyHidden>
        <span id={id}>{label}</span>
      </VisuallyHidden>
      <VisuallyHidden>
        <span role="status" aria-live="polite">
          {announcement}
        </span>
      </VisuallyHidden>
    </span>
  )
}
