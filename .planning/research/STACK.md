# Technology Stack

**Project:** Agent Personas — Persona-Powered UX Review Tool
**Researched:** 2026-04-08
**Note:** External verification tools (WebSearch, WebFetch) were unavailable in this session. Recommendations are drawn from well-established ecosystem knowledge with confidence levels reflecting that constraint. Verify versions at npmjs.com before pinning in package.json.

---

## Recommended Stack

### CLI Framework

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| **commander** | ^12.x | CLI argument parsing, subcommands, help text | Industry standard for Node CLI tools. Minimal, no-magic API. `yargs` is more feature-rich but heavier; `oclif` is appropriate for large multi-command CLIs (Heroku-scale), not a focused tool like this. Commander's API is stable, well-typed, and the output format is familiar to developers. |

Confidence: HIGH — Commander has been the dominant choice for focused Node CLI tools for 5+ years and this hasn't changed.

### YAML Handling

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| **js-yaml** | ^4.x | Parse YAML persona files, validate structure | The canonical YAML library for Node. Version 4.x dropped legacy API surface, is spec-compliant, and has no dependencies. Alternatives: `yaml` (eemeli/yaml) is more spec-complete for edge cases but js-yaml is simpler for the use case here (structured persona files, not arbitrary YAML). |

Confidence: HIGH — js-yaml v4 is stable, widely used, no significant alternatives have displaced it.

**Alternative worth noting:** `yaml` (eemeli/yaml) v2.x has full YAML 1.2 spec support and better error messages. If persona authors run into parse errors, switching to `yaml` would give better debugging UX. Not recommended for MVP — js-yaml is simpler to depend on.

### TypeScript Runtime

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| **TypeScript** | ^5.x | Type safety, IDE support for contributors | Persona schema types catch mismatches between YAML structure and the code that consumes it. The team editing personas are PMs/designers; the tool code needs to be maintainable by the engineers supporting them. TS catches schema drift early. |
| **tsx** | ^4.x | Zero-config TypeScript execution for development | Faster than `ts-node` for dev iteration. No tsconfig changes needed for basic use. Production build uses `tsc` to emit JS for the npm package. |

Confidence: MEDIUM — TypeScript for CLI tools is standard; tsx vs ts-node preference is current as of late 2024 but verify tsx's compatibility with Node 20+.

### Image Input Handling

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| **Native Node fs/path** | (built-in) | Read screenshot files from disk, validate extension | No library needed. Accept file paths as CLI args; read with `fs.readFileSync`; base64-encode for API payloads. The tool does NOT process images — it passes them to the LLM API as base64. Adding sharp, jimp, or similar would be premature. |

Confidence: HIGH — Image processing libraries are unnecessary when the LLM handles analysis. Raw file read + base64 encoding is the entire requirement.

**What to validate:** File size limits. Claude's vision API has a per-image size limit (~5MB for base64). Add a pre-flight check that warns if a screenshot exceeds this before sending.

### LLM API Integration

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| **@anthropic-ai/sdk** | ^0.39.x | Claude API client — primary LLM for MVP | Official SDK. Handles streaming, retries, typed responses. The persona review workflow (multi-persona, sequential or parallel calls) maps cleanly to the Messages API with vision support. |
| **Native fetch / node-fetch** | (Node 18+ built-in) | Fallback HTTP for non-Anthropic APIs | For portability to other LLMs (OpenAI, Gemini), use raw HTTP rather than locking in multiple SDKs. Define a thin `LLMClient` interface; the Anthropic SDK implements it for MVP. Other providers can be added without coupling. |

Confidence: HIGH for Anthropic SDK choice. MEDIUM for the abstraction approach — worth validating that the interface stays thin enough to not become a maintenance burden.

**Architecture note:** Do NOT use LangChain, LlamaIndex, or similar orchestration frameworks. They add significant complexity and dependency weight for what is essentially "format a prompt, call an API, parse the response." The persona review loop is simple enough to own directly.

### Report Generation

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| **Native string templates** | (none) | Markdown report generation | Markdown is string concatenation. Template literals in TypeScript are readable, testable, and have no dependencies. Resist the urge to add a template engine (Handlebars, Mustache, nunjucks) — the report format is not complex enough to justify it. |
| **Native JSON.stringify** | (built-in) | JSON structured output | Same rationale. The JSON output is a structured version of the markdown findings. No serialization library needed. |

Confidence: HIGH — Report formats described in PROJECT.md (markdown + JSON) are both straightforward to generate without libraries.

### Package Distribution

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| **npm** | (registry) | Package distribution | Standard. The `bin` field in package.json exposes the CLI as an `npx agent-personas` command. No additional tooling needed. |
| **tsup** | ^8.x | Bundle TypeScript to distributable JS | Produces a single-file CJS/ESM build suitable for npm publish. Faster than raw `tsc` for bundling. Ensures `npx` users get a self-contained binary without needing to install TS. |

Confidence: MEDIUM — tsup is widely used for this pattern but verify against esbuild-based alternatives. The key requirement is that `npx agent-personas` works without the user having TypeScript installed.

### Schema Validation

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| **zod** | ^3.x | Validate parsed YAML against persona schema | After js-yaml parses YAML to a plain object, zod validates it matches the expected PersonaProfile shape. Error messages tell persona authors exactly what field is wrong. Alternative: json-schema + ajv, but zod's TypeScript-first API means the schema doubles as the TS type — no drift between schema and type definition. |

Confidence: HIGH — zod v3 is the current standard for runtime validation in TypeScript projects.

---

## Alternatives Considered

| Category | Recommended | Alternative | Why Not |
|----------|-------------|-------------|---------|
| CLI framework | commander | yargs | Yargs is heavier, more magic. Commander is simpler for a focused tool with 3-5 commands. |
| CLI framework | commander | oclif | Oclif is for large plugin-based CLIs (Salesforce, Heroku). Overkill here. |
| YAML parser | js-yaml | yaml (eemeli) | Both are fine; js-yaml simpler for MVP. Switch if persona authors need better parse error messages. |
| LLM orchestration | none (direct SDK) | LangChain | LangChain adds significant complexity and abstraction layers for a simple prompt-response workflow. Direct SDK calls are more debuggable and maintainable. |
| TypeScript bundler | tsup | tsc only | Raw tsc output requires consumers to have ts installed or requires manual entrypoint wiring. tsup handles this cleanly. |
| Validation | zod | ajv + json-schema | ajv requires separate type generation. Zod schema IS the type. Less surface area. |
| Report templating | template literals | Handlebars/Mustache | The report is simple enough that a template engine is unnecessary complexity with no benefit. |

---

## What NOT to Build

**Do not add a web server.** The PROJECT.md is explicit: this is a CLI tool and file-based portable artifact, not a web app. Resist scope creep toward Express/Fastify.

**Do not persist state to a database.** Reviews are ephemeral — run, generate report, done. If caching becomes necessary later, plain JSON files in a `.cache/` directory are sufficient.

**Do not build a plugin system.** The LLM client abstraction is not a plugin system. It's a thin interface with one implementation (Anthropic). Adding a full plugin registry is premature.

**Do not use a monorepo tool.** This is a single package. Turborepo/nx/lerna add overhead without benefit.

---

## Full Dependency List

```bash
# Runtime dependencies
npm install commander js-yaml zod @anthropic-ai/sdk

# Dev dependencies
npm install -D typescript tsx tsup @types/node @types/js-yaml
```

**Estimated package.json `dependencies` count: 4**
**Estimated total install size: ~15MB** (Anthropic SDK is the largest dependency at ~10MB)

---

## Node Version Requirement

**Minimum: Node 18 LTS**

Rationale:
- Native `fetch` is available (no node-fetch needed)
- `fs.readFileSync` with base64 encoding is stable
- ESM support is mature
- LTS lifecycle: Node 18 is in maintenance LTS through April 2025; Node 20 LTS is the active recommendation as of 2025. **Recommend targeting Node 20 as minimum.**

---

## Portable File Strategy (Non-CLI Distribution)

The dual-distribution requirement (npm CLI + copy-paste for any AI workspace) drives one key architectural decision:

**Persona YAML files must be standalone.** A persona file should be fully self-describing — no imports, no references to other files. A PM should be able to copy `personas/gm-general-manager.yaml` into a ChatGPT conversation and it works as context.

**System prompt must be a standalone markdown file.** The review instructions (how to read a persona, how to structure feedback) should live in `prompts/review-system-prompt.md` as pure text. The CLI reads this file; a human can also paste it directly into any AI tool.

This means: no code-embedded prompts. All prompts are files. The CLI is a thin orchestrator around files + API calls.

---

## Sources

- Project context: `.planning/PROJECT.md`
- Commander.js: https://github.com/tj/commander.js (well-established, v12+ as of 2024)
- js-yaml: https://github.com/nodeca/js-yaml (v4 stable, widely used)
- Zod: https://zod.dev (v3 current, TypeScript-first validation standard)
- Anthropic Node SDK: https://github.com/anthropic-ai/anthropic-node
- tsup: https://tsup.egoist.dev (esbuild-based bundler for TypeScript libraries/CLIs)
- Note: Version numbers should be verified at npmjs.com before pinning — external verification was unavailable during this research session.
