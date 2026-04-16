# Requirements: Agent Personas

**Defined:** 2026-04-09
**Core Value:** Product teams get authentic dealership-perspective UX feedback on any ACV interface without needing to schedule user research sessions.

## v1 Requirements

Requirements for initial release. Each maps to roadmap phases.

### Persona Data

- [x] **PERS-01**: Persona YAML profiles with full attributes (role, goals, daily workflow, pain points, vocabulary, tech comfort, pet peeves, review lens)
- [x] **PERS-02**: Zod schema validation on persona load with helpful field-level error messages
- [ ] **PERS-03**: Product-line tagging on each persona (ACV Auctions, MAX, Capital, Transport)
- [ ] **PERS-04**: Tech comfort calibration (low/medium/high) that produces meaningfully different feedback
- [ ] **PERS-05**: 8-12 persona YAML files covering dealership staff and auction-side roles
- [ ] **PERS-06**: Domain vocabulary enforcement per persona (dealer language, not UX jargon)

### Review Workflow

- [ ] **REVW-01**: User can provide screenshot image files as input for review
- [ ] **REVW-02**: User can provide free-text context notes describing what the feature does
- [ ] **REVW-03**: User can select 2-4 relevant personas for a review session
- [ ] **REVW-04**: Each selected persona produces structured feedback (good/bad/ugly with severity)

### Output & Reports

- [ ] **OUTP-01**: Consolidated markdown report with per-persona sections and cross-persona synthesis
- [ ] **OUTP-02**: Executive summary at top of report (5 bullets max, prioritized by severity)
- [ ] **OUTP-03**: Structured JSON output alongside markdown for downstream tooling

### Distribution

- [ ] **DIST-01**: Works as a tool/prompt within Claude Code (MVP runtime)
- [ ] **DIST-02**: Persona YAML files and prompt templates are standalone — copy-paste into any AI workspace

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### Distribution

- **DIST-03**: npm/npx zero-install CLI for running reviews from terminal
- **DIST-04**: AI client abstraction — swappable LLM provider (not coupled to Claude)

### Output Enhancements

- **OUTP-04**: Cross-persona conflict surfacing (highlight where personas disagree)
- **OUTP-05**: Review session metadata (date, personas used, product line, run ID)
- **OUTP-06**: Brief mode (executive summary only, skip per-persona detail)

### Persona Maintenance

- **PERS-07**: Persona maintenance metadata (last_reviewed, next_review_date, changelog)
- **PERS-08**: Divergence testing (verify personas produce meaningfully different output)

### Workflow Enhancements

- **REVW-05**: Product-line filtering for persona selection (auto-suggest relevant personas)
- **REVW-06**: Token budget estimation before API calls

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Persona customization UI | YAML files are human-editable; a GUI is a separate product |
| Real-time collaborative review sessions | Async is sufficient; live collaboration adds massive complexity |
| Automated screenshot capture | Users provide screenshots manually; capture tooling is out of scope |
| Design tool integrations (Figma, Sketch, Jira) | Output is markdown/JSON that users paste manually |
| Non-ACV-domain personas | Value comes from domain specificity; generic personas exist elsewhere |
| Scoring/rating systems | Numeric scores create false precision; qualitative feedback is the deliverable |
| Sentiment dashboards / analytics | Requires 50+ reviews and consistent rubrics; premature |
| AI model selection UI | Pick one model for MVP; config option for power users later |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| PERS-01 | Phase 1 | Complete |
| PERS-02 | Phase 1 | Complete |
| PERS-03 | Phase 2 | Pending |
| PERS-04 | Phase 2 | Pending |
| PERS-05 | Phase 3 | Pending |
| PERS-06 | Phase 2 | Pending |
| REVW-01 | Phase 5 | Pending |
| REVW-02 | Phase 4 | Pending |
| REVW-03 | Phase 6 | Pending |
| REVW-04 | Phase 4 | Pending |
| OUTP-01 | Phase 8 | Pending |
| OUTP-02 | Phase 8 | Pending |
| OUTP-03 | Phase 8 | Pending |
| DIST-01 | Phase 7 | Pending |
| DIST-02 | Phase 9 | Pending |

**Coverage:**
- v1 requirements: 15 total
- Mapped to phases: 15
- Unmapped: 0

---
*Requirements defined: 2026-04-09*
*Last updated: 2026-04-08 after roadmap creation*
