---
phase: 1
slug: persona-schema-validation
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-04-09
---

# Phase 1 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Jest 29.x + ts-jest |
| **Config file** | `jest.config.ts` — Wave 0 creates it |
| **Quick run command** | `npm test -- --testPathPattern=loader` |
| **Full suite command** | `npm test` |
| **Estimated runtime** | ~5 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npm test -- --testPathPattern=loader`
- **After every plan wave:** Run `npm test`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 10 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 01-01-01 | 01 | 0 | PERS-01 | setup | `npm test -- --passWithNoTests` | ❌ W0 | ⬜ pending |
| 01-01-02 | 01 | 1 | PERS-01 | unit | `npm test -- --testPathPattern=loader` | ❌ W0 | ⬜ pending |
| 01-01-03 | 01 | 1 | PERS-02 | unit | `npm test -- --testPathPattern=loader` | ❌ W0 | ⬜ pending |
| 01-01-04 | 01 | 1 | PERS-02 | unit | `npm test -- --testPathPattern=loader` | ❌ W0 | ⬜ pending |
| 01-01-05 | 01 | 1 | PERS-01 | build | `npm run build` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `package.json` — project setup with jest, ts-jest, typescript devDeps
- [ ] `tsconfig.json` — strict TypeScript config
- [ ] `jest.config.ts` — ts-jest configuration
- [ ] `src/__tests__/loader.test.ts` — test stubs for all 4 success criteria

*Wave 0 installs test infrastructure; Wave 1 implements schema + loader.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Error messages are PM-readable (not raw Zod output) | PERS-02 | Requires human judgment on tone/clarity | Load a persona with a missing field; confirm message reads like "Missing required field 'role' in general-manager.yaml — add the job role name" |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 10s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
