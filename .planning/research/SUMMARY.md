# Project Research Summary

**Project:** Agent Personas
**Domain:** Persona-powered UX review tool (automotive/dealership industry)
**Researched:** 2026-04-08
**Confidence:** MEDIUM

## Executive Summary

Agent Personas is a CLI + portable-file tool that lets product and design teams at ACV Auctions run UI reviews through the lens of dealership and auction industry personas. The architecture is straightforward: YAML persona files as the data layer, a fan-out/fan-in orchestration pattern for multi-persona reviews, and dual distribution (npm/npx + copy-paste standalone files).

The recommended approach is minimal dependencies (4 runtime packages), no orchestration frameworks, and a strict separation between persona data and execution code. The YAML files and prompt templates must be fully standalone — usable without the CLI — because copy-paste portability into any AI workspace is a first-class requirement.

The primary risks are persona homogenization (all personas producing identical generic UX feedback), hallucinated domain details that erode trust, and dual-distribution drift where npm and standalone files diverge. All three are preventable with upfront schema design and prompt engineering discipline.

## Key Findings

### Recommended Stack

The entire runtime is 4 dependencies: `commander` (CLI), `js-yaml` (YAML parsing), `zod` (schema validation), `@anthropic-ai/sdk` (LLM calls). TypeScript for type safety, `tsup` for bundling. No LLM orchestration frameworks — the review workflow is simple enough to own directly.

**Core technologies:**
- **commander** ^12.x: CLI framework — industry standard, minimal, stable
- **js-yaml** ^4.x: YAML parsing — spec-compliant, no dependencies
- **zod** ^3.x: Schema validation — TypeScript-first, schema doubles as type definition
- **@anthropic-ai/sdk**: Claude API client — MVP platform, abstracted behind thin interface for portability

### Expected Features

**Must have (table stakes):**
- Persona YAML profiles with structured attributes (role, goals, workflow, pain points, vocabulary, tech comfort)
- Multi-persona selection per review (2-4 personas)
- Screenshot + context notes input
- Per-persona structured feedback (good/bad/ugly)
- Consolidated cross-persona report (markdown)
- Actionable recommendations per finding
- 8-12 personas covering dealership + auction roles

**Should have (differentiators):**
- Domain-tuned vocabulary per persona (dealer language, not UX jargon)
- Tech comfort calibration (different personas react differently to UI complexity)
- Product-line awareness (personas tagged to ACV Auctions, MAX, Capital, Transport)
- Structured JSON/YAML output alongside markdown
- Cross-persona conflict surfacing (when personas disagree)
- npx zero-install distribution

**Defer (v2+):**
- Cross-persona conflict surfacing (needs good base output first)
- Review session metadata / audit trail
- Downstream automation (Jira ticket creation)
- `--brief` mode for executive summary only

### Architecture Approach

Four clean layers: Data (persona YAML + loader), Review Engine (prompt builder + orchestrator + image handler), Output (synthesizer + renderers), Distribution (CLI + npm + standalone files). Fan-out/fan-in orchestration — each persona runs as an independent LLM call, results collected and synthesized.

**Major components:**
1. **Persona Loader** — reads/validates YAML, filters by product-line tag
2. **Prompt Builder** — constructs system + user prompts from persona data + screenshots + context
3. **Orchestrator** — fans out N persona calls in parallel, collects results
4. **Report Synthesizer** — aggregates per-persona findings, surfaces cross-persona themes
5. **Output Renderers** — markdown + JSON formatters (pure functions)
6. **AI Client** — thin abstraction over LLM API (Claude for MVP, swappable)
7. **CLI Entrypoint** — arg parsing, routes to engine

### Critical Pitfalls

1. **Persona homogenization** — All personas sound identical. Prevention: encode constraints/blockers in YAML, not just identity. Write divergence tests. Force persona-specific vocabulary in prompts.
2. **Hallucinated domain details** — Personas invent ACV-specific facts. Prevention: add `knowledge_scope` field, frame output as perspective not fact, include confidence caveat in every report.
3. **Dual-distribution drift** — npm and standalone files diverge. Prevention: YAML is the single source of truth, CLI loads at runtime (never embeds), version field in each persona file.
4. **Report length nobody reads** — 4 personas x thorough feedback = 3,000+ words. Prevention: design report schema first (cap issues per persona), lead with executive summary, enforce structured output.
5. **Screenshot passthrough failure** — CLI passes file path string instead of actual image data. Prevention: verify image round-trip in first prototype with a distinctive test image.

## Implications for Roadmap

### Phase 1: Persona Data Foundation
**Rationale:** Everything depends on the YAML schema. Prompt quality, review differentiation, and portability all flow from getting the data model right.
**Delivers:** YAML schema definition, zod validation, persona loader, 2-3 sample personas
**Addresses:** Table stakes (persona profiles), pitfall prevention (homogenization via constraint fields)
**Avoids:** Pitfall 1 (homogenization) by encoding constraints into schema from start

### Phase 2: Prompt Engineering + Image Handling
**Rationale:** Prompts can be built and tested before any API calls. Validating prompt quality early prevents downstream waste.
**Delivers:** System prompt template, user message template, image handler (base64 encoding), prompt output inspection
**Addresses:** Per-persona structured feedback, screenshot input
**Avoids:** Pitfall 8 (screenshot passthrough) by verifying image round-trip

### Phase 3: Review Engine (AI Integration + Orchestration)
**Rationale:** With schema and prompts validated, add the AI client and fan-out orchestration.
**Delivers:** AI client abstraction, Claude implementation, orchestrator (parallel calls), result normalization
**Addresses:** Multi-persona review sessions
**Avoids:** Pitfall 13 (API coupling) by using adapter pattern

### Phase 4: Report Synthesis + Output
**Rationale:** Pure functions that transform results into reports. Can be developed with fixture data in parallel with Phase 3.
**Delivers:** Report synthesizer, markdown renderer, JSON exporter, executive summary
**Addresses:** Consolidated reports, structured JSON output, actionable recommendations
**Avoids:** Pitfall 6 (report length) by designing schema with caps first

### Phase 5: Persona Library (Full 8-12 Personas)
**Rationale:** Requires the full pipeline to be working so personas can be validated against real output.
**Delivers:** 8-12 domain-specific persona YAML files with full depth
**Addresses:** Persona coverage for all major dealership + auction roles
**Avoids:** Pitfall 5 (staleness) by including review dates, Pitfall 10 (jargon mismatch) by dealer-facing review

### Phase 6: CLI + Distribution
**Rationale:** Integration layer — wraps everything into a usable tool.
**Delivers:** CLI entrypoint (commander), arg parsing, error handling, npx support
**Addresses:** npx zero-install distribution
**Avoids:** Pitfall 7 (cold start) by keeping dependencies minimal

### Phase 7: Portable Standalone Files
**Rationale:** Extract and document the copy-paste workflow for non-CLI usage.
**Delivers:** Standalone prompt templates, usage documentation, examples
**Addresses:** Portable format for any AI workspace
**Avoids:** Pitfall 3 (distribution drift) by using same source files

### Phase 8: Packaging + Publishing
**Rationale:** Final polish — npm publish, README, examples, CI validation.
**Delivers:** Published npm package, documentation, example outputs
**Addresses:** npm distribution requirement

### Phase Ordering Rationale

- Schema before personas: the data contract must be stable before writing 8-12 persona files
- Prompts before API calls: inspect and validate prompt construction without spending tokens
- AI integration before output: need real results to test synthesis and rendering
- Personas after pipeline: validate each persona against actual review output, not just schema correctness
- CLI after everything: it's a thin wrapper; building it early creates integration churn

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 2:** Prompt engineering patterns for persona differentiation — needs experimentation
- **Phase 3:** Claude vision API current message format and rate limits
- **Phase 5:** ACV-specific dealership role details for authentic personas

Phases with standard patterns (skip research-phase):
- **Phase 6:** CLI with commander — well-documented, established patterns
- **Phase 8:** npm packaging — stable, well-documented conventions

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Minimal, well-established libraries; verify versions at npmjs.com |
| Features | MEDIUM | Domain-specific feature prioritization needs user validation |
| Architecture | HIGH | Standard CLI + fan-out/fan-in pattern |
| Pitfalls | MEDIUM | Based on analogous systems; ACV-specific risks need internal validation |

**Overall confidence:** MEDIUM

### Gaps to Address

- **Anthropic SDK version**: Verify current version before pinning in package.json
- **Claude vision API format**: Confirm base64 encoding pattern against current docs
- **Persona authenticity**: Draft personas need review by someone with direct dealer experience
- **Token economics**: Benchmark actual cost per 4-persona review before scaling adoption
- **Claude Code integration pattern**: Verify slash command or MCP tool approach for MVP runtime

## Sources

### Primary (HIGH confidence)
- Project context: `.planning/PROJECT.md`
- Architecture patterns: established CLI + multi-agent orchestration conventions

### Secondary (MEDIUM confidence)
- Stack recommendations: training data knowledge of npm ecosystem (verify versions)
- Feature landscape: domain expertise in persona-based design and dealership software

### Tertiary (LOW confidence)
- API-specific details: Claude vision API format, SDK versions — verify against current docs

---
*Research completed: 2026-04-08*
*Ready for roadmap: yes*
