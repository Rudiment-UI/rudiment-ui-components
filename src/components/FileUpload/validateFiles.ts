/** Why a file was not accepted by `RudiFileUpload`. */
export type RudiFileRejectionReason = 'type' | 'size' | 'count'

/** A file that `RudiFileUpload` did not accept, with the reason. */
export interface RudiFileRejection {
  /** The rejected file. */
  file: File
  /** `'type'`: not in `acceptedFileTypes`. `'size'`: larger than `maxSize`. `'count'`: more than one file was given while `allowsMultiple` is off. */
  reason: RudiFileRejectionReason
}

/** The rules `validateFiles` checks. */
export interface FileRules {
  acceptedFileTypes?: readonly string[]
  allowsMultiple?: boolean
  maxSize?: number
}

/** Whether `file` matches one entry of an `accept` list: an extension (`.pdf`), a wildcard (`image/*`) or a MIME type. */
function matchesType(file: File, rule: string): boolean {
  const accepted = rule.trim().toLowerCase()
  if (!accepted) return false
  const name = file.name.toLowerCase()
  const type = file.type.toLowerCase()
  if (accepted.startsWith('.')) return name.endsWith(accepted)
  if (accepted.endsWith('/*')) return type.startsWith(accepted.slice(0, -1))
  return type === accepted
}

/**
 * Splits files into those that pass and those that do not. Browsers apply `accept` only as a hint to the file
 * picker and ignore it for drops, so the same check runs on both. Type and size are checked first. When only one
 * file is allowed, the first file that passes is kept and the others are rejected as `'count'`.
 */
export function validateFiles(
  files: readonly File[],
  { acceptedFileTypes, allowsMultiple = false, maxSize }: FileRules,
): { accepted: File[]; rejected: RudiFileRejection[] } {
  const accepted: File[] = []
  const rejected: RudiFileRejection[] = []
  const types = acceptedFileTypes?.length ? acceptedFileTypes : null
  for (const file of files) {
    if (types && !types.some((rule) => matchesType(file, rule))) {
      rejected.push({ file, reason: 'type' })
    } else if (maxSize !== undefined && file.size > maxSize) {
      rejected.push({ file, reason: 'size' })
    } else if (!allowsMultiple && accepted.length >= 1) {
      rejected.push({ file, reason: 'count' })
    } else {
      accepted.push(file)
    }
  }
  return { accepted, rejected }
}
