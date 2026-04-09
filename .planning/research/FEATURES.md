# Feature Landscape

**Domain:** Persona-powered UX review tool (dealership/auction industry)
**Project:** Agent Personas — ACV Auctions
**Researched:** 2026-04-08
**Confidence:** MEDIUM (no web search access; based on domain expertise and project context)

---

## Table Stakes

Features that users expect from any persona-based UX review tool. Missing these means the product doesn't feel like a review tool at all.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Persona profiles with structured attributes | Without structured roles/goals/pain points, feedback is generic AI noise, not persona-specific insight | Med | YAML with role, goals, daily workflow, tech comfort, pain points, vocabulary, pet peeves |
| Multi-persona selection per review | Users need to compare across roles; single-persona output is just a chatbot | Low | 2–4 personas per session is the practical range; UI overhead increases beyond 4 |
| Screenshot input support | Review tools live or die on being able to see what's being reviewed; text-only is inadequate for UI feedback | Low | Pass as file path or base64; Claude Code handles multimodal natively |
| Context notes input | Screenshots without context produce hallucinated assumptions; reviewers need to know what the feature is supposed to do | Low | Free-form markdown or structured fields (feature name, user action, what success looks like) |
| Per-persona structured feedback | Each persona must produce differentiated, attributable output; combined output loses the persona signal | Med | "Good / Bad / Ugly" or similar tripartite structure per persona |
| Consolidated cross-persona report | Teams need a synthesis, not just 4 separate walls of text | Med | Themes, conflicts, prioritized recommendations |
| Human-readable output (Markdown) | PMs and designers paste this into Confluence, Jira comments, Slack — must be legible as plain text | Low | Standard Markdown; no proprietary formatting |
| Actionable recommendations | Vague "this is confusing" feedback has no value; output must suggest what to change | Med | Each finding paired with a concrete suggestion |
| Persona coverage of primary user roles | For ACV: GM, sales manager, appraiser, finance manager, wholesale buyer, transport coordinator at minimum | High | 8–12 personas; research required per persona to feel authentic |
| Repeatable workflow | Same persona, same screenshot → consistent output quality; not a coin flip | Med | Prompt engineering discipline; temperature settings matter |

---

## Differentiators

Features that set this tool apart from generic AI UX review or a raw ChatGPT prompt. Not expected, but high value when present.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Domain-tuned vocabulary per persona | Dealership personas use dealer-specific language (pack, floorplan, turn rate, recon); generic personas sound like UX consultants, not GMs | High | Vocabulary section in each YAML; prompts must instruct AI to use it |
| Product-line awareness | Personas tagged to ACV Auctions vs ACV MAX vs Capital vs Transport; prevents a transport coordinator from reviewing a lending UI as if it's their tool | Med | Tags in YAML; selection UI filters by product line |
| Tech comfort calibration | A GM with low tech comfort reacts to UI density differently than a data-savvy wholesale buyer; this is the core signal most generic tools miss | High | Numeric scale + narrative description; prompt instructs AI to modulate jargon and frustration accordingly |
| Structured JSON/YAML output alongside Markdown | Enables downstream automation: Jira ticket creation, aggregation scripts, diff between review versions | Med | Parallel output modes; same content, two formats |
| Portable persona format (copy-paste into any AI) | A persona YAML + system prompt works in Claude, ChatGPT, Cursor, Gemini — no vendor lock-in | Low | Design constraint, not a feature to build; emerges from YAML choice |
| npx zero-install distribution | A PM can run `npx agent-personas review` from any repo without installing a global tool | Med | Standard npm package; shebang CLI entry point |
| Version-controlled persona library | Personas live in git; teams can PR changes, track drift, see when a persona last changed | Low | Emerges from YAML-in-repo; document the convention |
| Cross-persona conflict surfacing | When Persona A loves what Persona B hates, this is a design tension that needs explicit attention — most tools just list findings | Med | Post-processing step: compare findings for contradictions |
| Workflow context in persona (not just role) | "I spend Tuesday mornings doing inventory appraisals on a tablet in the lot" is richer than "appraiser"; workflow context produces more specific feedback | High | Daily workflow section in YAML; distinguishes this from generic user personas |
| Review session metadata | Record which personas reviewed which screenshot at what date; builds an audit trail for design decisions | Low | Frontmatter in Markdown output |

---

## Anti-Features

Things to deliberately NOT build. Each of these seems like a good idea until you examine the cost vs. value.

| Anti-Feature | Why Avoid | What to Do Instead |
|--------------|-----------|-------------------|
| Persona customization UI | Building a GUI for editing personas is a product in itself; the audience (PMs, designers) can edit YAML in VS Code or any text editor | Ship YAML files with good comments; document the schema |
| Real-time collaborative review sessions | Async is sufficient and far simpler; live collaboration requires websockets, sessions, conflict resolution | Make the output shareable (Markdown file, Slack paste) |
| Automated screenshot capture (browser extension, Figma plugin) | Scope creep; capture quality varies wildly; users already know how to take screenshots | Accept any image file; let users provide what they have |
| Sentiment dashboards / analytics | Aggregating review scores over time sounds valuable; it isn't until you have 50+ reviews and consistent rubrics | Store structured output so analytics can be added later without a rebuild |
| Non-ACV-domain personas | "Generic UX personas" are already available everywhere; the value is in domain specificity | Keep persona library tightly scoped to dealership/auction roles |
| Integration with specific design tools (Figma, Sketch, Jira) | Each integration is a maintenance burden; tool APIs change | Output Markdown/JSON that users paste or import manually; document how |
| AI model selection UI | Exposing model choice to PMs introduces complexity and support burden | Pick one model for MVP; make the model a config option for power users |
| Persona "opinions" on brand/aesthetics | Dealership GMs don't have UX opinions on color theory; personas should evaluate workflow and clarity, not visual design | Prompt explicitly limits scope to workflow, information hierarchy, task completion |
| Scoring/rating systems | Numeric scores (7/10 usability) create false precision and anchor discussions on the number, not the finding | Use qualitative categories (Good / Bad / Ugly or similar); recommendations are the deliverable |

---

## Feature Dependencies

```
Persona YAML schema (role, goals, workflow, pain points, vocabulary, tech comfort)
  → Per-persona prompt generation (requires all fields to produce differentiated output)
    → Multi-persona review session (requires N prompts, N outputs)
      → Consolidated cross-persona report (requires all per-persona outputs)
        → Cross-persona conflict surfacing (requires consolidated report)

Screenshot + notes input
  → Per-persona prompt generation (images + context fed to each persona prompt)

Consolidated cross-persona report
  → Structured JSON/YAML output (same content, serialized differently)
    → Downstream automation (Jira, etc.) [future, not MVP]

Product-line tags on personas
  → Persona selection filtered by product line (UX improvement; not required for core workflow)

npx distribution
  → CLI workflow (wraps the core persona + screenshot + report pipeline)
    → Zero-install usage (requires npm package infrastructure)
```

---

## MVP Recommendation

Prioritize in this order:

1. **YAML persona schema** — The foundation. Get this right before building anything else. All other features depend on it.
2. **Per-persona review prompt** — The core interaction. One screenshot + notes + one persona YAML → structured feedback. Prove the output quality here.
3. **Multi-persona session** — Run 2–4 personas against the same input, collect outputs.
4. **Consolidated Markdown report** — Synthesize per-persona output into a single shareable document.
5. **Structured JSON output** — Parallel to Markdown; enables downstream use without a rewrite.
6. **Persona library (8–12 personas)** — Requires research depth; domain accuracy is the differentiator.
7. **npx CLI** — Distribution; makes the tool usable without technical setup.

**Defer (post-MVP):**
- Cross-persona conflict surfacing (valuable but requires good output first to surface conflicts from)
- Product-line filtering (useful polish; not needed if personas are named clearly)
- Review session metadata / audit trail (good practice; not required for adoption)
- Downstream automation (Jira ticket creation, etc.)

---

## Domain-Specific Feature Notes

### Dealership Role Coverage

The persona library must cover the roles that actually interact with ACV products. Missing a key role means that segment's feedback is a blind spot.

| Role | Primary ACV Product | Why Needed |
|------|---------------------|------------|
| General Manager (GM) | ACV MAX, Capital | Approval authority; sees aggregate reports; lower hands-on frequency |
| Used Car Sales Manager | ACV Auctions, ACV MAX | Daily auction buyer; high urgency; speed-sensitive |
| Appraiser | ACV MAX (appraisals) | Mobile-heavy workflow; tablet in the lot; time-pressured |
| Finance Manager (F&I) | ACV Capital | Lending workflows; compliance-aware; form-heavy UIs |
| BDC / Internet Sales | ACV MAX | CRM-adjacent; lead management |
| Wholesale Buyer (independent dealer) | ACV Auctions | Power user; high volume; speed-sensitive; different from franchise dealer |
| Auction Lane Manager | ACV Auctions (seller side) | Runs physical lanes; uses ACV for remote bids |
| Transport Coordinator | ACV Transportation | Logistics tracking; dispatch; status updates |

### Vocabulary Discipline

Personas must use dealer vocabulary consistently. Generic UX feedback that says "the navigation is confusing" is table stakes. A differentiated persona says "I need to see what's in recon before I can price the unit — I can't find that from the appraisal screen." The vocabulary section in YAML should capture:

- Domain terms the persona uses (floorplan, pack, turn rate, recon, units, books, lot)
- Terms the persona does NOT use (UX jargon like "affordance," "information hierarchy")
- Emotional register (GM: executive frustration / "this costs me time"; appraiser: physical impatience / "I can't do this on my phone in the rain")

### Tech Comfort Calibration

This is the single most important differentiator from generic AI feedback. It must produce meaningfully different outputs:

- **Low tech comfort** (many GMs, older sales managers): Reacts to information density, unfamiliar icons, non-obvious flows. Frustration is "I don't know what to click."
- **Medium tech comfort** (most dealership staff): Familiar with software but not power users. Frustration is "why does this take so many steps?"
- **High tech comfort** (wholesale buyers, BDC): Wants shortcuts, keyboard nav, density. Frustration is "this is designed for people who've never done this before."

---

## Sources

- Project context: `/Users/cdunbar/Repos/agent-personas/.planning/PROJECT.md`
- Domain expertise: Dealership software industry patterns, persona-based design research methodology
- Confidence: MEDIUM — no external sources verified due to tool access restrictions; findings based on domain knowledge and project requirements analysis
