# Phase 2: Persona Attributes - Context

**Gathered:** 2026-05-04
**Status:** Ready for planning

<domain>
## Phase Boundary

Evolve the persona schema to add product-line tagging and tech comfort calibration signals, enforce a minimum vocabulary count, bump the schema version to 2 with explicit version rejection, update the existing sample persona inline, and create a `personas/CALIBRATION.md` doc plus a `personas/UX-JARGON.md` reference doc that downstream phases (Phase 3 authors, Phase 4 prompt engineering) will consume.

**In scope:** schema field additions, schema version bump, validator updates, sample persona update, two new docs in `personas/`.

**Out of scope:** Authoring 8-12 persona files (Phase 3), prompt template work (Phase 4), per-persona `avoid_terms` field, in-loader auto-migration of v1 files, definition-aware vocabulary objects.

</domain>

<decisions>
## Implementation Decisions

### product_lines field (PERS-03)
- **D-01:** Field name: `product_lines`
- **D-02:** Slug-style enum values — `'auctions' | 'max' | 'capital' | 'transport'`. Lowercase, no ACV prefix. Chosen over long brand names ("ACV MAX", etc.) for ease of typing and future filtering, accepting the loss of brand fidelity in YAML.
- **D-03:** Required field on every persona — schema rejects personas without it.
- **D-04:** `min(1)` — every persona must declare at least one product line.
- **D-05:** Array shape (`string[]` of the enum) with **no duplicates** — schema validates uniqueness; `['auctions', 'auctions']` fails.
- **D-06:** Multi-tag explicitly allowed — e.g., a GM persona may tag `['auctions', 'max']` for cross-product roles.

### Tech comfort calibration (PERS-04)
- **D-07:** New required field: `comfort_signals` — codifies how this persona's tech_comfort manifests in review behavior.
- **D-08:** Field shape: object with three string arrays:
  ```
  comfort_signals:
    blocks_completion: string[]   # Things that prevent task completion (low-comfort sensitivity)
    breaks_mental_model: string[] # Things that don't match how they think (medium-comfort sensitivity)
    missing_shortcuts: string[]   # Power-user gaps (high-comfort sensitivity)
  ```
- **D-09:** Field is required on every persona, but each inner array can be `[]`. A high-comfort persona may legitimately have empty `blocks_completion`. Schema enforces field presence and array typing, not non-emptiness per tier.
- **D-10:** Calibration model: **Flow vs feature focus.** Low = whether they can complete the task at all. Medium = whether the workflow matches their mental model. High = whether power-user shortcuts exist. The three `comfort_signals` keys map 1:1 to these tiers.
- **D-11:** Phase 3 must include at least one persona at each `tech_comfort` tier (low, medium, high). Documented as an authoring expectation in `personas/CALIBRATION.md`, not a schema-level check.

### Vocabulary enforcement (PERS-06)
- **D-12:** Keep `vocabulary` as `string[]` — no structural change (no objects with definitions, no separate term/phrase split).
- **D-13:** Add `min(3)` constraint — forces authors to articulate at least 3 dealer terms.
- **D-14:** No per-persona `avoid_terms` field. Project-level UX jargon list lives in `personas/UX-JARGON.md` as a **reference doc, not a schema-enforced denylist**. Phase 4 prompt engineering will instruct models to avoid those terms.
- **D-15:** Vocabulary voice guidance lives in `personas/CALIBRATION.md` (single doc covers both calibration and vocabulary), not a separate `VOCABULARY.md`.

### Schema migration strategy
- **D-16:** Bump `schema_version` to **2**. Every persona file becomes `schema_version: 2`.
- **D-17:** Loader rejects non-current versions with a helpful, PM-readable error message in the same style as `formatZodError` — e.g., "This persona file uses schema_version 1. Phase 2 added `product_lines`, `comfort_signals`, and a min count on vocabulary. Update the file and bump to schema_version: 2." No silent acceptance, no warn-and-continue.
- **D-18:** No in-loader auto-migration of v1 → v2. Authors update files explicitly.
- **D-19:** Update `personas/general-manager.yaml` inline as part of this phase — add `product_lines`, `comfort_signals`, bump to v2. Same persona, evolved schema. No second sample persona added (that's Phase 3 work).
- **D-20:** No `CURRENT_SCHEMA_VERSION` export from the loader. Consumers read `schema_version` off the loaded persona object if needed. YAGNI.

### Documentation deliverables
- **D-21:** `personas/CALIBRATION.md` — explains the flow-vs-feature calibration model, gives concrete contrasting examples (e.g., "a low-comfort GM would say X, a high-comfort GM would say Y"), documents the three-tier coverage expectation for Phase 3, and includes vocabulary/voice guidance.
- **D-22:** `personas/UX-JARGON.md` — reference list of UX terms personas should avoid (e.g., "CTA", "above the fold", "affordance"), with rationale and dealer-language alternatives where useful. Read by authors and Phase 4 prompt engineering. Not loaded or enforced by the validator.

### Claude's Discretion
- **D-23:** Exact wording / formatting of the error message for `schema_version` mismatch (follow Phase 1's `FIELD_HINTS` pattern).
- **D-24:** Whether the `comfort_signals` validation error messages get entries in `FIELD_HINTS` or use the existing fallback formatting.
- **D-25:** How `product_lines` enum errors are formatted (consistent with the existing `tech_comfort` enum error pattern is the natural choice).
- **D-26:** Initial example content in `CALIBRATION.md` and `UX-JARGON.md` — concrete examples are required (D-21, D-22), but the specific vocabulary entries and persona examples are author choice.
- **D-27:** Test additions in `src/__tests__/` to cover new schema fields, version mismatch errors, and `product_lines` dedup validation — Claude designs the test cases to extend Phase 1's coverage.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Project Requirements
- `.planning/REQUIREMENTS.md` — PERS-03 (product-line tagging), PERS-04 (tech comfort calibration), PERS-06 (vocabulary enforcement)
- `.planning/ROADMAP.md` §Phase 2 — Success criteria (4 truths)
- `.planning/PROJECT.md` — Product line context (ACV Auctions, MAX, Capital, Transportation), Key Decisions table

### Prior Phase Context
- `.planning/phases/01-persona-schema-validation/01-CONTEXT.md` — Phase 1 decisions D-01 through D-16 (locked: enum tech_comfort, kebab-case files, .strict() schema, schema_version pattern, error message tone)
- `.planning/phases/01-persona-schema-validation/01-VERIFICATION.md` — Phase 1 verified state (schema, loader, errors, sample persona, test setup)

### Existing Code (extend, don't replace)
- `src/schema.ts` — `PersonaSchema = z.object({...}).strict()`. Extend with `product_lines` enum array and `comfort_signals` object. Bump version constraint to literal 2.
- `src/errors.ts` — `FIELD_HINTS` map and `formatZodError`. Add hints for new fields. Add a new branch (or reuse fallback) for `schema_version` literal mismatch.
- `src/loader.ts` — `loadPersona` + `loadPersonasFromDir`. No structural changes; the version check rides on the schema (literal 2) and surfaces through `formatZodError`.
- `src/index.ts` — Public exports barrel. New types may need re-export.
- `personas/general-manager.yaml` — Existing sample. Update inline per D-19.

### Stack & Conventions
- `CLAUDE.md` §Technology Stack — zod ^3.x, ESM-first, jest with `--experimental-vm-modules`, ts-jest ESM preset

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `PersonaSchema` (src/schema.ts:3) — Zod object with `.strict()`. Add fields by extending the `z.object({...})` call, not replacing it.
- `FIELD_HINTS` map (src/errors.ts:5) — PM-readable hint per field. Add `product_lines` and `comfort_signals` entries.
- `formatZodError` (src/errors.ts:26) — Already handles `unrecognized_keys`, `invalid_enum_value`, `too_small (min=1)`, `invalid_type undefined`. New `min(3)` for vocabulary will hit `too_small` branch — needs slight generalization to handle `minimum !== 1`, OR per-field hint that already mentions the expected count.
- `PersonaValidationError` (src/errors.ts:17) — Single error class for everything thrown out of the loader. Reuse, don't add new error classes.
- `loadPersona` / `loadPersonasFromDir` (src/loader.ts:13, 49) — Already typed and ESM-clean. No new exports needed.

### Established Patterns
- **`.strict()` schema** — All schemas reject unknown fields. New fields must be added explicitly; nothing is "extra."
- **Single-error-class loader** — Everything wraps in `PersonaValidationError` with PM-readable messages. No raw Zod errors leak.
- **ESM with `.js` import suffixes** — TypeScript imports use `.js` (e.g., `from './schema.js'`). Maintain.
- **kebab-case YAML files** — `general-manager.yaml`. Future docs `CALIBRATION.md`, `UX-JARGON.md` use UPPERCASE markdown convention since they're meta-docs.
- **Test pattern** — `src/__tests__/loader.test.ts`. Single suite covering schema, loader, errors. Extend with new cases; don't fragment.

### Integration Points
- **Phase 3 (Persona Library)** consumes the v2 schema directly when authoring 8-12 personas. Reads `personas/CALIBRATION.md` for tier coverage and voice guidance.
- **Phase 4 (Prompt Engineering)** reads `comfort_signals.blocks_completion / breaks_mental_model / missing_shortcuts` to construct differentiated system prompts. Reads `personas/UX-JARGON.md` to instruct models on terms to avoid.
- **Phase 6 (Persona Selection)** filters personas by `product_lines` for product-aware suggestions.
- **Phase 9 (Portable Standalone Files)** ships `personas/*.yaml` + `CALIBRATION.md` + `UX-JARGON.md` as the copy-paste bundle.

</code_context>

<specifics>
## Specific Ideas

- **Product line slugs over brand names.** `'max'` not `'ACV MAX'`. Trade-off acknowledged: less brand fidelity in raw YAML, easier to type and filter on. Phase 6 selection UI can render display names from a slug→label map.
- **comfort_signals keys map to tier behaviors, not tech_comfort levels themselves.** A high-comfort persona writes mostly into `missing_shortcuts`; a low-comfort persona writes mostly into `blocks_completion`. The schema doesn't enforce that mapping — `personas/CALIBRATION.md` does, with concrete examples.
- **Phase 1's pattern: error messages are for PMs, not engineers.** Schema_version mismatch error must follow that — name the missing fields, name the version, suggest the fix. No "ZodError" string anywhere.
- **CALIBRATION.md is a living doc.** Phase 4 prompt engineering may add to it once it discovers what calibration signals actually move model output. Capture that as an expected evolution.
- **UX-JARGON.md starts small.** A handful of terms is enough for v1 — "CTA", "above the fold", "affordance", "user journey", "onboarding flow", etc. Authors and Phase 4 will grow it as needed.
- **Update the GM persona, don't add a second one.** Adding a contrasting persona (e.g., a low-comfort role) is Phase 3 territory. Phase 2 stays scoped: schema + sample evolution + docs.

</specifics>

<deferred>
## Deferred Ideas

- **Per-persona `avoid_terms` field** — considered, rejected in favor of project-level `UX-JARGON.md`. Revisit if Phase 4 finds project-level guidance is too coarse for prompt differentiation.
- **Vocabulary as objects with definitions** (`{ term, definition }`) — deferred. Plain strings are sufficient for v1. Revisit if Phase 4 needs definitions inline for prompt context.
- **Tagged review_lens entries** (e.g., `{ lens, sensitivity }`) — deferred. `comfort_signals` covers the calibration concern instead.
- **In-loader auto-migration of v1 → v2** — deferred. Explicit migration only. Revisit when there are real consumers depending on older formats (none yet).
- **`CURRENT_SCHEMA_VERSION` export** — deferred (YAGNI). Add when the first consumer needs it.
- **Schema-enforced UX jargon denylist** — deferred. `UX-JARGON.md` is reference-only for now. Schema enforcement could come later if soft enforcement leaks too many bad personas.
- **Library distribution requirement at schema/validator level** — Phase 3 tier coverage (at least 1 low / 1 medium / 1 high) is a documented authoring expectation, not a schema or build-time check. Revisit if Phase 3 ships with skewed coverage.

</deferred>

---

*Phase: 02-persona-attributes*
*Context gathered: 2026-05-04*
