# Phase 1: Persona Schema & Validation - Context

**Gathered:** 2026-04-09
**Status:** Ready for planning

<domain>
## Phase Boundary

Define the YAML data contract for persona profiles, build Zod schema validation, and create a typed TypeScript loader that reads persona YAML files and returns validated, typed objects. Includes one realistic sample persona for end-to-end testing.

</domain>

<decisions>
## Implementation Decisions

### Field Structure & Types
- **D-01:** `tech_comfort` is a string enum: `"low"` | `"medium"` | `"high"`
- **D-02:** `daily_workflow` is an array of strings (ordered list of daily tasks/steps)
- **D-03:** `review_lens` is an array of strings (focus areas for UI review)
- **D-04:** `schema_version` field required on every persona (integer, starting at 1)

### Claude's Discretion
- **D-05:** `vocabulary` structure — Claude picks best representation (array of terms vs glossary object)
- **D-06:** Which fields are optional vs required — Claude determines based on what's essential for generating meaningful reviews vs what adds flavor
- **D-07:** Loader API surface — Claude designs single-file and/or directory loading based on downstream phase needs
- **D-08:** Project scaffolding scope — Claude sets up what makes sense for Phase 1 deliverables (may include full foundation or just what's needed)

### File Organization
- **D-09:** One YAML file per persona (not bundled into a single file)
- **D-10:** Role-based kebab-case naming: `general-manager.yaml`, `wholesale-buyer.yaml`, etc.
- **D-11:** Top-level `personas/` directory (visible at project root for PM/designer access)

### Error Messages
- **D-12:** Friendly tone with field names: "Missing required field 'daily_workflow' in general-manager.yaml — add a list of daily tasks"
- **D-13:** Always include file path in error messages, even for single-file loads

### Schema Strictness
- **D-14:** Strict validation — reject unknown/extra fields (catches typos like 'goels')
- **D-15:** `schema_version` field required for future migration support

### Sample Persona
- **D-16:** Include one realistic example persona (e.g., general-manager.yaml) with real-ish data in `personas/`. Proves schema end-to-end and serves as template for Phase 3.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

No external specs — requirements fully captured in decisions above.

### Project Requirements
- `.planning/REQUIREMENTS.md` — PERS-01 (persona attributes), PERS-02 (Zod validation with field-level errors)
- `.planning/ROADMAP.md` §Phase 1 — Success criteria for schema validation
- `CLAUDE.md` §Technology Stack — Recommended stack: js-yaml ^4.x, zod ^3.x, TypeScript ^5.x, tsup ^8.x, tsx ^4.x

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- None — greenfield project, no existing code

### Established Patterns
- None established yet — Phase 1 sets the patterns

### Integration Points
- `personas/` directory will be consumed by Phase 2 (product-line tagging), Phase 3 (persona authoring), and Phase 5+ (review workflow)
- Schema types will be imported by every downstream phase that handles persona data

</code_context>

<specifics>
## Specific Ideas

- YAML fields from PERS-01: role, goals, daily_workflow, pain_points, vocabulary, tech_comfort, pet_peeves, review_lens
- Tech comfort uses exactly three levels: low, medium, high (not a numeric scale)
- Error messages target PM/designer audience — no raw stack traces or Zod internals
- The sample persona should be realistic enough to serve as a template for Phase 3 persona authoring

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 01-persona-schema-validation*
*Context gathered: 2026-04-09*
