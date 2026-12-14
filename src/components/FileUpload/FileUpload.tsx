import { useId } from 'react'
import type { ReactNode } from 'react'
import { DropZone, FileTrigger, Text } from 'react-aria-components'
import type { DropEvent } from 'react-aria'
import { VisuallyHidden } from 'react-aria'
import { cn } from '@/utils/cn'
import { RudiButton } from '@/components/Button/Button'
import { RudiIcon } from '@/components/Icon/Icon'
import { validateFiles, type RudiFileRejection } from './validateFiles'
import './file-upload.css'

export type { RudiFileRejection, RudiFileRejectionReason } from './validateFiles'

/** Props for `RudiFileUpload`. */
export interface RudiFileUploadProps {
  /**
   * `id` for the Browse button. Set it to link to the field, for example from a `RudiForm` error with a matching `fieldId`. Generated when unset.
   */
  id?: string
  /** Visible label and the field's accessible name. Required. */
  label: string
  /**
   * Hides the label visually. It stays the field's accessible name for screen readers.
   * @default false
   */
  labelHidden?: boolean
  /** Help text under the drop zone, such as the accepted types and the size limit. Hidden while `errorMessage` is shown. */
  description?: string
  /** Error text shown under the drop zone. Setting it marks the field invalid. Set it from `onReject` or from your own validation. */
  errorMessage?: string
  /** Marks the field required for assistive tech and adds an asterisk to the label. */
  isRequired?: boolean
  /** Disables the drop zone and the Browse button. */
  isDisabled?: boolean
  /**
   * Types to accept: MIME types (`application/pdf`), wildcards (`image/*`) and extensions (`.pdf`). Checked for dropped and for browsed files. Any type is accepted when unset.
   */
  acceptedFileTypes?: readonly string[]
  /**
   * Allows more than one file at a time. When off, a drop or pick of several files keeps the first valid file and rejects the rest as `'count'`.
   * @default false
   */
  allowsMultiple?: boolean
  /** Largest file size in bytes, per file. Bigger files are rejected as `'size'`. */
  maxSize?: number
  /** Called with the files that passed the checks, from a drop, a paste or the file picker. It is not called when none passed. The component keeps no file list: upload or store the files yourself. */
  onSelect?: (files: File[]) => void
  /** Called with the files that failed a check, each with its reason. Use it to set `errorMessage`. Called after `onSelect` when a drop has both valid and invalid files. */
  onReject?: (rejections: RudiFileRejection[]) => void
  /**
   * Text before the Browse button.
   * @default 'Drag files here or'
   */
  dropLabel?: string
  /**
   * Text shown in place of `dropLabel` while files are dragged over the zone.
   * @default 'Drop to add files'
   */
  dropActiveLabel?: string
  /**
   * Text of the Browse button.
   * @default 'Browse files'
   */
  browseLabel?: string
  /** Replaces the icon and prompt text inside the zone. The Browse button stays, so the zone remains usable without dragging. */
  children?: ReactNode
  /** Extra class names for the wrapper element, merged with the component's own classes. */
  className?: string
}

async function readDrop(e: DropEvent): Promise<File[]> {
  // Directories and text are ignored; only files count.
  const files = e.items.filter((item) => item.kind === 'file')
  return Promise.all(files.map((item) => item.getFile()))
}

/**
 * A drop zone with a Browse button for choosing files. It only picks files: it checks type and size for dropped,
 * pasted and browsed files alike, then hands the result to `onSelect` and `onReject`. Upload or store the files in your own
 * code. It shows no file list; build one from `RudiTag` or `RudiButton` (see the examples). `label` is required.
 *
 * @example
 * <RudiFileUpload
 *   label="Attachments"
 *   acceptedFileTypes={['image/*', '.pdf']}
 *   allowsMultiple
 *   maxSize={5_000_000}
 *   onSelect={(files) => setFiles((prev) => [...prev, ...files])}
 * />
 */
export function RudiFileUpload({
  id,
  label,
  labelHidden = false,
  description,
  errorMessage,
  isRequired,
  isDisabled,
  acceptedFileTypes,
  allowsMultiple = false,
  maxSize,
  onSelect,
  onReject,
  dropLabel = 'Drag files here or',
  dropActiveLabel = 'Drop to add files',
  browseLabel = 'Browse files',
  children,
  className,
}: RudiFileUploadProps) {
  const generated = useId()
  const buttonId = id ?? `rudi-file-upload-${generated}`
  const labelId = `${buttonId}-label`
  const descriptionId = `${buttonId}-description`
  const errorId = `${buttonId}-error`
  const isInvalid = !!errorMessage
  const describedBy = isInvalid ? errorId : description ? descriptionId : undefined

  const handle = (files: File[]) => {
    if (files.length === 0) return
    const { accepted, rejected } = validateFiles(files, { acceptedFileTypes, allowsMultiple, maxSize })
    if (accepted.length > 0) onSelect?.(accepted)
    if (rejected.length > 0) onReject?.(rejected)
  }

  return (
    <div className={cn('rudi-file-upload', className)} data-invalid={isInvalid || undefined}>
      {labelHidden ? (
        <VisuallyHidden>
          <span id={labelId}>{label}</span>
        </VisuallyHidden>
      ) : (
        <span id={labelId} className="rudi-file-upload__label">
          {label}
          {isRequired && (
            <span className="rudi-file-upload__required" aria-hidden="true">
              {' '}
              *
            </span>
          )}
        </span>
      )}
      <DropZone
        aria-labelledby={labelId}
        isDisabled={isDisabled}
        className="rudi-file-upload__zone"
        onDrop={async (e) => handle(await readDrop(e))}
      >
        {({ isDropTarget }) => (
          <>
            {children ?? (
              <>
                <RudiIcon icon="lucide:upload" className="rudi-file-upload__icon" />
                <Text slot="label" className="rudi-file-upload__prompt">
                  {isDropTarget ? dropActiveLabel : dropLabel}
                </Text>
              </>
            )}
            <FileTrigger
              acceptedFileTypes={acceptedFileTypes}
              allowsMultiple={allowsMultiple}
              onSelect={(list) => handle(list ? Array.from(list) : [])}
            >
              <RudiButton
                id={buttonId}
                variant="secondary"
                isDisabled={isDisabled}
                aria-describedby={describedBy}
              >
                {browseLabel}
              </RudiButton>
            </FileTrigger>
          </>
        )}
      </DropZone>
      {description && !isInvalid && (
        <p id={descriptionId} className="rudi-file-upload__description">
          {description}
        </p>
      )}
      {isInvalid && (
        <p id={errorId} className="rudi-file-upload__error">
          {errorMessage}
        </p>
      )}
    </div>
  )
}
