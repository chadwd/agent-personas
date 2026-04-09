# Architecture Patterns: Persona-Powered UX Review Tool

**Domain:** Multi-persona AI review CLI with YAML data layer and dual distribution
**Researched:** 2026-04-08
**Confidence:** HIGH for structural patterns (well-established), MEDIUM for LLM orchestration specifics

---

## Recommended Architecture

The system has four clean layers with a fan-out/fan-in orchestration pattern at the center:

```
INPUT LAYER
  - Screenshots (file paths or base64)
  - Feature context (text notes)
  - Persona selection (names or product-line tags)

        |
        v

DATA LAYER
  - personas/*.yaml  (persona definitions)
  - Persona loader   (reads, validates, filters by tag)
  - Persona index    (maps names → files, supports tag queries)

        |
        v

REVIEW ENGINE
  - Prompt builder   (assembles system + user prompt per persona)
  - Orchestrator     (fans out N personas → N parallel AI calls)
  - Image handler    (encodes screenshots for vision-capable models)

        |
        v (N parallel streams → collected results)

OUTPUT LAYER
  - Report synthesizer  (per-persona findings + cross-persona themes)
  - Markdown renderer   (human-readable .md report)
  - JSON/YAML exporter  (structured data for downstream tooling)

        |
        v

DISTRIBUTION LAYER (wraps everything)
  - CLI entrypoint     (bin/persona-review → routes args → engine)
  - npm package        (package.json, bin field, published to registry)
  - Standalone exports (extracted persona YAMLs + prompt templates)
```

---

## Component Boundaries

| Component | Responsibility | Inputs | Outputs | Communicates With |
|-----------|---------------|--------|---------|-------------------|
| **Persona Loader** | Read + validate persona YAML files, filter by tag | Directory of YAML files, optional tag filter | Array of parsed persona objects | Orchestrator, CLI |
| **Prompt Builder** | Construct system + user prompts for each persona | Persona object, feature context string, image paths | System prompt string, user message array | Orchestrator |
| **Image Handler** | Encode screenshots into model-compatible format | File paths to images | Base64 or URL references | Prompt Builder |
| **Orchestrator** | Fan out per-persona calls, collect results, manage concurrency | Array of persona prompts, model config | Array of per-persona result objects | Prompt Builder, AI client, Synthesizer |
| **AI Client** | Abstract the LLM call (Claude, OpenAI, etc.) | Prompt, model ID, image payload | Raw LLM response text | Orchestrator |
| **Report Synthesizer** | Aggregate per-persona results, extract cross-persona themes | Array of per-persona results | Structured report object | Output renderers |
| **Markdown Renderer** | Emit human-readable report | Structured report object | `.md` file or stdout | CLI, file system |
| **JSON/YAML Exporter** | Emit machine-readable findings | Structured report object | `.json` or `.yaml` file | CLI, downstream tools |
| **CLI Entrypoint** | Parse args, route to engine, handle errors | argv | Exit code, stdout | All components |

---

## Data Flow

### Happy Path: End-to-End Review

```
1. User invokes CLI:
   npx agent-personas review \
     --personas "gm,sales-manager" \
     --images ./screenshot1.png ./screenshot2.png \
     --context "New appraisal workflow — dealers submit offers before auction"

2. CLI parses args → calls Persona Loader
   Loader reads personas/gm.yaml, personas/sales-manager.yaml
   Returns: [PersonaObject, PersonaObject]

3. CLI calls Image Handler with image paths
   Handler encodes images to base64 (or validates URLs)
   Returns: [ImagePayload, ImagePayload]

4. Orchestrator receives: personas[], imagePayloads[], contextString

5. For each persona (parallel or sequential based on model rate limits):
   a. Prompt Builder constructs:
      - system_prompt: "You are [name], [role]. Your background: [goals, pain points, vocabulary]..."
      - user_message: "Review this UI from your perspective. Context: [notes]. [images]"
   b. Orchestrator sends to AI Client
   c. AI Client calls model → returns raw response text
   d. Orchestrator parses response into PersonaResult object:
      { persona: string, positives: string[], negatives: string[], 
        questions: string[], severity: "low|medium|high", rawText: string }

6. Report Synthesizer receives: PersonaResult[]
   - Groups findings by theme
   - Identifies cross-persona consensus (≥2 personas flag same issue)
   - Ranks issues by severity + recurrence
   - Produces: ReportObject { metadata, perPersona: [], themes: [], recommendations: [] }

7. Markdown Renderer → writes report.md
   JSON Exporter → writes report.json

8. CLI prints summary to stdout, exits 0
```

### Standalone / Copy-Paste Flow (no CLI)

```
User copies personas/gm.yaml content into Claude/ChatGPT
User pastes prompt template from prompts/persona-review.md
User adds their screenshot and context notes
AI evaluates inline — no tool infrastructure needed
```

---

## Persona YAML Schema

Central to the system. Every component that touches personas reads this structure:

```yaml
# personas/gm.yaml
id: gm
name: "General Manager"
short_name: "GM"
product_lines:
  - acv-auctions
  - acv-max
  - acv-capital

profile:
  role: "General Manager"
  experience_years: 15
  tech_comfort: medium  # low | medium | high
  reports_to: "Dealer Principal"
  manages: ["Sales Manager", "Finance Manager", "Service Manager"]

goals:
  - Maximize gross profit per unit
  - Reduce days-to-sale on aged inventory
  - Keep floor plan costs low

daily_workflow:
  - Review overnight auction results at 7am
  - Approve appraisal numbers over $X
  - Monitor sales board throughout day
  - Weekly meeting with Finance on advance rates

pain_points:
  - Too many clicks to get to summary data
  - Reports that require export to make sense of
  - Tools that salespeople won't actually use

vocabulary:
  uses: ["gross", "days supply", "turn", "floor plan", "book", "ACV"]
  avoids: ["UX", "workflow", "friction", "paradigm"]

pet_peeves:
  - Dashboards that show activity without outcomes
  - Login screens with no "remember me"
  - Any flow requiring more than 3 steps for a common task

review_lens: |
  When reviewing this UI, think like someone who has 15 minutes between
  meetings and needs to make a decision. You are impatient with anything
  that doesn't get you to the number you need immediately. You are
  skeptical of new features until they prove they save you time.
```

**Schema decisions:**
- `product_lines` is the tag field for persona selection filtering
- `review_lens` is a free-text field that goes directly into the system prompt — designers can tune persona voice here without touching code
- `vocabulary` drives prompt construction: the AI is instructed to respond in the persona's native language, flagging jargon the persona would never use
- All fields are optional except `id`, `name`, `product_lines` — loader validates and fills defaults

---

## Prompt Construction Pattern

### System Prompt Template

```
You are {{name}}, a {{role}} at a car dealership with {{experience_years}} years of experience.

YOUR BACKGROUND:
{{review_lens}}

YOUR GOALS:
{{goals | bulleted}}

YOUR PAIN POINTS:
{{pain_points | bulleted}}

YOUR LANGUAGE:
You speak like a dealership professional. You use terms like: {{vocabulary.uses | joined}}.
You never use jargon like: {{vocabulary.avoids | joined}}.

REVIEW INSTRUCTIONS:
Review the provided UI screenshot(s) from your perspective. Be specific and direct.
For each screenshot, identify:
1. What works for you (and why, in your words)
2. What frustrates or confuses you (with severity: low/medium/high)
3. Questions you'd have as a real user
4. One thing you'd change immediately if you could

Respond in first person, as yourself. Do not break character.
```

### User Message Template

```
Feature context: {{contextNotes}}

Please review {{imageCount}} screenshot(s) of this interface.
{{images | inline}}
```

### Response Schema (parsed from LLM output)

The orchestrator instructs the model to respond in a structured format:

```
## What Works
[positives as bullet points]

## What Doesn't Work
[negatives, each with severity tag: (LOW) (MEDIUM) (HIGH)]

## My Questions
[questions as bullet points]

## My One Change
[single most important recommendation]
```

This format is reliably parseable with regex without requiring JSON-mode, making it compatible with any LLM.

---

## Multi-Persona Orchestration

### Concurrency Strategy

```
parallel execution (default):
  All N persona calls dispatched concurrently
  Rate limit: configurable (default: 3 concurrent)
  Timeout per persona: 60s default, configurable
  
sequential fallback:
  --sequential flag for debugging or when on free tier
  Useful for Claude Code environment where user controls the session
```

### Claude Code MVP Variant

In Claude Code, there is no programmatic API call — the user interacts directly. The "orchestrator" for MVP is a single composite prompt that either:

1. **Serial inline** — "Review this UI as GM, then as Sales Manager, then as Appraiser" in one prompt, or
2. **Slash command workflow** — `/persona-review gm,sales-manager` triggers a structured Claude Code tool that runs subagents or builds a long multi-section prompt

The architecture separates prompt construction from execution so both modes work from the same prompt templates.

### Result Normalization

Each AI response, regardless of model or format variation, is normalized into:

```typescript
interface PersonaResult {
  personaId: string;
  personaName: string;
  positives: string[];
  negatives: Array<{ text: string; severity: 'low' | 'medium' | 'high' }>;
  questions: string[];
  topRecommendation: string;
  rawText: string;
  model: string;
  duration_ms: number;
}
```

---

## Output Layer Design

### Markdown Report Structure

```markdown
# UX Review: [Feature Name]
**Date:** [date]  
**Personas:** General Manager, Sales Manager, Appraiser  
**Product Line:** ACV MAX  

## Summary
[2-3 sentence synthesized overview]

## Cross-Persona Themes
### Critical (flagged by 2+ personas)
- [theme]

### Moderate
- [theme]

## Per-Persona Findings

### General Manager
**What works:** ...  
**What doesn't:** ...  
**Top recommendation:** ...  

### Sales Manager
...

## Recommended Next Steps
1. [Highest severity finding]
2. [Second finding]
```

### JSON Report Structure

```json
{
  "meta": {
    "feature": "string",
    "date": "ISO8601",
    "productLine": "string",
    "personasReviewed": ["string"]
  },
  "perPersona": [
    {
      "personaId": "gm",
      "personaName": "General Manager",
      "positives": ["string"],
      "negatives": [{ "text": "string", "severity": "high|medium|low" }],
      "questions": ["string"],
      "topRecommendation": "string"
    }
  ],
  "themes": [
    {
      "title": "string",
      "severity": "critical|moderate|minor",
      "mentionedBy": ["gm", "sales-manager"],
      "description": "string"
    }
  ],
  "recommendations": ["string"]
}
```

---

## Distribution Architecture

### npm Package Structure

```
agent-personas/
├── package.json          # bin: { "persona-review": "./bin/cli.js" }
├── bin/
│   └── cli.js            # CLI entrypoint (thin, delegates to src/)
├── src/
│   ├── loader.js         # Persona YAML loader + validator
│   ├── prompt-builder.js # Prompt construction
│   ├── orchestrator.js   # Fan-out logic, concurrency
│   ├── image-handler.js  # Encode/validate images
│   ├── synthesizer.js    # Aggregate results → report object
│   ├── renderers/
│   │   ├── markdown.js
│   │   └── json.js
│   └── ai-client.js      # Thin abstraction over model APIs
├── personas/             # YAML files — the core data asset
│   ├── gm.yaml
│   ├── sales-manager.yaml
│   └── ...
├── prompts/              # Standalone prompt templates
│   ├── persona-review.md # Copy-paste prompt for any AI tool
│   └── system-template.md
└── examples/
    └── sample-review.md  # Example output
```

### Portable / Standalone Mode

The `personas/` and `prompts/` directories are intentionally self-contained — no code dependencies. A PM can:

1. `git clone` the repo and copy `personas/gm.yaml` into a Claude conversation
2. Use `prompts/persona-review.md` as a ready-made prompt template
3. Run a review with zero tooling

This means:
- Persona YAMLs must be human-readable without YAML knowledge (comments, clear labels)
- `prompts/persona-review.md` must be a complete standalone prompt, not a template with code-side variables
- The AI client abstraction must be optional at import level — not required for YAML-only usage

### npx Zero-Install

```bash
npx agent-personas review \
  --personas gm,sales-manager \
  --images screenshot.png \
  --context "New vehicle search filters" \
  --output ./review-output
```

The `npx` entrypoint downloads + runs without a prior `npm install`. This requires `package.json#bin` to point to a self-contained script that installs its own deps at first run, OR the package must bundle all dependencies (`bundledDependencies` in package.json).

---

## Suggested Build Order

Components have these dependencies:

```
1. Persona YAML schema + sample files
   → No dependencies. Start here: defines the data contract everything else reads.

2. Persona Loader
   → Depends on: YAML schema
   → Validates schema, filters by tag, exposes clean objects to engine.

3. Prompt Builder + Image Handler
   → Depends on: Persona Loader output (persona objects), image paths
   → Can be built and tested without a real AI call (inspect prompt output).

4. AI Client (thin abstraction)
   → Depends on: nothing but the chosen SDK
   → Wrap Claude/OpenAI SDK. Defines the interface Orchestrator uses.

5. Orchestrator
   → Depends on: Prompt Builder, AI Client, Persona Loader
   → Fan-out logic, concurrency, result collection.

6. Report Synthesizer
   → Depends on: Orchestrator output (PersonaResult[])
   → Pure function: in → out. Easy to test with fixture data.

7. Output renderers (Markdown + JSON)
   → Depends on: Synthesizer output
   → Also pure functions. Test with fixture report objects.

8. CLI Entrypoint
   → Depends on: all of the above
   → Thin arg parser → routes to engine → prints results.

9. Packaging + distribution
   → Depends on: everything working
   → package.json bin, bundling, npx test.
```

**Build order implication for phasing:**
- Phase 1 should establish the YAML schema and loader — all other phases build on it
- The prompt builder can be developed and tested independently of a working AI call (print the prompt, inspect it)
- The AI client abstraction should be introduced before the orchestrator, not after — it defines the interface
- Output renderers can be developed in parallel with the orchestrator using fixture data
- CLI and packaging come last — they integrate everything else

---

## AI Platform Abstraction

The `ai-client.js` abstraction is the only platform-coupled component. Everything else is platform-neutral.

```
Interface:
  complete({ systemPrompt, userMessage, images[], model, maxTokens }) → string

Implementations:
  ClaudeClient   → Anthropic SDK (messages.create with vision)
  OpenAIClient   → OpenAI SDK (chat.completions.create with vision)
  StubClient     → Returns fixture response (testing + Claude Code MVP)
```

For Claude Code MVP: the StubClient or a manual workflow replaces the AI client entirely — prompts are handed to the user to paste into Claude, not programmatically called.

---

## Anti-Patterns to Avoid

### 1. Coupling Persona Data to Code Logic

**What goes wrong:** Persona attributes are referenced by name in code (`if (persona.id === 'gm') { ... }`)
**Why bad:** Adding/editing personas requires code changes, defeating the YAML-driven design
**Instead:** All persona-specific behavior lives in the YAML. Code reads attributes generically.

### 2. Model-Specific Response Parsing

**What goes wrong:** Parser expects exact Claude response format; breaks when model changes or response varies
**Why bad:** LLMs don't produce perfectly consistent output
**Instead:** Use lenient regex with fallbacks, not strict JSON parsing of freeform LLM output. Instruct the model in the prompt what format to use, then parse defensively.

### 3. Hardcoding Image Paths in Prompt Templates

**What goes wrong:** Prompt template has `screenshot1.png` embedded in it
**Why bad:** Breaks standalone portability — images need to be dynamically referenced
**Instead:** Prompt templates have `{{images}}` placeholder; standalone users know to paste image manually

### 4. Mixing Synthesis Logic into Orchestrator

**What goes wrong:** Orchestrator both runs AI calls AND builds the report object
**Why bad:** Makes both hard to test, and ties report format to execution logic
**Instead:** Orchestrator only collects raw results. Synthesizer is a separate pure function.

### 5. npm-Only Design

**What goes wrong:** All personas bundled inside npm package; users must `npm install` to see them
**Why bad:** PMs and designers who want to copy-paste a persona into ChatGPT are blocked
**Instead:** `personas/` directory is always a flat folder that works without any tooling. npm package includes it but doesn't own it.

---

## Scalability Considerations

| Concern | At 1-2 personas | At 8-12 personas | At 20+ personas |
|---------|----------------|------------------|-----------------|
| LLM concurrency | Single call fine | Parallel (3-5 concurrent) works | Rate limiting required |
| Prompt length | Short, fast | Medium, still fast | Context window management needed |
| Report size | Readable | Still readable with sections | May need summary-only mode |
| Token cost | Negligible | $0.50-$2 per review | Budget guardrails useful |
| Persona maintenance | Easy to edit | Need naming conventions | Index/catalog tooling helps |

For v1 at 8-12 personas, none of these are blocking concerns. Rate limiting with 3 concurrent calls and a timeout is sufficient.

---

## Sources

- Architecture patterns derived from established CLI tool design (commander.js, oclif ecosystem), multi-agent LLM orchestration patterns, and YAML-driven config system patterns
- **Confidence:** HIGH for component decomposition and data flow (standard patterns). MEDIUM for LLM response parsing specifics (model-dependent behavior). HIGH for npm package structure (stable, well-documented).
- No web search was available during this research session. All findings are from training knowledge (cutoff August 2025). Recommend verifying current Anthropic vision API message format before implementation.
