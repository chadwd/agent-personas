/**
 * Tests for persona loader — validates all 4 Phase 1 success criteria.
 * These stubs define the contract; Plan 01-02 makes them green.
 */
import { loadPersona } from '../loader.js'
import { PersonaValidationError } from '../errors.js'
import type { PersonaProfile } from '../schema.js'
import * as fs from 'fs'
import * as path from 'path'
import * as os from 'os'

// Helper: write a temp YAML file and return its path
function writeTempYaml(content: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'persona-test-'))
  const file = path.join(dir, 'test-persona.yaml')
  fs.writeFileSync(file, content)
  return file
}

// Cleanup temp files after each test
const tempFiles: string[] = []
afterEach(() => {
  tempFiles.forEach(f => {
    try { fs.rmSync(path.dirname(f), { recursive: true }) } catch {}
  })
  tempFiles.length = 0
})

// Success criterion 1: Valid persona loads without error
describe('loadPersona — happy path', () => {
  it('loads a valid persona YAML and returns without throwing', async () => {
    const filePath = path.resolve('personas/general-manager.yaml')
    const result = await loadPersona(filePath)
    expect(result.role).toBe('General Manager')
    expect(result.tech_comfort).toBe('medium')
    expect(Array.isArray(result.daily_workflow)).toBe(true)
    expect(result.schema_version).toBe(1)
  })
})

// Success criterion 2: Missing required field → friendly error (not stack trace)
describe('loadPersona — missing required field', () => {
  it('throws PersonaValidationError with field-level message when role is missing', async () => {
    const yaml = `
schema_version: 1
goals:
  - Hit monthly targets
daily_workflow:
  - Review queue
pain_points:
  - Too many clicks
vocabulary:
  - aged units
tech_comfort: medium
pet_peeves:
  - Slow dashboards
review_lens:
  - Does this save time?
`.trim()
    const filePath = writeTempYaml(yaml)
    tempFiles.push(filePath)

    await expect(loadPersona(filePath)).rejects.toThrow(PersonaValidationError)
    await expect(loadPersona(filePath)).rejects.toThrow(/Missing required field 'role'/)
    await expect(loadPersona(filePath)).rejects.toThrow(/test-persona\.yaml/)
    // Must NOT contain raw Zod internals
    await expect(loadPersona(filePath)).rejects.not.toThrow(/ZodError/)
    await expect(loadPersona(filePath)).rejects.not.toThrow(/\.issues/)
  })
})

// Success criterion 3: Invalid field type → clear error with expected values
describe('loadPersona — invalid field type', () => {
  it('throws PersonaValidationError with actionable message when tech_comfort is invalid', async () => {
    const yaml = `
schema_version: 1
role: Test Persona
goals:
  - Hit targets
daily_workflow:
  - Review queue
pain_points:
  - Too many clicks
vocabulary:
  - aged units
tech_comfort: expert
pet_peeves:
  - Slow dashboards
review_lens:
  - Does this save time?
`.trim()
    const filePath = writeTempYaml(yaml)
    tempFiles.push(filePath)

    await expect(loadPersona(filePath)).rejects.toThrow(PersonaValidationError)
    await expect(loadPersona(filePath)).rejects.toThrow(/tech_comfort/)
    await expect(loadPersona(filePath)).rejects.toThrow(/low, medium, or high/)
  })
})

// Success criterion 4: Loader returns typed PersonaProfile object
describe('loadPersona — typed return value', () => {
  it('returns a PersonaProfile with correct TypeScript types', async () => {
    const filePath = path.resolve('personas/general-manager.yaml')
    const result: PersonaProfile = await loadPersona(filePath)
    // These property accesses prove TypeScript knows the type at compile time
    const _workflow: string[] = result.daily_workflow
    const _comfort: 'low' | 'medium' | 'high' = result.tech_comfort
    const _lens: string[] = result.review_lens
    expect(_workflow.length).toBeGreaterThan(0)
    expect(['low', 'medium', 'high']).toContain(_comfort)
    expect(_lens.length).toBeGreaterThan(0)
  })
})

// Additional: unknown field (typo like 'goels') is caught per D-14
describe('loadPersona — unknown field rejection', () => {
  it('throws PersonaValidationError mentioning the unknown field when a typo is present', async () => {
    const yaml = `
schema_version: 1
role: Test Persona
goels:
  - Hit targets
daily_workflow:
  - Review queue
pain_points:
  - Too many clicks
vocabulary:
  - aged units
tech_comfort: medium
pet_peeves:
  - Slow dashboards
review_lens:
  - Does this save time?
`.trim()
    const filePath = writeTempYaml(yaml)
    tempFiles.push(filePath)

    await expect(loadPersona(filePath)).rejects.toThrow(PersonaValidationError)
    await expect(loadPersona(filePath)).rejects.toThrow(/goels/)
  })
})

// Additional: file not found
describe('loadPersona — file not found', () => {
  it('throws with the file path in the error message when file does not exist', async () => {
    await expect(loadPersona('/nonexistent/path/missing.yaml')).rejects.toThrow(/missing\.yaml/)
  })
})
