---
name: regras
description: "Installs and manages forja's coding rules in Claude Code (.claude/rules/): detects the project stack (Java, Kotlin, TypeScript/JavaScript, Angular, React, Vue, Python, Go, C#, PHP, SQL, web) and installs the common rules plus the matching path-scoped language rules, updates them when forja changes without overwriting files the user edited, removes them, shows status, and explains how to add project-specific rules on top. Rules load automatically: common always, language rules only when Claude works on matching files. Triggers: regras, instalar regras, regras do projeto, coding standards, padrões de código, regras java, regras angular, .claude/rules, atualizar regras, quais regras estão ativas, install rules, rules status. Not for: writing a skill (escrever-skill), CLAUDE.md content about the product (documentar)."
license: MIT
metadata:
  department: processo
  role: tool
  argument-hint: "instalar [conjuntos] [--usuario] | atualizar | remover [conjuntos] | status | listar | detectar"
  forja-version: "0.2.0"
---

# Coding rules (regras)

Plugins cannot ship rules, so forja keeps them in its `rules/` folder and this tool copies the right sets into Claude Code's rules folder. The outcome: every session in the project follows the same standards for the languages it really uses, at almost no context cost (language rules load only for matching files), and the user's own edits survive updates.

## When to use
- First time coding in a project with forja (the `session-start` hook suggests it once when rules are missing).
- The stack changed (a new Angular front-end next to a Java API) or forja was updated.
- The user asks which rules are active, or wants to switch them off.

**Not for:** writing skills (`escrever-skill`); project knowledge for CLAUDE.md (`documentar`); per-change constraints (`forja/config.yaml` `rules`, skill `mudanca`).

## Core principles
1. **Layered.** `common/` (always loaded, short) + one folder per language/framework (path-scoped). Specific beats general.
2. **Detected, then confirmed.** The script proposes sets from marker files; the user confirms before anything is written.
3. **The user's edits win.** A manifest with hashes lets updates skip edited files unless the user forces it.
4. **Project rules live beside, not inside.** Custom rules go to `.claude/rules/projeto/`, never into `.claude/rules/forja/`.

## Workflow
The script is `${CLAUDE_PLUGIN_ROOT}/scripts/forja-regras.mjs` (Node ≥ 18, no dependencies). Run it with Bash from the project root.

1. **Detect.** `node "${CLAUDE_PLUGIN_ROOT}/scripts/forja-regras.mjs" detectar` → modules found (also first-level folders such as `backend/` and `frontend/`) and suggested sets.
2. **Confirm with the user** in one message: the sets, the target (project `.claude/rules/forja/` — default, shared with the team through git; or `--usuario` for `~/.claude/rules/forja/`, all projects on this machine), and whether to commit the folder.
3. **Install.** `... instalar <sets>` (no sets = suggested ones; `common` is always added). Add `--simular` first when the user wants to see the plan.
4. **Report** the output (written, unchanged, preserved) and say rules apply from the next session or after `/clear`.
5. **Update** after forja upgrades: `... atualizar` (reinstalls the manifest's sets, preserving edited files; `--forcar` overwrites).
6. **Status:** `... status` (installed version, sets, edited files, missing sets for the detected stack). **Remove:** `... remover [sets]`.
7. For a full health check of the setup, run `node "${CLAUDE_PLUGIN_ROOT}/scripts/forja-doctor.mjs"`.

## Rules
1. Never write into `.claude/rules/` without the user's confirmation of sets and target.
2. Default target is the project; suggest committing `.claude/rules/forja/` so the team shares the standards. Use `--usuario` only when the user wants personal defaults across projects.
3. Do not edit files inside `.claude/rules/forja/` to customise; create `.claude/rules/projeto/<topic>.md` (with `paths:` front matter if it is language-specific). Project rules override forja rules where they conflict — say so in the file's first line.
4. Keep project rules short and concrete; anything long or procedural belongs in a skill or in docs.
5. Never install sets for languages the project does not use "just in case": path-scoped rules are cheap, but irrelevant ones still confuse reviews.
6. If the script reports preserved (edited) files during an update, show the user which ones and offer a diff (`git diff --no-index <plugin>/rules/<set>/<file> .claude/rules/forja/<set>/<file>`); overwrite only on request.
7. When the user disagrees with a forja rule, record the project's choice in `.claude/rules/projeto/` and, if it is a forja mistake, suggest opening an issue in the forja repository.

## Available sets
| Set | Loads for | Content |
| --- | --- | --- |
| `common` | always | coding style, testing, security, git workflow, code review (who reviews what), development workflow (forja flow), performance |
| `java` | `*.java`, build files | style (records, Optional, java.time), Spring/Quarkus/JPA/MyBatis patterns, testing slices + Testcontainers + JaCoCo, security |
| `kotlin` | `*.kt` | Kotlin idioms, coroutines, MockK testing |
| `typescript` | `*.ts`, `*.js` | strict TS, schemas at the edge, Node patterns, Vitest/Jest/Playwright, security |
| `angular` | Angular files | version-aware components, signals/RxJS, routing, testing, security |
| `react` | `*.tsx`, `*.jsx` | components, hooks, data fetching, Next.js, testing, security |
| `vue` | `*.vue` | Composition API, Pinia, Nuxt, testing |
| `python` | `*.py` | typing, Ruff, FastAPI/Django patterns, pytest, security |
| `golang` | `*.go` | errors, context, concurrency, HTTP, table tests, security |
| `csharp` | `*.cs` | nullable, async, ASP.NET Core, EF Core, xUnit, security |
| `php` | `*.php` | strict types, Laravel/Symfony, PHPUnit, security |
| `sql` | `*.sql`, migrations | schema, queries, zero-downtime migrations, security |
| `web` | HTML/CSS/components | semantic HTML, accessibility (WCAG 2.2), web performance |

The full text is readable in Portuguese in `pt-br/regras/<set>.md` of the forja repository.

## Anti-patterns
- Pasting the rules into CLAUDE.md (always loaded, never updated).
- Editing installed forja rules in place, then losing track on update.
- Installing at user level and at project level the same sets (duplicated context).

## Handoffs
- `escrever-skill` — when a "rule" is really a procedure.
- `documentar` — project knowledge for CLAUDE.md and docs.
- `ajuda` — overview of forja settings; `mudanca` — per-change rules in `forja/config.yaml`.
- Every stack skill (`java-spring`, `angular`, `node-typescript`, `python-backend`, `go-backend`, `dotnet`) assumes its rule set is installed.

## Sources
- [Claude Code: How Claude remembers your project — `.claude/rules/` and path-specific rules](https://code.claude.com/docs/en/memory) — rules directory, `paths` front matter, user-level rules, symlink behaviour.
- [Claude Code: Plugins reference](https://code.claude.com/docs/en/plugins-reference) — plugin components (rules are not one of them; hence the installer).
- [ECC: rules/ layered structure and installer](https://github.com/affaan-m/ECC) (MIT) — common + language layering and "specific overrides general"; forja added detection, hashes and preservation of edits.
