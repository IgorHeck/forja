# How to write forja components

> [🇧🇷 Português](autoria.md) · 🇺🇸 English · [← README](../README.en.md)

This is the house standard for skills, rules, agents and hooks. Every component follows it, so the `diretor` can summon any skill as a department and the validator can keep everything connected. Read `skills/diretor/references/contract.md` first: it defines the `build`, `review` and `plan` modes and the exact report formats.

## Checklist for any new component

1. Write the component (sections below).
2. Write its Portuguese reading copy (`pt-br/<name>.md` for skills, `pt-br/regras/<set>.md` for rules).
3. Register it: skills in `skills/diretor/references/registry.md` (and its Portuguese copy in `pt-br/diretor.md`); agents in the registry's agents table; hooks in `hooks/hooks.metadata.json`.
4. Add it to `docs/catalogo.md` **and** `docs/catalogo.en.md`.
5. Run `npm run validate && npm test` until both are green.
6. Add a line to `CHANGELOG.md` and `CHANGELOG.en.md`.

## Skills

### Files per skill

```text
skills/<name>/SKILL.md            # English, the file Claude loads
skills/<name>/references/*.md     # optional: long checklists, templates, provider tables (loaded only when needed)
pt-br/<name>.md                   # complete Portuguese version of SKILL.md + references, for the human to read; never loaded by Claude
```

`<name>` is a Portuguese kebab-case name (for example `modelar-banco`). Do not rename existing skills.

### Front matter

Only these keys, because skills are also used in the Claude app, which rejects other keys (schema: `schemas/skill.schema.json`):

```yaml
---
name: <name>
description: "<what it does + when to use it, in English, then Triggers: with Portuguese and English phrases the user would say. 80–1024 characters; quote it when it contains a colon.>"
license: MIT
metadata:
  department: <one of the departments below>
  role: tool            # only for tools; departments omit it
  argument-hint: "[review|plan] <...>"
  forja-version: "<the plugin version>"
---
```

Departments: `produto`, `arquitetura-dados`, `backend-integracoes`, `frontend-design`, `stacks`, `qualidade`, `seguranca-conformidade`, `infra-operacao`, `brasil`, `crescimento-producao`, `processo`, `opcionais`.

The description decides when Claude loads the skill. Make it specific: name the situations, the artifacts and the words people use. Add "Not for: ..." when a neighbouring skill could be confused with it.

### Body structure (in this order)

```markdown
# <Human title>

<One paragraph: what this department is responsible for and the outcome it guarantees.>

## When to use
- <situations>
**Not for:** <what belongs to other skills, naming them>

## Modes
- **build** — <what it produces>
- **review** — audits <area> in an existing system; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of <area> for a new project; output follows the Department Plan in the same contract

## Core principles
<3–6 short principles that explain the "why" behind the rules.>

## Workflow (build)
1. <ordered steps, each with a checkable result>

## Rules
<Numbered, grouped by sub-topic with ### headings. Each rule is one imperative sentence plus, when needed, one line of reason or example. Concrete: names, limits, numbers, formats, defaults.>

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |

## Plan: what this department delivers
<Default deliverables by phase (foundation / mvp / growth), decisions the user usually has to make, dependencies.>

## Anti-patterns
- <common mistakes, each with the better alternative>

## Handoffs
- <other forja skills and agents this one depends on or feeds, and what passes between them>

## Sources
- [<title>](<url>) — <what was taken from it>
```

Tools (`role: tool`) may drop Modes, Review checklist and Plan, but keep When to use, Core principles, Workflow, Rules, Anti-patterns, Handoffs and Sources.

## Rules (`rules/<set>/<topic>.md`)

- `rules/common/` has **no front matter** (always loaded): keep every file short; the validator warns above ~24,000 characters for the whole set.
- Language sets have only `paths:` front matter (schema: `schemas/rule.schema.json`) with globs for the files where the rule matters.
- First line after the title: `> Extends \`../<set>/<file>.md\`. Skill: \`<skill>\`. Reviewer agent: \`<agent>\`.` — the validator checks the files, skills and agents exist.
- Content: imperative bullets with concrete defaults, a reason when it is not obvious, tool and command names that exist. Long examples belong in the skill, not in the rule (rules cost context).
- Target ≤ 100 lines per file. Topics per set: `coding-style`, `patterns`, `testing`, `security` (plus `accessibility`/`performance` for `web`).
- New set: add it to `ruleSetsFor()` in `scripts/lib/stack.mjs` (and detection if needed), to `docs/regras*.md` and the catalogs, and write `pt-br/regras/<set>.md`.

## Agents (`agents/<name>.md`)

- Front matter (schema: `schemas/agent.schema.json`): `name`, `description` (when to use it, proactively or not, and whether it edits), `tools` (comma-separated: `Read, Grep, Glob, Bash, Write, Edit`...), `model` (`haiku` for checklists and exploration, `sonnet` for coding and reviews, `opus` for architecture, security and consolidation), optional `effort`.
- Body: role in one line, the process as numbered steps, what it must never do, and the output format (in Portuguese for the user). Reference the skill it follows with "the `<skill>` skill" so the validator can check it.
- Read-only agents get no `Write`/`Edit`. Agents that write say exactly which files they may touch.
- Add it to the agents table in the registry and in both catalogs.

## Hooks (`hooks/<id>.mjs`)

See [hooks.en.md](hooks.en.md#writing-a-new-hook). In short: use `hooks/lib/runtime.mjs`, declare the minimum profile in `hookEnabled("<id>", "<profile>")`, wire it in `hooks.json` with `${CLAUDE_PLUGIN_ROOT}`, register it in `hooks.metadata.json`, test it with `runHook()`.

## Quality bar

1. **Research first.** Use official documentation, standards bodies, laws and regulators, well-known engineering references. Open the pages you rely on.
2. **Brazil-specific facts must be exact.** Laws (LGPD — Lei 13.709/2018, Lei 13.787/2018, Marco Civil), regulators (ANPD, CFM, Receita Federal, Banco Central), deadlines and retention periods come from official pages and are cited. If something cannot be confirmed, write it as an open question.
3. **Paraphrase.** Never copy more than a short phrase from a source. Credit the source in Sources and, for whole ideas from other projects, in `CREDITS.md`.
4. **Concrete beats generic.** "Index every foreign key column" beats "think about performance".
5. **Stack-aware, not stack-locked.** Examples use the user's likely stacks (Java/Spring + Angular in public-sector work, TypeScript/Node + React/Next.js + PostgreSQL for the SaaS), but rules must make sense elsewhere.
6. **Safety.** Anything that changes production, money, legal documents or deletes data requires showing the change and getting explicit confirmation.
7. **Length.** SKILL.md 150–350 lines (validator: warning above 380, error above 500); move long material to `references/`.
8. **Portuguese version.** `pt-br/<name>.md` is a full, faithful translation (not a summary), starting with a line saying it is the reading version.
9. **No invented tools or APIs.** Every library, CLI flag, setting or endpoint must exist.
10. **The user** is a Brazilian developer (Igor) who implements public-sector systems and is planning a SaaS for clinics. Healthcare and Brazilian context matter, but components stay general-purpose.
