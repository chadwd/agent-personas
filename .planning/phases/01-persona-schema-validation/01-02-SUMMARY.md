---
phase: 01-persona-schema-validation
plan: 02
subsystem: schema-validation
tags: [typescript, zod, js-yaml, tdd, persona-schema]

# Dependency graph
requires:
  - 01-01-project-scaffolding
provides:
  - Zod PersonaSchema with 9 required fields (strict mode) and z.infer<> TypeScript type
  - PersonaValidationError class extending Error with prototype chain fix for instanceof
  - formatZodError function producing PM-readable messages (no Zod internals)
  - loadPersona() async function: YAML read + parse + validate + typed return
  - loadPersonasFromDir() async function: bulk load from directory
  - personas/general-manager.yaml: realistic GM persona passing all validation
  - src/index.ts: public exports barrel
affects:
  - all future phases using loadPersona() and PersonaProfile type
  - Phase 3 persona library (general-manager.yaml serves as authoring template)

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Zod safeParse() + formatZodError() pattern: YAML unknown → typed PersonaProfile with PM-readable errors"
    - "PersonaValidationError with Object.setPrototypeOf() for reliable instanceof across module boundaries"
    - "strict() schema rejects unknown fields (catches typos like 'goels') per D-14"
    - "loadPersona uses path.resolve() for absolute path in error messages"

key-files:
  created:
    - src/schema.ts
    - src/errors.ts
    - src/loader.ts
    - src/index.ts
    - personas/general-manager.yaml
  modified: []

key-decisions:
  - "formatZodError uses field-specific FIELD_HINTS map — error messages target PM/designer audience (no 'ZodError', no '.issues')"
  - "loadPersonasFromDir exported from loader.ts and index.ts for future Phase 3 bulk loading"
  - "general-manager.yaml uses exact vocabulary from dealer domain (aged units, turn rate, book out, pack, floor plan)"

patterns-established:
  - "YAML persona files: schema_version integer, tech_comfort enum (low|medium|high), all string[] fields"
  - "Error format: 'Missing required field '<field>' in <filename> — <actionable hint>'"
  - "Unknown field format: 'Unknown field '<key>' in <filename> — check for typos (valid fields: ...)'"

requirements-completed: ["PERS-01", "PERS-02"]

# Metrics
duration: 3min
completed: 2026-04-16
---

# Phase 1 Plan 02: Schema, Loader, and Sample Persona Summary

**Zod PersonaSchema + PersonaValidationError + loadPersona() making all 6 Wave 0 test stubs green with PM-readable field-level error messages and no Zod internals in output**

## Performance

- **Duration:** 3 min
- **Started:** 2026-04-16T15:33:21Z
- **Completed:** 2026-04-16T15:36:30Z
- **Tasks:** 2
- **Files created:** 5 (schema.ts, errors.ts, loader.ts, index.ts, general-manager.yaml)

## Accomplishments

- src/schema.ts: 9-field strict Zod schema (`z.object({...}).strict()`), `tech_comfort: z.enum(['low','medium','high'])`, `PersonaProfile = z.infer<typeof PersonaSchema>`
- src/errors.ts: `PersonaValidationError extends Error` with prototype chain fix; `formatZodError()` with field-specific FIELD_HINTS producing PM-readable messages for 5 error cases (missing field, invalid enum, empty array, unknown field, fallback)
- src/loader.ts: `loadPersona()` with file existence check, js-yaml parse, Zod safeParse, PM-readable error throw; `loadPersonasFromDir()` for bulk loading
- src/index.ts: public exports barrel for all 4 exports (PersonaSchema, PersonaProfile, PersonaValidationError, loadPersona)
- personas/general-manager.yaml: realistic General Manager persona with dealer-domain vocabulary (aged units, turn rate, book out, pack, floor plan)
- npm test: 6/6 tests green
- npm run build: exits 0 (ESM + CJS + .d.ts outputs in dist/)

## Task Commits

Each task was committed atomically:

1. **Task 1: Implement src/schema.ts and src/errors.ts** - `7b07372` (feat)
2. **Task 2: Implement src/loader.ts, src/index.ts, and personas/general-manager.yaml** - `d73ef0d` (feat)

## Files Created/Modified

- `src/schema.ts` — Zod PersonaSchema (9 fields, .strict()) + PersonaProfile TypeScript type
- `src/errors.ts` — PersonaValidationError class + formatZodError function with PM-readable field hints
- `src/loader.ts` — loadPersona() + loadPersonasFromDir() using js-yaml + Zod safeParse
- `src/index.ts` — public exports barrel
- `personas/general-manager.yaml` — sample GM persona with 5 dealer vocabulary terms, passing all validation

## Decisions Made

- Used `FIELD_HINTS` map in errors.ts to provide actionable hints per field — covers 9 required fields. Fallback hint uses `issue.message` for correctness but produces no Zod internal labels.
- `loadPersonasFromDir` included (not strictly required by tests but listed in plan interfaces as expected export) — added per acceptance criteria.
- `personas/general-manager.yaml` uses inline YAML strings (not YAML anchors) for maximum readability by PM/designer audience.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Ran npm install — node_modules not present in git worktree**
- **Found during:** Task 1 verification
- **Issue:** The git worktree at `.claude/worktrees/agent-ae6ea390/` did not have `node_modules/` — npm install had only been run in the main working tree. All tool executions failed with `Cannot find module`.
- **Fix:** Ran `npm install` in the worktree directory. All 358 packages installed successfully matching package-lock.json.
- **Files modified:** node_modules/ (runtime, gitignored)
- **Verification:** `tsx --version` returned `tsx v4.21.0`; all subsequent verifications succeeded.

---

**Total deviations:** 1 auto-fixed (blocking)
**Impact on plan:** No code changes required. npm install is standard worktree setup; package-lock.json was already correct.

## Issues Encountered

None beyond the auto-fixed deviation above.

## Known Stubs

None. All 5 artifacts are fully implemented and all 6 test cases pass. No placeholder data, hardcoded empty values, or TODO comments in produced files.

## User Setup Required

None.

## Next Phase Readiness

- Phase 1 is complete: all 4 success criteria from ROADMAP.md satisfied
- `loadPersona()` and `PersonaProfile` type are the foundation for Phase 3 (persona library expansion)
- `general-manager.yaml` serves as an authoring template for the 7-11 additional personas in Phase 3
- Public API is stable: `PersonaSchema`, `PersonaProfile`, `PersonaValidationError`, `loadPersona`, `loadPersonasFromDir` all exported from `src/index.ts`

## Self-Check: PASSED

All created files verified present. All task commits verified in git log.

- FOUND: src/schema.ts
- FOUND: src/errors.ts
- FOUND: src/loader.ts
- FOUND: src/index.ts
- FOUND: personas/general-manager.yaml
- FOUND commit 7b07372 (Task 1)
- FOUND commit d73ef0d (Task 2)

---
*Phase: 01-persona-schema-validation*
*Completed: 2026-04-16*
