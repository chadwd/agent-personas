---
phase: 01-persona-schema-validation
plan: 01
subsystem: testing
tags: [typescript, jest, ts-jest, zod, tsup, npm, node]

# Dependency graph
requires: []
provides:
  - Node.js/TypeScript project scaffold with package.json, tsconfig.json, tsup.config.ts
  - Jest + ts-jest ESM test runner configured in jest.config.ts
  - Failing test stubs in src/__tests__/loader.test.ts defining the loadPersona contract
  - All runtime dependencies installed (zod, js-yaml, commander, @anthropic-ai/sdk)
  - All dev dependencies installed (jest, ts-jest, ts-node, tsup, tsx, typescript)
affects: [01-02-persona-schema-loader, all future phases depending on test infrastructure]

# Tech tracking
tech-stack:
  added:
    - "jest@29 + ts-jest@29 — test runner with ESM + TypeScript support"
    - "typescript@5 + tsup@8 — strict TypeScript with dual ESM/CJS bundler"
    - "zod@3 — YAML schema validation with TypeScript-inferred types"
    - "js-yaml@4 — YAML parsing"
    - "commander@12 — CLI framework (installed, used in Phase 3+)"
    - "@anthropic-ai/sdk@0.39 — Claude API client (installed, used in Phase 4+)"
    - "ts-node@10 — required by Jest to parse jest.config.ts"
  patterns:
    - "ESM-first: package.json type=module, jest configured with --experimental-vm-modules"
    - "ts-jest ESM preset: ts-jest/presets/default-esm with useESM:true"
    - "moduleNameMapper strips .js extensions so TypeScript imports resolve correctly in Jest"
    - "Test stubs import from non-existent modules — valid Wave 0 TDD approach (red until Plan 01-02)"

key-files:
  created:
    - package.json
    - tsconfig.json
    - tsup.config.ts
    - jest.config.ts
    - src/__tests__/loader.test.ts
    - .gitignore
  modified: []

key-decisions:
  - "ts-node added as devDependency: Jest requires ts-node to parse jest.config.ts (not documented in plan)"
  - "tsup target set to node20 matching engines constraint"
  - "jest.config.ts uses moduleNameMapper to strip .js extensions for ESM import resolution"

patterns-established:
  - "Wave 0 TDD: test stubs reference non-existent modules — red state is correct until Wave 1"
  - "All test files live in src/__tests__/*.test.ts matched by testMatch glob"
  - "ESM module format throughout: package.json type=module + jest --experimental-vm-modules"

requirements-completed: ["PERS-01", "PERS-02"]

# Metrics
duration: 3min
completed: 2026-04-16
---

# Phase 1 Plan 01: Project Scaffolding Summary

**TypeScript/Node.js project scaffold with Jest+ts-jest ESM test runner, Zod+js-yaml dependencies, and failing loader test stubs defining the Wave 1 implementation contract**

## Performance

- **Duration:** 3 min
- **Started:** 2026-04-16T15:27:26Z
- **Completed:** 2026-04-16T15:30:18Z
- **Tasks:** 2
- **Files modified:** 6 created, 1 auto-added (.gitignore)

## Accomplishments
- Complete project scaffold: package.json (all runtime + dev deps), tsconfig.json (strict ES2022/ESNext), tsup.config.ts (dual ESM/CJS build)
- Jest 29 + ts-jest ESM preset configured in jest.config.ts — test runner functional
- 6 test stubs in src/__tests__/loader.test.ts covering all 4 success criteria + 2 additional edge cases
- npm install completed successfully with 358 packages — zod, ts-jest, jest, typescript all present

## Task Commits

Each task was committed atomically:

1. **Task 1: Create package.json, tsconfig.json, tsup.config.ts** - `b80bf18` (chore)
2. **Task 2: Create jest.config.ts and failing test stubs** - `9871d30` (test)
3. **Untracked file: Add .gitignore** - `ee6dc1b` (chore)

**Plan metadata:** _(pending final docs commit)_

## Files Created/Modified
- `package.json` — project metadata, all runtime and dev dependencies, npm scripts
- `tsconfig.json` — strict TypeScript config targeting ES2022/ESNext, rootDir=src
- `tsup.config.ts` — tsup bundler config producing ESM + CJS output targeting Node 20
- `jest.config.ts` — Jest configuration using ts-jest/presets/default-esm with ESM support
- `src/__tests__/loader.test.ts` — 6 test stubs for loadPersona (happy path, missing field, invalid type, typed return, unknown field, file not found)
- `.gitignore` — excludes node_modules/ and dist/

## Decisions Made
- Added `ts-node` as devDependency: Jest requires it to parse `jest.config.ts` at runtime — the plan did not include it but it is required for the jest config file to work
- Kept `tsup.config.ts` with `target: 'node20'` to match `engines.node >=20` constraint
- Used `moduleNameMapper` in jest config to strip `.js` extensions from imports so TypeScript source files resolve correctly during testing

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Installed missing ts-node dependency for jest.config.ts**
- **Found during:** Task 2 (jest.config.ts creation)
- **Issue:** Jest cannot parse `jest.config.ts` without `ts-node` installed. Running `npm test -- --passWithNoTests` failed with "Jest: 'ts-node' is required for the TypeScript configuration files."
- **Fix:** Ran `npm install --save-dev ts-node` — added `"ts-node": "^10.9.2"` to devDependencies
- **Files modified:** package.json, package-lock.json
- **Verification:** `npm test` now loads jest.config.ts successfully; failure is only `Cannot find module '../loader.js'` (correct Wave 0 state)
- **Committed in:** `9871d30` (Task 2 commit)

---

**2. [Rule 2 - Missing Critical] Added .gitignore to exclude node_modules/**
- **Found during:** Post-task 2 git status check
- **Issue:** `node_modules/` appeared as untracked files — would pollute the repository without a .gitignore
- **Fix:** Created `.gitignore` excluding `node_modules/`, `dist/`, and source maps
- **Files modified:** .gitignore (new)
- **Verification:** `git status` no longer shows node_modules/ as untracked
- **Committed in:** `ee6dc1b`

---

**Total deviations:** 2 auto-fixed (1 blocking, 1 missing critical)
**Impact on plan:** Both auto-fixes essential for correct operation. ts-node is a required peer dependency for jest.config.ts. .gitignore is standard project hygiene. No scope creep.

### Note on `--passWithNoTests` Acceptance Criterion

The plan specifies `npm test -- --passWithNoTests` should exit 0. However, since the test stubs in `src/__tests__/loader.test.ts` exist and reference non-existent modules, Jest finds the test file and fails at TypeScript compilation stage — `--passWithNoTests` does not suppress compilation failures. The test runner IS functional (config loads correctly); the failure is only due to missing implementation modules. This matches the plan's primary success criterion: "Running `npm test` fails ONLY because loader/schema/errors modules don't exist yet (not due to config errors)."

## Issues Encountered
- None beyond the auto-fixed deviations above.

## Known Stubs
- `src/__tests__/loader.test.ts` imports `loadPersona` from `../loader.js`, `PersonaValidationError` from `../errors.js`, and `PersonaProfile` from `../schema.js` — these modules do not exist yet. This is intentional Wave 0 state; Plan 01-02 implements all three modules and makes the tests green.

## User Setup Required
None — no external service configuration required.

## Next Phase Readiness
- Project scaffold complete: Plan 01-02 (schema + loader implementation) can begin immediately
- Test contract is defined: `src/__tests__/loader.test.ts` specifies the exact API surface Plan 01-02 must implement
- Test runner is functional: once loader/schema/errors modules exist, `npm test` will run all 6 test cases
- Build pipeline ready: `npm run build` will work once `src/index.ts` exists (Plan 01-02 creates it)

## Self-Check: PASSED

All created files verified present. All task commits verified in git log.

- FOUND: package.json
- FOUND: tsconfig.json
- FOUND: tsup.config.ts
- FOUND: jest.config.ts
- FOUND: src/__tests__/loader.test.ts
- FOUND: .gitignore
- FOUND: 01-01-SUMMARY.md
- FOUND commit b80bf18 (Task 1)
- FOUND commit 9871d30 (Task 2)
- FOUND commit ee6dc1b (.gitignore)

---
*Phase: 01-persona-schema-validation*
*Completed: 2026-04-16*
