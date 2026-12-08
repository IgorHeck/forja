# How to write a forja skill

This is the house standard. Every skill in `skills/` follows it, so the `diretor` skill can summon any of them as a department. Read `skills/diretor/references/contract.md` first: it defines the `build`, `review` and `plan` modes and the exact report formats.

## Files per skill

```text
skills/<name>/SKILL.md            # English, the file Claude loads
skills/<name>/references/*.md     # optional: long checklists, templates, provider tables (loaded only when needed)
pt-br/<name>.md                   # complete Portuguese version of SKILL.md + references, for the human to read; never loaded by Claude
```

`<name>` is the Portuguese kebab-case name from the catalog (for example `modelar-banco`). Do not rename.

## Frontmatter

Only these keys, because skills are also used in the Claude app, which rejects other keys:

```yaml
---
name: <name>
description: <what it does + when to use it, in English, then "Triggers:" with Portuguese and English phrases the user would say. Max ~900 characters.>
license: MIT
metadata:
  department: <one of the departments below>
  argument-hint: "[review|plan] <...>"
  forja-version: "0.1.0"
---
```

Departments: `produto`, `arquitetura-dados`, `backend-integracoes`, `infra-operacao`, `qualidade`, `seguranca-conformidade`, `brasil`, `crescimento-producao`, `processo`, `opcionais`.

The description decides when Claude loads the skill. Make it specific: name the situations, the artifacts and the words people use. Add "Not for: ..." when a neighbouring skill could be confused with it.

## Body structure (in this order)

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
<Numbered, grouped by sub-topic with ### headings. Each rule is one imperative sentence ("Always…", "Never…", "Store…") plus, when needed, one line of reason or example. Rules must be concrete: names, limits, numbers, formats, defaults. This is the most important section: it must be complete enough that someone following only these rules gets it right.>

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
<10–25 checks specific to this area, each verifiable by reading code/config or running a command.>

## Plan: what this department delivers
<Default deliverables by phase (foundation / mvp / growth), the decisions the user usually has to make, and the usual dependencies on other departments.>

## Anti-patterns
- <common mistakes, each with the better alternative>

## Handoffs
- <other forja skills this one depends on or feeds, and what passes between them>

## Sources
- [<title>](<url>) — <what was taken from it>
```

## Quality bar

1. **Research first.** Use WebSearch and WebFetch to find authoritative, current sources: official documentation, standards bodies, laws and regulators, well-known engineering references. Open the pages you rely on. Prefer primary sources over blogs.
2. **Brazil-specific facts must be exact.** Laws (LGPD — Lei 13.709/2018, Lei 13.787/2018 on digital medical records, Marco Civil), regulators (ANPD, CFM, Receita Federal, Banco Central), deadlines and retention periods must come from official pages and be cited. If something cannot be confirmed, write it as an open question, not as a rule.
3. **Paraphrase.** Never copy more than a short phrase from a source. Write the rules in your own words and cite the source in the Sources section.
4. **Concrete beats generic.** "Index every foreign key column" beats "think about performance". Give defaults with numbers ("timeout 10 s, 3 retries with exponential backoff and jitter").
5. **Stack-aware, not stack-locked.** Default examples use the user's likely stack (TypeScript/Node, React/Next.js, PostgreSQL with Prisma, GitHub Actions, Docker), but every rule must make sense for other stacks too.
6. **Safety.** Anything that changes production, money, legal documents, or deletes data requires showing the change and getting explicit user confirmation first. Write that into the rules where it applies.
7. **Length.** SKILL.md between 150 and 350 lines. Move long tables, templates or provider comparisons into `references/` and link them from SKILL.md with a one-line "read when" note.
8. **Portuguese version.** `pt-br/<name>.md` is a full, faithful translation of SKILL.md and its references (not a summary), written in natural Brazilian Portuguese, with the same headings translated. Start it with a line saying it is the reading version and that the skill itself is the English file.
9. **No invented tools or APIs.** Every library, CLI flag, setting or endpoint mentioned must exist; verify unfamiliar ones on their official docs.
10. **The user** is a Brazilian developer (Igor) who implements public-sector systems (Betha) and is planning a SaaS for clinics. Healthcare and Brazilian context matter, but skills must stay general-purpose.
