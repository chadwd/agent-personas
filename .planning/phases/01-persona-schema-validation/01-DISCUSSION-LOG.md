# Phase 1: Persona Schema & Validation - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-04-09
**Phase:** 01-persona-schema-validation
**Areas discussed:** Field structure & types, File organization, Error message audience, Schema strictness, Sample persona for testing, Loader API surface, Project scaffolding

---

## Field Structure & Types

### Tech Comfort Representation

| Option | Description | Selected |
|--------|-------------|----------|
| String enum (low/medium/high) | Simple three-level scale. Easy for PM/designers to write. | ✓ |
| Numeric scale (1-5) | Finer granularity, harder to write consistently. | |
| Structured object | Object with level + description. Rich but verbose. | |

**User's choice:** String enum (low/medium/high)
**Notes:** None

### Daily Workflow Structure

| Option | Description | Selected |
|--------|-------------|----------|
| Array of strings | Ordered list of steps. Easy to write and read. | ✓ |
| Freeform paragraph | Single text block. More natural but harder to parse. | |
| Array of objects | Each step has name + detail. More structured but verbose. | |

**User's choice:** Array of strings
**Notes:** None

### Vocabulary Representation

| Option | Description | Selected |
|--------|-------------|----------|
| Array of terms/phrases | Simple list of domain terms. | |
| Key-value glossary | Term mapped to meaning. More context but more work. | |
| You decide | Claude picks the best structure. | ✓ |

**User's choice:** You decide
**Notes:** None

### Review Lens Structure

| Option | Description | Selected |
|--------|-------------|----------|
| Array of focus areas | List of strings, each becomes a review angle. | ✓ |
| Object with priorities | Named lens with primary/secondary weights. | |
| Single paragraph | Freeform text. Natural voice but less structured. | |

**User's choice:** Array of focus areas
**Notes:** None

---

## File Organization

### File Layout

| Option | Description | Selected |
|--------|-------------|----------|
| One file per persona | Easy to browse, edit individually. Standard for copy-paste. | ✓ |
| All in one file | Single file, multiple YAML documents. Harder to edit. | |
| Grouped by domain | Subdirectories by role category. Deeper nesting. | |

**User's choice:** One file per persona
**Notes:** None

### Naming Convention

| Option | Description | Selected |
|--------|-------------|----------|
| Role-based kebab-case | general-manager.yaml, wholesale-buyer.yaml. Clear and predictable. | ✓ |
| Name-based | mike-the-gm.yaml. More personal but ties to fictional names. | |
| You decide | Claude picks the convention. | |

**User's choice:** Role-based kebab-case
**Notes:** None

### Directory Location

| Option | Description | Selected |
|--------|-------------|----------|
| Top-level personas/ | Easy to find, visible at root for PM/designers. | ✓ |
| Under src/personas/ | Bundled with source. Cleaner root but harder for non-engineers. | |
| You decide | Claude picks based on distribution constraint. | |

**User's choice:** Top-level personas/
**Notes:** None

---

## Error Message Audience

### Error Tone

| Option | Description | Selected |
|--------|-------------|----------|
| Friendly with field names | Approachable but precise. "Missing required field 'daily_workflow'..." | ✓ |
| Technical/developer-style | Standard Zod output. Familiar to devs, opaque to PMs. | |
| Example-driven | Shows what to add, not just what's wrong. | |

**User's choice:** Friendly with field names
**Notes:** None

### File Path in Errors

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, always include file path | Critical when loading multiple personas. | ✓ |
| Only when loading multiple | Skip for single-file, include for batch. | |
| You decide | Claude picks. | |

**User's choice:** Yes, always include file path
**Notes:** None

---

## Schema Strictness

### Unknown Fields

| Option | Description | Selected |
|--------|-------------|----------|
| Strict — reject unknown fields | Catches typos, enforces consistency. | ✓ |
| Permissive — allow extras | More flexible for custom notes/experiments. | |
| Warn but don't reject | Best of both — catches typos without blocking. | |

**User's choice:** Strict — reject unknown fields
**Notes:** None

### Optional Fields

| Option | Description | Selected |
|--------|-------------|----------|
| All fields required | Ensures complete, consistent personas. | |
| Some optional (pet_peeves, vocabulary) | Lowers bar for first drafts. | |
| You decide | Claude determines essential vs flavor fields. | ✓ |

**User's choice:** You decide
**Notes:** None

### Schema Version

| Option | Description | Selected |
|--------|-------------|----------|
| Yes — add schema_version field | Allows future schema changes to coexist. | ✓ |
| No — keep it simple | Cross that bridge when schema actually changes. | |
| You decide | Claude picks based on migration risk. | |

**User's choice:** Yes — add schema_version field
**Notes:** None

---

## Sample Persona for Testing

| Option | Description | Selected |
|--------|-------------|----------|
| Yes — one realistic example | Complete persona with real-ish data. Proves schema works. | ✓ |
| Yes — minimal fixture only | Test fixture in test/, just enough to exercise validator. | |
| No — schema only | Actual persona files come in Phase 3. | |

**User's choice:** Yes — one realistic example
**Notes:** Serves as template for Phase 3 persona authoring

---

## Claude's Discretion

- Vocabulary structure (array vs glossary)
- Which fields are optional vs required
- Loader API surface (single file, directory, or both)
- Project scaffolding scope (full foundation vs minimal)

## Deferred Ideas

None — discussion stayed within phase scope
