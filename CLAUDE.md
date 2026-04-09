<!-- GSD:project-start source:PROJECT.md -->
## Project

**Agent Personas**

A persona-powered UX review tool for ACV Auctions. It provides a curated database of dealership and auction industry personas (stored as YAML) that can review product interfaces from real-user perspectives. Product and design teams select relevant personas, feed in screenshots and context about a feature, and receive consolidated UX feedback reports — both human-readable and machine-parseable.

**Core Value:** Product teams get authentic dealership-perspective UX feedback on any ACV interface without needing to schedule user research sessions.

### Constraints

- **Distribution**: Must work both as an npm/npx package AND as standalone files someone can copy into their workspace
- **AI Platform**: MVP in Claude Code; architecture must not couple to any single AI platform
- **Persona format**: YAML for human readability and easy editing by non-engineers
- **Team**: Primary consumers are product managers and designers, not engineers
<!-- GSD:project-end -->

<!-- GSD:stack-start source:research/STACK.md -->
## Technology Stack

## Recommended Stack
### CLI Framework
| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| **commander** | ^12.x | CLI argument parsing, subcommands, help text | Industry standard for Node CLI tools. Minimal, no-magic API. `yargs` is more feature-rich but heavier; `oclif` is appropriate for large multi-command CLIs (Heroku-scale), not a focused tool like this. Commander's API is stable, well-typed, and the output format is familiar to developers. |
### YAML Handling
| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| **js-yaml** | ^4.x | Parse YAML persona files, validate structure | The canonical YAML library for Node. Version 4.x dropped legacy API surface, is spec-compliant, and has no dependencies. Alternatives: `yaml` (eemeli/yaml) is more spec-complete for edge cases but js-yaml is simpler for the use case here (structured persona files, not arbitrary YAML). |
### TypeScript Runtime
| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| **TypeScript** | ^5.x | Type safety, IDE support for contributors | Persona schema types catch mismatches between YAML structure and the code that consumes it. The team editing personas are PMs/designers; the tool code needs to be maintainable by the engineers supporting them. TS catches schema drift early. |
| **tsx** | ^4.x | Zero-config TypeScript execution for development | Faster than `ts-node` for dev iteration. No tsconfig changes needed for basic use. Production build uses `tsc` to emit JS for the npm package. |
### Image Input Handling
| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| **Native Node fs/path** | (built-in) | Read screenshot files from disk, validate extension | No library needed. Accept file paths as CLI args; read with `fs.readFileSync`; base64-encode for API payloads. The tool does NOT process images — it passes them to the LLM API as base64. Adding sharp, jimp, or similar would be premature. |
### LLM API Integration
| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| **@anthropic-ai/sdk** | ^0.39.x | Claude API client — primary LLM for MVP | Official SDK. Handles streaming, retries, typed responses. The persona review workflow (multi-persona, sequential or parallel calls) maps cleanly to the Messages API with vision support. |
| **Native fetch / node-fetch** | (Node 18+ built-in) | Fallback HTTP for non-Anthropic APIs | For portability to other LLMs (OpenAI, Gemini), use raw HTTP rather than locking in multiple SDKs. Define a thin `LLMClient` interface; the Anthropic SDK implements it for MVP. Other providers can be added without coupling. |
### Report Generation
| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| **Native string templates** | (none) | Markdown report generation | Markdown is string concatenation. Template literals in TypeScript are readable, testable, and have no dependencies. Resist the urge to add a template engine (Handlebars, Mustache, nunjucks) — the report format is not complex enough to justify it. |
| **Native JSON.stringify** | (built-in) | JSON structured output | Same rationale. The JSON output is a structured version of the markdown findings. No serialization library needed. |
### Package Distribution
| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| **npm** | (registry) | Package distribution | Standard. The `bin` field in package.json exposes the CLI as an `npx agent-personas` command. No additional tooling needed. |
| **tsup** | ^8.x | Bundle TypeScript to distributable JS | Produces a single-file CJS/ESM build suitable for npm publish. Faster than raw `tsc` for bundling. Ensures `npx` users get a self-contained binary without needing to install TS. |
### Schema Validation
| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| **zod** | ^3.x | Validate parsed YAML against persona schema | After js-yaml parses YAML to a plain object, zod validates it matches the expected PersonaProfile shape. Error messages tell persona authors exactly what field is wrong. Alternative: json-schema + ajv, but zod's TypeScript-first API means the schema doubles as the TS type — no drift between schema and type definition. |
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
## What NOT to Build
## Full Dependency List
# Runtime dependencies
# Dev dependencies
## Node Version Requirement
- Native `fetch` is available (no node-fetch needed)
- `fs.readFileSync` with base64 encoding is stable
- ESM support is mature
- LTS lifecycle: Node 18 is in maintenance LTS through April 2025; Node 20 LTS is the active recommendation as of 2025. **Recommend targeting Node 20 as minimum.**
## Portable File Strategy (Non-CLI Distribution)
## Sources
- Project context: `.planning/PROJECT.md`
- Commander.js: https://github.com/tj/commander.js (well-established, v12+ as of 2024)
- js-yaml: https://github.com/nodeca/js-yaml (v4 stable, widely used)
- Zod: https://zod.dev (v3 current, TypeScript-first validation standard)
- Anthropic Node SDK: https://github.com/anthropic-ai/anthropic-node
- tsup: https://tsup.egoist.dev (esbuild-based bundler for TypeScript libraries/CLIs)
- Note: Version numbers should be verified at npmjs.com before pinning — external verification was unavailable during this research session.
<!-- GSD:stack-end -->

<!-- GSD:conventions-start source:CONVENTIONS.md -->
## Conventions

Conventions not yet established. Will populate as patterns emerge during development.
<!-- GSD:conventions-end -->

<!-- GSD:architecture-start source:ARCHITECTURE.md -->
## Architecture

Architecture not yet mapped. Follow existing patterns found in the codebase.
<!-- GSD:architecture-end -->

<!-- GSD:workflow-start source:GSD defaults -->
## GSD Workflow Enforcement

Before using Edit, Write, or other file-changing tools, start work through a GSD command so planning artifacts and execution context stay in sync.

Use these entry points:
- `/gsd:quick` for small fixes, doc updates, and ad-hoc tasks
- `/gsd:debug` for investigation and bug fixing
- `/gsd:execute-phase` for planned phase work

Do not make direct repo edits outside a GSD workflow unless the user explicitly asks to bypass it.
<!-- GSD:workflow-end -->



<!-- GSD:profile-start -->
## Developer Profile

> Profile not yet configured. Run `/gsd:profile-user` to generate your developer profile.
> This section is managed by `generate-claude-profile` -- do not edit manually.
<!-- GSD:profile-end -->
