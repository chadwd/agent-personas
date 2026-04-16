# Roadmap: Agent Personas

## Overview

From YAML schema to a working UX review tool: establish the persona data model and validation layer, build out the full library of 8-12 domain-specific personas, construct the prompt engineering and image input pipeline, wire up the AI orchestration layer, synthesize findings into readable reports, and deliver the tool as both a Claude Code–native workflow and a set of portable standalone files any team member can copy into any AI workspace.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [x] **Phase 1: Persona Schema & Validation** - Define the YAML data contract and validation layer that everything else depends on (completed 2026-04-16)
- [ ] **Phase 2: Persona Attributes** - Add product-line tagging, tech comfort calibration, and domain vocabulary to the schema
- [ ] **Phase 3: Persona Library** - Write all 8-12 domain-specific persona YAML files with full depth
- [ ] **Phase 4: Prompt Engineering** - Build system and user prompt templates that produce differentiated per-persona feedback
- [ ] **Phase 5: Image Handling & Input** - Implement screenshot ingestion and base64 encoding for vision input
- [ ] **Phase 6: Persona Selection Workflow** - Build the session setup mechanism for selecting 2-4 personas per review
- [ ] **Phase 7: Review Engine** - Wire up the AI client abstraction and fan-out orchestrator for parallel persona calls
- [ ] **Phase 8: Report Synthesis & Output** - Generate consolidated markdown reports, executive summaries, and JSON exports
- [ ] **Phase 9: Portable Standalone Files** - Extract and document the copy-paste workflow for non-CLI usage in any AI workspace

## Phase Details

### Phase 1: Persona Schema & Validation
**Goal**: The YAML data contract exists, is validated, and personas can be loaded programmatically
**Depends on**: Nothing (first phase)
**Requirements**: PERS-01, PERS-02
**Success Criteria** (what must be TRUE):
  1. A persona YAML file with all required fields (role, goals, daily_workflow, pain_points, vocabulary, tech_comfort, pet_peeves, review_lens) loads without error
  2. A persona YAML missing a required field produces a clear, field-level error message (not a stack trace)
  3. A persona YAML with an invalid field type is caught at load time with an actionable message
  4. The persona loader returns a typed TypeScript object, not a raw JS object
**Plans**: 2 plans
Plans:
- [x] 01-01-PLAN.md — Project scaffolding (package.json, tsconfig.json, jest.config.ts, test stubs)
- [x] 01-02-PLAN.md — Schema + loader implementation (src/schema.ts, src/errors.ts, src/loader.ts, personas/general-manager.yaml)

### Phase 2: Persona Attributes
**Goal**: Each persona carries product-line tags, a tech comfort level, and enforces domain vocabulary — and these attributes produce meaningfully different outputs
**Depends on**: Phase 1
**Requirements**: PERS-03, PERS-04, PERS-06
**Success Criteria** (what must be TRUE):
  1. Each persona YAML has a `product_lines` field listing at least one of: ACV Auctions, ACV MAX, Capital, Transport
  2. Tech comfort (low/medium/high) is a validated enum field on every persona
  3. Each persona has a `vocabulary` section with dealer-facing terms — no generic UX jargon
  4. Personas with different tech comfort levels have structurally different review_lens entries that would produce different feedback on the same UI
**Plans**: TBD

### Phase 3: Persona Library
**Goal**: 8-12 fully realized persona YAML files exist covering all major dealership staff and auction-side roles
**Depends on**: Phase 2
**Requirements**: PERS-05
**Success Criteria** (what must be TRUE):
  1. At least 8 persona files exist in the personas/ directory, each passing schema validation
  2. Dealership roles covered include at minimum: GM, sales manager, appraiser, finance manager
  3. Auction-side roles covered include at minimum: wholesale buyer, seller/transport coordinator
  4. Each persona's vocabulary and pain_points sections use authentic dealer/auction language, not generic UX terms
  5. Running the loader against all persona files produces zero validation errors
**Plans**: TBD

### Phase 4: Prompt Engineering
**Goal**: Prompt templates exist that produce structured, differentiated feedback per persona — verifiable without making API calls
**Depends on**: Phase 2
**Requirements**: REVW-02, REVW-04
**Success Criteria** (what must be TRUE):
  1. A system prompt template can be rendered for any persona, producing a prompt that includes that persona's role, goals, vocabulary, and tech comfort
  2. A user message template accepts context notes and produces a structured review request in good/bad/ugly format with severity
  3. Two personas with different tech comfort levels produce visibly different rendered system prompts
  4. Prompt output can be inspected without making an API call (dry-run or print mode)
**Plans**: TBD

### Phase 5: Image Handling & Input
**Goal**: Screenshot files can be ingested and encoded for use in vision API calls
**Depends on**: Phase 4
**Requirements**: REVW-01
**Success Criteria** (what must be TRUE):
  1. A user can pass a local screenshot file path and it is read, base64-encoded, and included in the API message payload
  2. The round-trip is verifiable: a distinctive test image passed in appears correctly in the constructed message (not as a broken or empty payload)
  3. Unsupported file types (e.g., PDF, SVG) produce a clear error message before any API call is made
  4. Multiple screenshot files can be provided for a single review session
**Plans**: TBD

### Phase 6: Persona Selection Workflow
**Goal**: A user can select 2-4 personas for a review session and the system validates and confirms the selection
**Depends on**: Phase 3
**Requirements**: REVW-03
**Success Criteria** (what must be TRUE):
  1. A user can list available personas and see each persona's name, role, and product-line tags
  2. A user can select 2-4 personas by name or ID for a review session
  3. Selecting fewer than 2 or more than 4 personas produces a clear error with the allowed range
  4. The confirmed selection is echoed back before any review begins
**Plans**: TBD

### Phase 7: Review Engine
**Goal**: The full review pipeline runs end-to-end — selected personas each produce structured feedback via parallel AI calls within Claude Code
**Depends on**: Phase 5, Phase 6
**Requirements**: DIST-01
**Success Criteria** (what must be TRUE):
  1. A review session with 3 selected personas produces 3 distinct feedback objects, one per persona
  2. Persona calls run in parallel (not sequentially) — verifiable by timing or log output
  3. The AI client is accessed through a thin abstraction layer, not called directly inline throughout the codebase
  4. A failed API call for one persona does not abort the other persona reviews; it surfaces an error for that persona only
  5. The tool is usable within Claude Code as a slash command or MCP tool
**Plans**: TBD

### Phase 8: Report Synthesis & Output
**Goal**: Per-persona feedback is synthesized into a consolidated markdown report with executive summary and a structured JSON export
**Depends on**: Phase 7
**Requirements**: OUTP-01, OUTP-02, OUTP-03
**Success Criteria** (what must be TRUE):
  1. A completed review produces a single markdown report with a clearly labeled section per persona
  2. The report opens with an executive summary of 5 or fewer bullets, prioritized by severity
  3. A structured JSON file is produced alongside the markdown, containing the same findings in machine-readable form
  4. Cross-persona themes appear in a synthesis section at the end of the markdown report
  5. The report is readable and appropriately sized — not 3,000+ words for a 4-persona review
**Plans**: TBD
**UI hint**: yes

### Phase 9: Portable Standalone Files
**Goal**: Any team member can copy the persona files and prompt templates into any AI workspace (Claude, ChatGPT, Cursor) and run a review without the CLI
**Depends on**: Phase 4
**Requirements**: DIST-02
**Success Criteria** (what must be TRUE):
  1. A standalone directory exists containing: persona YAML files, system prompt template, user message template, and usage instructions
  2. The usage instructions are written for a non-engineer (PM or designer) who has never used a CLI
  3. A user can open any persona YAML file and read it without tooling — the format is self-explanatory
  4. The standalone files use the same source YAML as the CLI — no divergence between distributions
**Plans**: TBD

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Persona Schema & Validation | 2/2 | Complete   | 2026-04-16 |
| 2. Persona Attributes | 0/TBD | Not started | - |
| 3. Persona Library | 0/TBD | Not started | - |
| 4. Prompt Engineering | 0/TBD | Not started | - |
| 5. Image Handling & Input | 0/TBD | Not started | - |
| 6. Persona Selection Workflow | 0/TBD | Not started | - |
| 7. Review Engine | 0/TBD | Not started | - |
| 8. Report Synthesis & Output | 0/TBD | Not started | - |
| 9. Portable Standalone Files | 0/TBD | Not started | - |
