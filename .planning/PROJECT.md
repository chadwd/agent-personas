# Agent Personas

## What This Is

A persona-powered UX review tool for ACV Auctions. It provides a curated database of dealership and auction industry personas (stored as YAML) that can review product interfaces from real-user perspectives. Product and design teams select relevant personas, feed in screenshots and context about a feature, and receive consolidated UX feedback reports — both human-readable and machine-parseable.

## Core Value

Product teams get authentic dealership-perspective UX feedback on any ACV interface without needing to schedule user research sessions.

## Requirements

### Validated

- [x] YAML-based persona profiles with full depth (role, goals, daily workflow, tech comfort, pain points, vocabulary, pet peeves) — Validated in Phase 01: persona-schema-validation

### Active

- [ ] YAML-based persona profiles with full depth (role, goals, daily workflow, tech comfort, pain points, vocabulary, pet peeves)
- [ ] 8-12 personas covering dealership staff roles (GM, sales manager, appraiser, finance manager, etc.) and auction-side roles (wholesale buyer, seller, transport coordinator)
- [ ] Persona selection — users pick 2-4 relevant personas per review based on feature context
- [ ] Screenshot + notes input — users provide UI screenshots and describe what the feature does
- [ ] Per-persona UX review — each selected persona evaluates the UI from their perspective (good, bad, ugly)
- [ ] Consolidated UX report — markdown report with per-persona findings and cross-persona recommendations
- [ ] Structured output — JSON/YAML findings alongside human-readable report for downstream tooling (e.g., Jira tickets)
- [ ] Product-line awareness — personas tagged by product relevance (ACV Auctions, ACV MAX, Capital, Transport)
- [ ] Claude Code MVP — works as a tool/prompt within Claude Code
- [ ] Portable format — persona files can be copied into any AI workspace (Claude, ChatGPT, Cursor, etc.)
- [ ] NPM/npx distribution — installable package or zero-install CLI for use in any repo

### Out of Scope

- Real-time collaborative review sessions — async tool, not live collaboration
- Automated screenshot capture — users provide screenshots manually
- Integration with specific design tools (Figma, Sketch) — input is screenshots and text
- Persona customization UI — personas are maintained as YAML files, edited directly
- Non-dealership/auction personas — focused on ACV's domain

## Context

ACV Auctions operates a wholesale vehicle marketplace with multiple product lines:
- **ACV Auctions** — wholesale vehicle auction platform
- **ACV MAX** — dealership software suite (inventory management, appraisals, operations)
- **ACV Capital** — lending/financing for dealers
- **ACV Transportation** — vehicle logistics and transport

These products serve distinct roles within dealerships and the auction ecosystem. Each role has different workflows, priorities, technical comfort levels, and frustrations. Product and design teams need to understand these perspectives when building and iterating on features.

The MVP targets Claude Code as the primary runtime. The architecture should make it straightforward to extract persona data and review prompts for use in other AI tools — a persona YAML file and a system prompt should be all someone needs to run a review in any environment.

## Constraints

- **Distribution**: Must work both as an npm/npx package AND as standalone files someone can copy into their workspace
- **AI Platform**: MVP in Claude Code; architecture must not couple to any single AI platform
- **Persona format**: YAML for human readability and easy editing by non-engineers
- **Team**: Primary consumers are product managers and designers, not engineers

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| YAML for persona storage | Human-readable, easy for PMs/designers to edit, version-controllable | Confirmed Phase 01 — js-yaml parses cleanly, Zod validates against typed schema |
| Dual distribution (npm + copy-paste) | Different teams have different workflows; support both without extra work | — Pending |
| Claude Code as MVP platform | Team's primary AI tool today; expand to others later | — Pending |
| 8-12 personas for v1 | Enough to cover major dealership + auction roles without over-engineering | — Pending |
| ESM-first package (`"type": "module"`) | Node 20+ target, tsup bundles ESM+CJS for consumers | Confirmed Phase 01 — jest uses --experimental-vm-modules, ts-jest ESM preset |
| ts-node as devDependency | Jest requires it at runtime to parse jest.config.ts (undocumented peer dep) | Added Phase 01 |
| Zod `.strict()` schema | Rejects unknown fields — catches typos like `goels` at load time (not silently dropped) | Confirmed Phase 01 |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd:transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd:complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-04-16 after Phase 01 completion*
