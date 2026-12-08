---
name: pesquisar-antes
description: "Research before building: before writing a new utility, integration or dependency, search the project itself, then the package registries and existing skills or MCP servers, and read the official documentation for the installed version instead of recalling an API from memory. Ends with a one-line decision: adopt, extend or build. Loads on its own, no command. Triggers: pesquisar antes, já existe uma lib, qual biblioteca usar, adicionar dependência, integrar com, ver a documentação oficial, versão instalada, search first, does a library exist, add a dependency, check the docs, official docs, API from memory. Not for: market research for a product (pesquisar-mercado), choosing between architectures (decidir)."
license: MIT
metadata:
  department: processo
  role: tool
  forja-version: "0.2.0"
---

# Research before building (pesquisar-antes)

Stops two expensive habits: writing code that a maintained package already provides, and writing library calls from memory that no longer match the installed version. It runs automatically when a new integration, dependency or utility is about to be created; there is no command.

## When to use
- About to create a utility, helper, wrapper, parser, client or integration.
- About to add a dependency, or to use a framework API that may have changed between versions (Next.js, Prisma, React, Node).
- The user says "integrate with X", "add support for Y", "which library for Z".
- Writing framework-specific code from memory.

**Not for:** market, competitor or pricing research for the product (`pesquisar-mercado`); picking between architectures or vendors with real trade-offs (`decidir`); trivial edits whose correctness does not depend on a library version (renaming, moving files, plain loops).

## Core principles
1. The cheapest code is the code already written and maintained by someone else, but only if it fits.
2. The installed version is the truth: documentation for another major version is a trap.
3. Official sources beat blogs, answers and AI summaries.
4. A decision is only useful if it is visible: one line saying adopt, extend or build, with the reason.
5. Research is bounded: stop when the decision is clear; do not browse for its own sake.

## Workflow
1. **State the need** in one sentence, with constraints (language, runtime, licence, hosting, size). If the need is vague, hand off to `interrogar`.
2. **Search the project first.** Grep the repository for existing helpers, components and patterns; check `package.json` and the lockfile for installed packages that already cover it. Result: "exists here" or "does not exist here".
3. **Detect versions.** Read the dependency file (`package.json`, `pyproject.toml`, `requirements.txt`, `go.mod`) and the lockfile for the exact versions of the stack involved. State them: `Next.js 15.x (package.json)`. If missing or ambiguous, ask.
4. **Search outside** in this order: standard library or platform feature, installed dependencies, the package registry (`npm search`, `npm view <pkg>`; the registry website for other ecosystems), existing skills or MCP servers for the task, then GitHub.
5. **Evaluate candidates** (at most three) on: fits the need, last release and maintenance, weekly downloads or adoption, licence, size and transitive dependencies, TypeScript types, open security advisories.
6. **Read the official docs** for the one relevant page of the installed version (not the home page). Use the project's docs tool or MCP server when present; otherwise fetch the official page.
7. **Decide and say it in one line:** `adopt <pkg>@<version>` / `extend <pkg> with a thin wrapper` / `compose A + B` / `build, because <reason>`.
8. **Cite.** When code follows a documented pattern, leave the doc URL in the reply (or one line in the code comment for non-obvious choices).
9. For a heavy search (many candidates, long docs), delegate it to a read-only research subagent so only the comparison returns to the main context.

## Rules
### Search order
1. Always search the repository before the internet; a second implementation of something that exists is the most common waste.
2. Prefer, in this order: do not build; reuse in the project; platform or standard library; already-installed dependency; new small maintained dependency; custom code.
3. Never add a dependency to save fewer than roughly 20 lines unless it is a security-sensitive primitive (cryptography, parsing untrusted input, date or time-zone arithmetic), where a vetted library beats custom code.

### Evaluating a package
4. Check the licence before adopting; for a commercial SaaS avoid copyleft licences (GPL, AGPL) unless the user approves after seeing the consequence.
5. Check that the package is maintained: a recent release, a responsive issue tracker, no deprecation notice. A package untouched for years is a candidate to avoid, not an automatic reject if it is tiny and stable.
6. Check known vulnerabilities (`npm audit` after install, or the advisory page) and install size; prefer packages with TypeScript types.
7. Pin the version the lockfile resolves; do not install `latest` blindly, and show the user the exact command before running it (installing changes the project).

### Documentation
8. Never use a library function from memory when correctness depends on its signature or behaviour; open the docs for the installed version.
9. Source hierarchy: official docs, then official changelog or blog, then web standards (MDN, web.dev), then compatibility tables. Stack Overflow, tutorials and AI-generated summaries are hints, not citations.
10. When docs and the installed code disagree, trust the installed code (read `node_modules/<pkg>` types) and report the conflict.
11. If a page cannot be fetched or a fact cannot be confirmed, say so and mark it as unverified; never fill the gap from memory.
12. Mention deprecated APIs found in the docs and use the current replacement.

### Reporting
13. Keep the research note short: need, candidates (max three) with one line each, decision, doc links. Put it in the reply, or in `specs/<number>-<name>/plano.md` when it feeds a plan.
14. Respect the user's stack defaults (TypeScript/Node, React/Next.js, PostgreSQL/Prisma, GitHub Actions, Docker) when ranking candidates, and mention when the best option lives outside them.

## Anti-patterns
- Writing a custom date, validation or HTTP helper before checking what the project and platform already provide.
- Copying an API snippet from memory or from a years-old blog post for a different major version.
- Adopting the first search result without checking licence, maintenance and size.
- Browsing endlessly: three candidates and one decision are enough.
- Researching in the main context and flooding it with pages: delegate bulky reading.
- Applying this to Betha BFC/Groovy code: the separate `betha` plugin owns that.

## Handoffs
- `enxuto` — once the decision is "build", keep it minimal.
- `decidir` — when candidates have real trade-offs that need a recorded decision (ADR).
- `interrogar` — when the need itself is unclear.
- `seguranca` — for supply-chain and dependency risk review of a new package.
- `atualizar-dependencias` — for upgrading what is already installed.
- `planejar` — consumes the decision and doc links for the plan.

## Sources
- [affaan-m/ECC search-first](https://github.com/affaan-m/ECC/tree/main/skills/search-first) (MIT) — need, search, evaluate, adopt/extend/compose/build decision matrix; paraphrased.
- [addyosmani/agent-skills source-driven-development](https://github.com/addyosmani/agent-skills/tree/main/skills/source-driven-development) (MIT) — detect stack and versions, fetch the specific official page, source hierarchy, cite sources.
- [Claude Code best practices](https://code.claude.com/docs/en/best-practices) — give Claude something to check against and the facts it cannot see.
- [npm docs: npm-view and npm-audit](https://docs.npmjs.com/cli/v10/commands/npm-view) — registry inspection commands named in the workflow.
