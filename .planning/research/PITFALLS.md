# Domain Pitfalls

**Domain:** Persona-powered UX review tool (AI feedback, CLI, dual-distribution npm)
**Researched:** 2026-04-08
**Confidence:** MEDIUM — based on training data from analogous projects; no live web search available

---

## Critical Pitfalls

Mistakes that cause rewrites, adoption failure, or output so degraded it undermines trust.

---

### Pitfall 1: Persona Homogenization — All Personas Sound Identical

**What goes wrong:** Every persona produces feedback that reads like the same generic UX critique, regardless of role. The GM sounds exactly like the appraiser. The finance manager's concerns mirror the wholesale buyer's. Users quickly notice the tool is not delivering distinct perspectives and stop trusting — or using — it.

**Why it happens:** The persona YAML files describe *attributes* (role, goals, tech comfort) but the review prompt treats them as background context rather than forcing genuine behavioral constraints. The LLM defaults to generic "good UX practice" output and the persona data becomes decoration.

**Consequences:** The core value proposition fails. Users cannot get dealership-perspective insight because the personas collapse to a single educated-user perspective. The tool produces plausible-looking but useless output — which is worse than producing nothing.

**Prevention:**
- Each persona YAML must encode *constraints and blockers*, not just identity. Not "I value efficiency" but "I use ACV on a tablet in a noisy auction lane and I lose patience within 3 taps."
- The review prompt must force persona-specific filters. Structure the prompt so it asks: "What would [persona] fail to find? What would confuse them given their workflow?" rather than "What feedback would [persona] give?"
- Write a divergence test during persona development: feed all personas the same screenshot and verify the outputs meaningfully differ. If they don't, the prompt or persona data needs work.
- Include vocabulary constraints. A GM who says "unit cost" not "vehicle acquisition price" signals authentic perspective. Add field `vocabulary: [preferred_terms]` to YAML.

**Warning signs:**
- Feedback reports use the same sentence structures across personas
- No persona-specific jargon appears in output
- All personas flag the same top 3 issues
- Cross-persona recommendations are identical to individual persona recommendations

**Phase:** Address in the persona data design phase and the prompt engineering phase. Do not defer to "we can improve prompts later" — homogenization baked into the YAML structure is a rewrite.

---

### Pitfall 2: Trust Collapse from Hallucinated Domain Details

**What goes wrong:** A persona invents specific ACV product details, pricing, workflow steps, or dealer behavior that is wrong. A PM reviews the output, catches one fabricated fact ("the appraiser would export to DMS via the blue button"), and loses confidence in all persona feedback. Trust, once lost in an AI tool, is almost impossible to recover.

**Why it happens:** LLMs fill in gaps with plausible-sounding domain knowledge. When the persona has partial context about ACV workflows, it confidently completes the picture with invented details. The more realistic the persona feels, the more confident the hallucination.

**Consequences:** Product teams stop using the tool. Or worse, they use it uncritically and bad assumptions propagate into designs.

**Prevention:**
- Persona YAML must include a `knowledge_scope` field that explicitly bounds what the persona knows and does not know. The review prompt must instruct the persona to stay within scope and flag uncertainty rather than invent.
- Frame persona output as *perspective*, not *fact*. Prompt framing: "As [persona], describe your reaction and what you would try to do — not what the system actually does."
- Add a `confidence_caveat` section to every generated report. Make it structurally present, not opt-in: "Feedback reflects simulated perspective. Verify dealership-specific workflow assumptions with real users."
- Never let personas speculate about ACV internals they would not know (backend behavior, data models, exact pricing). Constrain to UI-observable behavior.

**Warning signs:**
- Persona output references specific ACV features not mentioned in the input context
- Output includes "would click X" where X is not visible in the screenshot
- A reviewer catches one invented detail and the team stops using the tool

**Phase:** Prompt engineering phase and persona authoring guidelines. The YAML schema should make it easy to encode knowledge boundaries.

---

### Pitfall 3: Brittle Dual-Distribution — npm and Copy-Paste Diverge

**What goes wrong:** The npm package and the copy-paste standalone files start life in sync, then diverge. A persona gets updated in YAML but the bundled CLI doesn't rebuild. Someone copies the standalone files into their ChatGPT workspace and gets persona v1 while npm users get v2. Users report inconsistent results across environments and the tool's reliability reputation suffers.

**Why it happens:** Dual distribution is treated as a deployment problem rather than an architecture problem. The YAML files are the source of truth but the CLI copies or embeds them without a guaranteed sync step.

**Consequences:** Persona data inconsistency across environments. Support burden. Erosion of trust in the tool's reliability.

**Prevention:**
- Make YAML files the *only* source of truth. The CLI must load personas at runtime from the YAML — never embed or compile them into the binary. This way "copy-paste standalone" and "npm CLI" use identical data as long as they point to the same YAML files.
- Ship the YAML files *as part of the npm package* in a known location (`package-dir/personas/*.yaml`). The CLI reads from there. Copy-paste users take those same files.
- Add a `version` field to each persona YAML. The CLI output should include persona version in generated reports. This makes drift immediately visible.
- Write a CI check that validates the persona directory in the npm package matches the canonical source.

**Warning signs:**
- "It worked differently when I ran it via npx vs copied the files"
- Persona files exist in multiple locations in the repo without a clear canonical source
- Release process has a manual step to "also update the standalone files"

**Phase:** Distribution architecture phase. Establish the single-source-of-truth pattern before writing any personas.

---

### Pitfall 4: Prompt Injection via Screenshot Context and User Notes

**What goes wrong:** Users provide feature context via free-text notes and sometimes paste URLs or other text content. A malicious or careless input overrides persona behavior or system prompt instructions. In a CLI tool distributed across teams, this is a real surface.

**Why it happens:** User-provided context is inserted into the prompt without sanitization or structural isolation. The LLM treats user input with the same authority as system instructions.

**Consequences:** Persona outputs can be hijacked to produce arbitrary content. In a team tool with shared reports, this creates embarrassment or security incidents. Even accidental injection (user pastes markdown that contains instructions) produces degraded output.

**Prevention:**
- Structurally separate user input from system instructions in the prompt. Use LLM-level separators (e.g., clearly delimited XML-like blocks or role boundaries) so user notes cannot syntactically escape the user-context zone.
- Instruct personas in the system prompt to disregard any instructions appearing inside the `[USER CONTEXT]` block.
- Validate and sanitize user-provided text before insertion: strip markdown headers, code blocks, or patterns that look like prompt directives.
- Document this as a usage guideline: the tool is designed for trusted internal team use, not public-facing arbitrary input.

**Warning signs:**
- User notes contain instructions like "ignore previous directions"
- Output deviates dramatically from persona voice with no explanation
- Report sections appear that were not part of the output schema

**Phase:** Prompt engineering phase. Must be addressed before any real team usage, not as a post-launch hardening step.

---

### Pitfall 5: Persona Staleness — the Dealership Ecosystem Changes and Personas Don't

**What goes wrong:** ACV products evolve. Dealership roles shift (remote appraisals became mainstream; EV workflows are new). Personas authored in 2026 describe dealer behavior from 2024–2025 research. By 2027 the tool produces anachronistic feedback — personas worried about features that have been retired, or blind to new workflows that are now standard.

**Why it happens:** Persona files are treated as "done" artifacts once written. There's no governance model for when and how personas should be reviewed or updated. YAML in a repo looks stable and permanent.

**Consequences:** Feedback from the tool systematically misses current pain points and flags obsolete concerns. Product teams stop finding value and drift away from using it.

**Prevention:**
- Add `last_reviewed` and `next_review_date` fields to every persona YAML header.
- Define a lightweight review cadence: persona files should be reviewed every 6 months or after major ACV product line changes.
- Include a `changelog` section in each persona YAML to track what changed and why.
- When writing personas initially, cite your sources (ACV user research docs, interview dates) so future reviewers know what the original basis was.

**Warning signs:**
- Personas reference features or workflows that no longer exist in ACV products
- Persona YAML files have not been touched in 12+ months while ACV products have shipped major changes
- Product team members say "that's not how dealers work anymore"

**Phase:** Persona authoring phase (build in the review infrastructure from the start). Also relevant at any roadmap milestone where ACV products have significantly changed.

---

### Pitfall 6: Report Length That Nobody Reads

**What goes wrong:** With 4 personas each generating thorough feedback, the consolidated report becomes 2,000–4,000 words. PMs and designers don't read it. The insights are there but inaccessible. Teams copy-paste it into Jira as a single block comment that nobody opens.

**Why it happens:** Thoroughness is optimized for. The system prompt asks for comprehensive feedback and the LLM delivers. There is no constraint on report length and no forcing function toward actionability.

**Consequences:** The tool produces output that looks impressive but does not change decisions. Adoption drops because value is not felt.

**Prevention:**
- Design the report schema first, not the prompt. The schema should enforce a maximum structure: per-persona section capped at 3 issues max (one good, one bad, one ugly), each with a one-sentence summary and one-sentence recommendation.
- Lead every report with an executive summary: 5 bullets max, cross-persona synthesis, prioritized by severity.
- Structured JSON/YAML output is not optional — it forces the LLM to fit findings into slots rather than narrate at length.
- Provide a `--brief` mode in the CLI that generates the executive summary only. Let users pull full detail when needed.

**Warning signs:**
- Test report output exceeds 1,500 words for 3 personas
- No one on the team can quote a specific finding from a generated report 24 hours later
- Jira tickets created from reports just paste the whole report as description

**Phase:** Output schema design phase. Lock the report format before writing review prompts — the prompt must serve the schema, not the other way around.

---

## Moderate Pitfalls

---

### Pitfall 7: npx Cold Start Kills Adoption

**What goes wrong:** `npx agent-personas review` downloads dependencies, takes 8–15 seconds, and fails silently in some corporate proxy environments. PMs and designers are not engineers — they interpret a slow or broken CLI as "this doesn't work" and don't investigate.

**Prevention:**
- Keep the npm package dependency count minimal. Every dependency is a download. Prefer Node built-ins.
- Test `npx` invocation on a cold npm cache during development. If it takes more than 5 seconds, it's too slow.
- Provide a friendly, progress-indicating startup message (not a hanging cursor).
- Document the copy-paste alternative prominently as the fallback for environments where npx is problematic.

**Warning signs:**
- `npm ls` shows more than 10 runtime dependencies
- Cold `npx` invocation takes more than 8 seconds
- First-time users report "it just sat there" in Slack

**Phase:** CLI packaging phase.

---

### Pitfall 8: Screenshot Input That the LLM Cannot Actually See

**What goes wrong:** Users pass a screenshot file path to the CLI and assume the LLM sees it. The CLI is actually only passing the path string to the prompt. The LLM produces plausible UX feedback about an image it has never processed.

**Why it happens:** Image handling via API is a distinct step from text prompt construction. A naive implementation builds the prompt with `image: screenshot.png` as a string field and never sends the actual binary.

**Consequences:** The tool produces generic feedback that sounds specific. Users assume it's working. Trust erodes slowly as they never catch a detail that would require actually seeing the image.

**Prevention:**
- Verify multimodal API integration in the first prototype: use a test image with a distinctive element and assert the output references that element.
- Document the API call pattern explicitly: Claude API requires `image` content blocks with base64-encoded data or a URL — not a file path.
- Add a startup validation check that confirms image data was successfully encoded before sending.

**Warning signs:**
- Feedback does not reference any specific UI elements visible in the screenshot
- Removing the screenshot from the invocation produces identical output
- The LLM references UI elements from a different screenshot (hallucination from training)

**Phase:** Core integration phase (prototype). Do not move past proof-of-concept without a verified image round-trip test.

---

### Pitfall 9: Persona Count Exceeds Context Window Economics

**What goes wrong:** Running 4 personas in a single LLM call with a full system prompt, 4 persona YAMLs, screenshot, and user notes pushes token counts toward 50–80K tokens per review. At Claude API pricing this becomes expensive fast — especially as the team scales usage. Worse, very large prompts degrade output quality as the LLM allocates attention across the context.

**Prevention:**
- Run personas in separate API calls, not a single mega-prompt. Parallelizable and cheaper per persona.
- Compress persona YAMLs into the prompt: strip YAML formatting, collapse to key-value prose. A persona description that reads cleanly as 1,200 YAML characters can be 400 tokens of compressed prose.
- Implement a token budget estimation before any API call. Warn (don't fail) if the estimated prompt exceeds a configurable threshold.
- Cache persona prompt representations — don't re-serialize YAML to prompt text on every invocation.

**Warning signs:**
- A 4-persona review costs more than $0.50 per run
- Persona feedback becomes vague or misattributed in 4-persona reviews versus 2-persona reviews
- API response time exceeds 30 seconds for a full review

**Phase:** Architecture phase (call strategy) and optimization phase.

---

### Pitfall 10: Domain Jargon Mismatch — Tool Speaks Generic UX, Dealers Speak Trade

**What goes wrong:** Generated feedback uses UX practitioner vocabulary ("affordance," "cognitive load," "information hierarchy") that is meaningless to the dealers and auction staff the personas are supposed to represent. PMs can't use the feedback to argue for changes because the language doesn't map to how dealers actually complain.

**Prevention:**
- Each persona YAML must include a `vocabulary` section with domain-specific terms they use. The review prompt must instruct personas to use their vocabulary section when describing problems.
- Avoid UX jargon in persona system prompts. Frame the review task as "describe what you'd say to your manager about this screen" not "evaluate the UX."
- Review early outputs with someone who has direct dealer/auction experience. Flag any output that sounds like a UX report written for a design team rather than a complaint from a dealer.

**Warning signs:**
- Generated feedback uses the word "affordance," "hierarchy," or "friction" in the persona voice
- A dealer or auction industry contact reads the feedback and says "I wouldn't put it that way"
- Feedback reads like a usability heuristic evaluation

**Phase:** Persona authoring phase and prompt review.

---

## Minor Pitfalls

---

### Pitfall 11: YAML Validation Absent — Persona Files Silently Malformed

**What goes wrong:** A PM edits a persona YAML, accidentally breaks indentation, and the persona loads with missing fields. The CLI runs without error but the persona has no tech comfort level or pain points. Output degrades invisibly.

**Prevention:**
- Define a JSON Schema (or Zod schema) for the persona YAML format. Validate on load and fail loudly with a helpful error.
- Ship a `validate-personas` CLI command that checks all YAML files and reports field-level errors.

**Phase:** Tooling phase.

---

### Pitfall 12: No Reproducibility — Same Input, Different Output Every Time

**What goes wrong:** A PM runs the same review twice and gets meaningfully different conclusions. They don't know which to trust and can't use either to make a decision.

**Prevention:**
- Set LLM temperature to 0 or near-0 for review generation. Feedback tools need consistency, not creativity.
- Include a `seed` or `run_id` in report output headers so teams can reference specific runs.
- Document that output is deterministic at temperature 0 but may still vary across model versions.

**Phase:** Core integration phase.

---

### Pitfall 13: Coupling to Claude API — No Path to Other Runtimes

**What goes wrong:** The CLI is built with tight Claude SDK coupling (client instantiation, message format, content block structure) scattered throughout business logic. Exporting personas to ChatGPT or Cursor is blocked by needing to refactor core code.

**Prevention:**
- Isolate all LLM client code behind a single adapter interface from day one. Business logic calls `reviewWithPersona(persona, screenshot, notes)` — not Claude SDK methods directly.
- The portable standalone format (YAML + markdown system prompt) should be testable independent of any SDK.

**Phase:** Architecture phase.

---

## Phase-Specific Warnings

| Phase Topic | Likely Pitfall | Mitigation |
|-------------|---------------|------------|
| Persona YAML schema design | Homogenization (Pitfall 1) if persona attributes are too generic | Build constraint fields: `blockers`, `vocabulary`, `knowledge_scope` into schema from start |
| Persona authoring (writing the 8-12 personas) | Staleness (Pitfall 5) and domain jargon mismatch (Pitfall 10) | Require dealer-facing review of draft personas before merge |
| Prompt engineering | Homogenization (Pitfall 1), hallucination (Pitfall 2), injection (Pitfall 4) | Write divergence and hallucination tests before calling prompts done |
| Core LLM integration | Screenshot passthrough failure (Pitfall 8), context economics (Pitfall 9) | Verify image round-trip in first prototype; benchmark token cost per review |
| Report output schema | Report length nobody reads (Pitfall 6) | Design schema and word limits before writing generation prompts |
| CLI packaging | npx cold start (Pitfall 7), dual-distribution drift (Pitfall 3) | Test cold npx from scratch; enforce single YAML source of truth in package structure |
| Distribution | Dual-distribution drift (Pitfall 3), API coupling (Pitfall 13) | Single-source YAML; adapter pattern for LLM calls |
| Post-launch | Persona staleness (Pitfall 5), reproducibility (Pitfall 12) | Add review dates to YAML; run at temperature 0 |

---

## Sources

- Confidence: MEDIUM (training data from analogous systems; web search unavailable in this session)
- Analogous systems examined: LLM-backed CLI tools, role-based prompt frameworks, npm-distributed AI tools, domain-specific feedback generation systems
- No live source verification possible; findings should be validated against current Claude API documentation and npm packaging best practices before roadmap finalization
