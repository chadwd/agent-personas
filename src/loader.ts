import * as fs from 'fs'
import * as yaml from 'js-yaml'
import * as path from 'path'
import { PersonaSchema } from './schema.js'
import type { PersonaProfile } from './schema.js'
import { PersonaValidationError, formatZodError } from './errors.js'

/**
 * Load and validate a single persona YAML file.
 * Returns a typed PersonaProfile or throws PersonaValidationError with a
 * PM-readable message (field names, file name, actionable hint — no Zod internals).
 */
export async function loadPersona(filePath: string): Promise<PersonaProfile> {
  // Resolve to absolute path for clear error messages
  const absolutePath = path.resolve(filePath)

  // File existence check
  if (!fs.existsSync(absolutePath)) {
    throw new PersonaValidationError(
      `Persona file not found: ${path.basename(absolutePath)} (looked at ${absolutePath})`
    )
  }

  // Parse YAML
  let raw: unknown
  try {
    raw = yaml.load(fs.readFileSync(absolutePath, 'utf8'))
  } catch (err) {
    const yamlErr = err as Error
    throw new PersonaValidationError(
      `Failed to parse YAML in ${path.basename(absolutePath)}: ${yamlErr.message}`
    )
  }

  // Validate against schema
  const result = PersonaSchema.safeParse(raw)
  if (!result.success) {
    const message = formatZodError(result.error, absolutePath)
    throw new PersonaValidationError(message)
  }

  return result.data
}

/**
 * Load all persona YAML files from a directory.
 * Returns an array of PersonaProfile. Throws if any file fails validation.
 */
export async function loadPersonasFromDir(dirPath: string): Promise<PersonaProfile[]> {
  const absoluteDir = path.resolve(dirPath)

  if (!fs.existsSync(absoluteDir)) {
    throw new PersonaValidationError(
      `Persona directory not found: ${absoluteDir}`
    )
  }

  const files = fs.readdirSync(absoluteDir)
    .filter(f => f.endsWith('.yaml') || f.endsWith('.yml'))
    .map(f => path.join(absoluteDir, f))

  return Promise.all(files.map(f => loadPersona(f)))
}
