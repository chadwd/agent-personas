import { ZodError, ZodIssueCode } from 'zod'
import * as path from 'path'

// Field-level hints for PM/designer audience (D-12)
const FIELD_HINTS: Record<string, string> = {
  schema_version: 'add a version number (use 1 for new personas)',
  role: 'add the job role name (e.g. "General Manager")',
  goals: 'add a list of at least one professional goal',
  daily_workflow: 'add a list of daily tasks this persona performs',
  pain_points: 'add a list of at least one frustration or challenge',
  vocabulary: 'add a list of terms this persona uses (can be empty)',
  tech_comfort: 'set to one of: low, medium, or high',
  pet_peeves: 'add a list of things this persona dislikes (can be empty)',
  review_lens: 'add a list of at least one question this persona asks when reviewing a UI',
}

export class PersonaValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'PersonaValidationError'
    // Restore prototype chain for instanceof checks
    Object.setPrototypeOf(this, PersonaValidationError.prototype)
  }
}

export function formatZodError(error: ZodError, filePath: string): string {
  const filename = path.basename(filePath)
  const messages = error.issues.map(issue => {
    const field = issue.path.join('.') || '(root)'

    if (issue.code === ZodIssueCode.unrecognized_keys) {
      const unknownKeys = (issue as unknown as { keys: string[] }).keys.join(', ')
      return `Unknown field '${unknownKeys}' in ${filename} — check for typos (valid fields: ${Object.keys(FIELD_HINTS).join(', ')})`
    }

    if (issue.code === ZodIssueCode.invalid_enum_value) {
      return `Invalid value for '${field}' in ${filename} — expected: low, medium, or high, got: "${issue.received}"`
    }

    if (issue.code === ZodIssueCode.too_small && issue.minimum === 1) {
      const hint = FIELD_HINTS[field] ?? 'add at least one item'
      return `Field '${field}' in ${filename} must not be empty — ${hint}`
    }

    if (
      issue.code === ZodIssueCode.invalid_type &&
      issue.received === 'undefined'
    ) {
      const hint = FIELD_HINTS[field] ?? 'this field is required'
      return `Missing required field '${field}' in ${filename} — ${hint}`
    }

    // Fallback: generic but still PM-readable, no Zod internals
    const hint = FIELD_HINTS[field] ?? issue.message
    return `Invalid field '${field}' in ${filename} — ${hint}`
  })

  return messages.join('\n')
}
