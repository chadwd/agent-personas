# Phase 01: Research — Persona Schema & Validation

**Phase:** 01 — persona-schema-validation
**Date:** 2026-04-09
**Status:** Complete

---

## Summary

Phase 1 builds the foundational TypeScript/Node.js project scaffolding and defines the YAML persona data contract. The stack is well-defined (js-yaml + Zod + TypeScript) and this is a greenfield project. Key challenges are: (1) transforming Zod errors into PM-readable messages, (2) designing a Zod schema that correctly models the YAML structure, and (3) setting up a minimal but complete project structure that supports the downstream CLI phases.

---

## Key Findings

### js-yaml + Zod Integration Pattern
js-yaml's `load()` returns `unknown` from YAML files. Zod's `schema.safeParse()` validates the unknown value and returns either a typed result or structured errors. This is the canonical pattern for YAML validation in TypeScript.

```ts
import * as yaml from 'js-yaml'
import * as fs from 'fs'

const raw = yaml.load(fs.readFileSync(filePath, 'utf8'))
const result = PersonaSchema.safeParse(raw)
if (!result.success) {
  // transform result.error.issues into friendly messages
}
return result.data  // typed as PersonaProfile
```

### Zod's `z.infer<>` for TypeScript Types
Define the schema once with Zod; derive the TypeScript type from it. No separate type definitions needed:

```ts
const PersonaSchema = z.object({ ... })
export type PersonaProfile = z.infer<typeof PersonaSchema>
```

### Friendly Error Transformation
Zod returns `ZodIssue[]` with `path`, `code`, and `message` fields. Transform to human-readable:

```ts
function formatZodError(error: ZodError, filePath: string): string {
  return error.issues.map(issue => {
    const field = issue.path.join('.')
    const hint = getHint(issue)  // e.g., "add a list of daily tasks"
    return `Missing required field '${field}' in ${path.basename(filePath)} — ${hint}`
  }).join('\n')
}
```

Zod `stripUnknown` is NOT used for strict mode — instead use `.strict()` on the schema to reject unknown fields and surface typos like `goels`.

### Vocabulary Field Design
Based on the use case (vocabulary terms used by dealers), `vocabulary` as `string[]` (array of terms) is simpler and more PM-editable than a glossary object. Recommended: `string[]`.

---

## Zod Schema Design

```ts
import { z } from 'zod'

const PersonaSchema = z.object({
  schema_version: z.number().int().positive(),
  role: z.string().min(1),
  goals: z.array(z.string()).min(1),
  daily_workflow: z.array(z.string()).min(1),
  pain_points: z.array(z.string()).min(1),
  vocabulary: z.array(z.string()),
  tech_comfort: z.enum(['low', 'medium', 'high']),
  pet_peeves: z.array(z.string()),
  review_lens: z.array(z.string()).min(1),
}).strict()  // rejects unknown fields

export type PersonaProfile = z.infer<typeof PersonaSchema>
```

All fields except `vocabulary` are required (based on PERS-01 and CONTEXT.md D-06 delegation to Claude). `vocabulary` may be empty array but must exist.

---

## Error Message Transformation

Error messages target PM/designer audience (D-12, D-13). Strategy:

1. Use `ZodError.issues` array — each has `path[]`, `code`, `message`
2. Build a map of field → helpful hint string
3. Output: `"Missing required field '{field}' in {filename} — {hint}"`
4. For type errors: `"Invalid value for '{field}' in {filename} — expected {expected}, got {actual}"`
5. For unknown fields: `"Unknown field '{field}' in {filename} — check for typos (did you mean '{known_field}'?)"`
6. Always include filename (from `path.basename(filePath)`)
7. Throw a single `PersonaValidationError` (extends `Error`) that contains all formatted messages

---

## Project Scaffolding

### Files needed for Phase 1

```
package.json           # name, version, bin, scripts, dependencies
tsconfig.json          # strict mode, Node 20 target, ESM output
tsup.config.ts         # bundle config for npm package
src/
  schema.ts            # Zod schema + PersonaProfile type
  loader.ts            # loadPersona(filePath) + loadPersonasFromDir(dirPath)
  errors.ts            # PersonaValidationError class
personas/
  general-manager.yaml # Sample persona (D-16)
src/__tests__/
  loader.test.ts       # Tests for success + all error cases
```

### package.json key fields
```json
{
  "name": "agent-personas",
  "version": "0.1.0",
  "type": "module",
  "engines": { "node": ">=20" },
  "main": "dist/index.js",
  "bin": { "agent-personas": "dist/cli.js" },
  "scripts": {
    "build": "tsup",
    "dev": "tsx src/index.ts",
    "test": "node --experimental-vm-modules node_modules/jest/bin/jest.js"
  },
  "dependencies": {
    "@anthropic-ai/sdk": "^0.39.0",
    "commander": "^12.0.0",
    "js-yaml": "^4.0.0",
    "zod": "^3.0.0"
  },
  "devDependencies": {
    "@types/js-yaml": "^4.0.0",
    "@types/node": "^20.0.0",
    "jest": "^29.0.0",
    "ts-jest": "^29.0.0",
    "tsup": "^8.0.0",
    "tsx": "^4.0.0",
    "typescript": "^5.0.0"
  }
}
```

### tsconfig.json key fields
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "outDir": "dist",
    "rootDir": "src",
    "declaration": true
  }
}
```

### tsup.config.ts
```ts
import { defineConfig } from 'tsup'
export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
})
```

---

## Sample Persona Structure

```yaml
# personas/general-manager.yaml
schema_version: 1
role: General Manager
goals:
  - Hit monthly retail and wholesale volume targets
  - Keep the lot turning — minimize aging inventory
  - Maintain CSI scores above regional benchmark
daily_workflow:
  - Review overnight appraisal queue and approve/adjust prices
  - Walk the lot with sales manager — check inventory mix
  - Review CRM pipeline for deals stuck in financing
  - Follow up on wholesale listings placed the previous day
  - End-of-day summary meeting with F&I and service managers
pain_points:
  - Inventory tools that require too many clicks to see the full picture
  - Delayed appraisal data — by the time it arrives, the market has moved
  - Reports that don't distinguish retail vs wholesale performance
vocabulary:
  - "aged units" # units on lot > 60 days
  - "turn rate"  # how fast inventory sells
  - "book out"   # determine trade-in value
  - "pack"       # dealer markup on invoice before commission
  - "floor plan" # financing for inventory
tech_comfort: medium
pet_peeves:
  - Dashboards with too many charts and not enough actionable data
  - Having to export to Excel just to sort a list
  - Systems that don't remember my filter preferences
review_lens:
  - Does this save me time vs what I do today?
  - Can I get the answer I need in under 3 clicks?
  - Will my team actually use this, or will they work around it?
```

---

## Test Strategy

Tests validate the 4 success criteria. Use Jest + ts-jest.

### Test file: `src/__tests__/loader.test.ts`

**Test 1 — Happy path (success criterion 1):**
```
loadPersona('personas/general-manager.yaml') resolves without throwing
result.role === 'General Manager'
result.tech_comfort === 'medium'
result is typed as PersonaProfile (compile-time check via TypeScript)
```

**Test 2 — Missing required field (success criterion 2):**
```
YAML with role removed → throws PersonaValidationError
error.message contains "Missing required field 'role'"
error.message contains filename (not a ZodError stack trace)
```

**Test 3 — Invalid field type (success criterion 3):**
```
YAML with tech_comfort: "expert" → throws PersonaValidationError
error.message contains "Invalid value for 'tech_comfort'"
error.message contains "expected: low, medium, or high"
```

**Test 4 — Typed return (success criterion 4):**
```
TypeScript compilation succeeds with PersonaProfile type
result.daily_workflow is string[] (not unknown)
Accessing result.nonexistent_field fails at compile time
```

**Additional tests:**
- Unknown field rejected: `goels: [...]` → error mentions typo check
- File not found → throws with clear path in message
- Invalid YAML syntax → throws with parse context

---

## Validation Architecture

This section documents the verification strategy for Nyquist coverage.

### Dimensions Covered

| Dimension | Coverage | Method |
|-----------|----------|--------|
| Unit behavior | High | Jest tests for each validation path |
| Integration | Medium | End-to-end YAML load → typed object |
| Error messages | High | Assert on exact error string content |
| Type safety | Compile-time | TypeScript strict mode catches type errors |
| Schema strictness | Unit test | Unknown field test case |

### Verification Commands

```bash
# Run all tests
npm test

# Build to verify TypeScript compiles
npm run build

# Load sample persona via CLI (smoke test)
tsx src/index.ts --help  # Phase 1 doesn't have CLI commands yet; loader is library API
```

### Key Metrics

- All 4 success criteria covered by at least 1 test each
- Error message tests use `toContain()` not `toEqual()` for resilience
- Zero Zod internals in error output (no "ZodError", no "issues", no stack traces)

### Gaps / Risks

- `vocabulary` field: array vs object — design choice may need revisiting in Phase 3 if persona authors find it limiting
- Sample persona data quality — realistic enough for Phase 3? Reviewed by product team recommended before Phase 3 planning.
- Test runner choice: Jest with ts-jest vs Vitest — both work; Jest is more familiar in Node CLI contexts. Decision deferred to planner.

---

## RESEARCH COMPLETE
