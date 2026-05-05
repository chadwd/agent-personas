# Phase 2: Persona Attributes - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-05-04
**Phase:** 02-persona-attributes
**Areas discussed:** product_lines field design, Tech comfort calibration, Vocabulary enforcement, Schema migration strategy

---

## product_lines field design

### Q1: What canonical values should the product_lines enum accept?

| Option | Description | Selected |
|--------|-------------|----------|
| Full long names | `['ACV Auctions', 'ACV MAX', 'ACV Capital', 'ACV Transportation']` — matches PROJECT.md exactly. Verbose but unambiguous. | |
| Short names per ROADMAP | `['ACV Auctions', 'ACV MAX', 'Capital', 'Transport']` — matches success criteria literally. Inconsistent prefixing. | |
| Slug-style | `['auctions', 'max', 'capital', 'transport']` — lowercase tokens, no ACV prefix. Easiest to type and filter on; loses brand fidelity in YAML. | ✓ |

**User's choice:** Slug-style
**Notes:** Brand display names can be derived from a slug→label map in Phase 6.

### Q2: How many product lines must a persona be tagged with?

| Option | Description | Selected |
|--------|-------------|----------|
| At least one (required) | `min(1)` — every persona must declare at least one product line. | ✓ |
| Zero or more (optional) | Allow empty array — some cross-cutting roles may have no product line. | |
| At least one, multiple allowed | `min(1)` and explicitly multi-tag. | |

**User's choice:** At least one (required)
**Notes:** Multi-tag remains allowed implicitly (no max constraint).

### Q3: Should product_lines be required on every persona file, or optional for backward compat?

| Option | Description | Selected |
|--------|-------------|----------|
| Required | Add to schema as required. Existing GM persona must be updated. | ✓ |
| Optional with default | Optional in schema, defaults to []. Looser. | |

**User's choice:** Required

### Q4: Should the field be ordered (array) or set-like (no duplicates)?

| Option | Description | Selected |
|--------|-------------|----------|
| Array (string[]) with order | Standard array; allows duplicates technically. | |
| Array, schema deduplicates | Array enum with no-duplicates validation. | ✓ |

**User's choice:** Array, schema deduplicates

---

## Tech comfort calibration

### Q1: How should calibration be enforced?

| Option | Description | Selected |
|--------|-------------|----------|
| Convention + author guide | Authoring doc only, no schema change. Trust authors; verify by inspection. | |
| New structured field | Add a `comfort_signals` field codifying behavior so Phase 4 prompts can leverage it. | ✓ |
| Tagged review_lens entries | Change `review_lens` to objects with sensitivity tags. Most flexible; most complex. | |

**User's choice:** New structured field

### Q2: Where should the calibration guidance live?

| Option | Description | Selected |
|--------|-------------|----------|
| personas/CALIBRATION.md | Sits alongside persona files. Single source of truth for authors and Phase 4. | ✓ |
| docs/persona-authoring.md | Separate docs/ directory. Cleaner separation. | |
| Inline in each persona | Comment block in every YAML. Distributed, hard to keep consistent. | |

**User's choice:** personas/CALIBRATION.md

### Q3: What should distinguish a 'low' from a 'high' tech_comfort review?

| Option | Description | Selected |
|--------|-------------|----------|
| Jargon tolerance | Low = flags acronyms; High = focuses on workflow efficiency. | |
| Flow vs feature focus | Low = task completion; Medium = mental model fit; High = power-user shortcuts. | ✓ |
| All of the above | Multi-dimensional calibration covering jargon, click counts, recovery, customization. | |

**User's choice:** Flow vs feature focus

### Q4: Should Phase 3 be required to cover all three tech_comfort levels?

| Option | Description | Selected |
|--------|-------------|----------|
| Roadmap concern, defer | Phase 2 just defines calibration; Phase 3 decides distribution. | |
| Yes, document expectation | Calibration doc says library must include 1 low / 1 medium / 1 high. | ✓ |

**User's choice:** Yes, document expectation

### Q5 (follow-up): What shape should the new structured field take?

| Option | Description | Selected |
|--------|-------------|----------|
| Three string arrays | `comfort_signals: { blocks_completion, breaks_mental_model, missing_shortcuts }`. Mirrors flow-vs-feature directly. | ✓ |
| Single tagged array | `Array<{ trigger, tier }>` — flat list with tier tags. | |
| Free-form string | `tech_comfort_notes: string` — paragraph. Easiest to author, hardest to use programmatically. | |

**User's choice:** Three string arrays

### Q6 (follow-up): Should the field be required on every persona, or required only when not self-evident?

| Option | Description | Selected |
|--------|-------------|----------|
| Required on every persona | Schema enforces presence. | |
| Required, can be empty per tier | Field required, but each tier within can be `[]`. | ✓ |

**User's choice:** Required, can be empty per tier

### Q7 (follow-up): Should CALIBRATION.md include concrete examples, or just principles?

| Option | Description | Selected |
|--------|-------------|----------|
| Principles + concrete examples | Each principle followed by 1-2 contrasting examples. | ✓ |
| Principles only, terse | Bullet-list of rules. Shorter. | |

**User's choice:** Principles + concrete examples

---

## Vocabulary enforcement

### Q1: What does enforcement mean?

| Option | Description | Selected |
|--------|-------------|----------|
| Structural change | `{ terms, avoid }` shape. New `avoid` field per persona. | |
| Validation rules | Add min count + project-level UX denylist that triggers validation errors. | |
| Convention + min count | Just a min count. Dealer-vs-jargon enforcement via guide + reviewer judgement. | ✓ |

**User's choice:** Convention + min count

### Q2: Should personas explicitly declare what vocabulary they DON'T use?

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, separate avoid_terms field | New per-persona `avoid_terms`. Strong differentiation signal. | |
| Yes, project-level denylist | Single shared denylist applies to all personas. | ✓ |
| No, focus only on positive vocabulary | Trust prompt engineering to enforce dealer voice. | |

**User's choice:** Yes, project-level denylist

### Q3: Should the vocabulary field have a minimum number of entries?

| Option | Description | Selected |
|--------|-------------|----------|
| min(5) | Existing GM has 5 terms — realistic threshold. | |
| min(3) | Lower bar — some auction-side roles may have narrower vocabularies. | ✓ |
| min(1) | Just non-empty. | |

**User's choice:** min(3)

### Q4: Should vocabulary entries be plain strings or include definitions?

| Option | Description | Selected |
|--------|-------------|----------|
| Objects with optional definition | `Array<{ term, definition? }>` — co-locates definitions. | |
| Plain strings (current) | Keep `string[]`. Simpler. | ✓ |

**User's choice:** Plain strings (current)

### Q5 (follow-up): Where should the project-level UX jargon denylist live?

| Option | Description | Selected |
|--------|-------------|----------|
| personas/UX-JARGON.md (reference only) | Markdown doc. Soft enforcement via prompts + author awareness. | ✓ |
| personas/ux-jargon.yaml + schema check | Hard enforcement — validator rejects denylisted vocabulary entries. | |
| Both | YAML for enforcement + MD for rationale. | |

**User's choice:** personas/UX-JARGON.md (reference only)

### Q6 (follow-up): Should vocabulary guidance live in CALIBRATION.md or a separate VOCABULARY.md?

| Option | Description | Selected |
|--------|-------------|----------|
| One personas/CALIBRATION.md | Single doc covers tech_comfort calibration and vocabulary voice. | ✓ |
| Split: CALIBRATION.md + VOCABULARY.md | Each concern gets its own doc. | |

**User's choice:** One personas/CALIBRATION.md

---

## Schema migration strategy

### Q1: Should we bump schema_version?

| Option | Description | Selected |
|--------|-------------|----------|
| Bump to 2 | Every persona becomes `schema_version: 2`. Establishes the breaking-change pattern. | ✓ |
| Stay at 1 | Defer versioning until real consumers depend on the format. | |
| Bump to 2, accept >=1 with migration | Loader auto-migrates v1 in memory. Most flexible, most code. | |

**User's choice:** Bump to 2

### Q2: Should the schema reject older versions or accept them silently?

| Option | Description | Selected |
|--------|-------------|----------|
| Reject with helpful error | Force explicit migration with PM-readable message. | ✓ |
| Accept and warn | Load older versions, log a warning. Risk of silent drift. | |

**User's choice:** Reject with helpful error

### Q3: How should we handle the existing personas/general-manager.yaml?

| Option | Description | Selected |
|--------|-------------|----------|
| Update inline as part of Phase 2 | Add new fields, bump version. Same persona, evolved schema. | ✓ |
| Keep v1 + add new sample | Leaves GM as v1 (would fail validation) and adds a new v2 sample. Confusing. | |
| Update inline + add second persona | Update GM AND add a contrasting persona. Borders on Phase 3. | |

**User's choice:** Update inline as part of Phase 2

### Q4: Should the loader expose a `currentSchemaVersion` constant?

| Option | Description | Selected |
|--------|-------------|----------|
| No — keep loader minimal | Consumers read version from loaded persona. YAGNI. | ✓ |
| Yes — export CURRENT_SCHEMA_VERSION | Trivial code, useful signal for future migrations. | |

**User's choice:** No — keep loader minimal

---

## Claude's Discretion

The user explicitly delegated to Claude:
- Exact wording / formatting of the schema_version mismatch error (follow Phase 1's `FIELD_HINTS` pattern).
- Whether `comfort_signals` validation errors get bespoke `FIELD_HINTS` entries or use the existing fallback.
- Format of `product_lines` enum errors (consistent with existing `tech_comfort` enum error pattern).
- Specific example content in `CALIBRATION.md` and `UX-JARGON.md` (concrete examples are required, but the entries themselves are author choice).
- Test-suite extensions in `src/__tests__/` for new fields, version mismatch errors, and dedup validation.

## Deferred Ideas

Captured in CONTEXT.md `<deferred>` section:
- Per-persona `avoid_terms` field
- Vocabulary as objects with definitions
- Tagged `review_lens` entries
- In-loader auto-migration of v1 → v2
- `CURRENT_SCHEMA_VERSION` export
- Schema-enforced UX jargon denylist
- Library tier-coverage as a build-time check (kept as documented authoring expectation)
