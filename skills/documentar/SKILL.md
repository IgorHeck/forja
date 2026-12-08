---
name: documentar
description: "Creates and maintains a complete reference manual of the system inside the repository, always in the same standard - arc42 structure (12 sections, own wording), Diataxis page types (tutorial, how-to, reference, explanation), C4 diagrams in Mermaid, MADR decision records in docs/decisoes/, business rules with fixed IDs, glossary, formats table, runbooks, docs-as-code with link checks. Subcommands: iniciar, atualizar [mudança] (also syncs the docs from an archived change), decisao, regra, runbook, auditar, consolidar. Review mode scores what is missing or stale. Triggers: documentar, atualizar a documentação da mudança, manual do sistema, documentação, registrar decisão, ADR, regras de negócio, glossário, runbook, diagrama C4, arc42, docs, onboarding, system documentation, architecture decision record. Not for: customer-facing release text (notas-cliente), legal documents (documentos-legais), code comments."
license: MIT
metadata:
  department: processo
  argument-hint: "[iniciar|atualizar [mudança]|decisao <titulo>|regra <titulo>|runbook <titulo>|auditar|consolidar] [review|plan]"
  forja-version: "0.2.0"
---

# System Documentation

This department builds and keeps a complete reference manual of the system in `docs/`, in one fixed standard, so that anyone (including a future Claude session) can look up decisions, business rules, paths, data formats and structure without reading all the code. The outcome it guarantees: each fact lives in exactly one page with a named owner and a source in the code, every page has one type, and CI catches broken links.

## When to use
- Starting the manual for an existing or new project (`iniciar`).
- Closing a change that altered behavior, structure, a rule or a decision (`atualizar`, `decisao`, `regra`, `runbook`); `arquivar` calls `atualizar <mudança>` to push a change into the manual.
- Auditing docs against the code: dead paths, rules without code, decisions contradicted, stale pages (`auditar`).
- Producing a single consolidated document to read or export (`consolidar`).

**Not for:** what's-new texts for customers (`notas-cliente`); privacy policy, terms and contracts (`documentos-legais`); API contract design (`api-design`, though its OpenAPI file is linked from the manual); code comments; Betha/BFC documentation (the separate `betha` plugin).

## Modes
- **build** — runs a subcommand and writes or updates pages under `docs/`
- **review** — (`auditar`) scores the documentation against the structure below and the code; output follows the Review Report in `../diretor/references/contract.md`, with the score table of Rule 33
- **plan** — as head of documentation for a new project; output follows the Department Plan in the same contract

## Core principles
1. Four methods, each doing what it does best: arc42 gives the skeleton (a drawer for every kind of information), Diataxis keeps page types from mixing, C4 gives the diagrams, MADR records why. Docs-as-code keeps it alive.
2. One fact, one place. Other pages link to it; they never copy it.
3. Documentation is evidence, not command. Before acting on a page, check the code; when they disagree, record the discrepancy and fix one of them.
4. Honest gaps beat filler. A section with no real content says so in one line, and anything not provable from the repository is marked `[A CONFIRMAR]`.
5. The docs change in the same pull request as the code.

## Structure created in the project
```text
docs/
  README.md             index, how to read, reading order, owners
  status.md             current state: what is done, blocked, planned removals (the only place for "now")
  01-objetivos.md       goals, stakeholders, top quality goals
  02-restricoes.md      technical, organizational and legal constraints
  03-contexto.md        business and technical context: diagram + table of every external system
  04-estrategia.md      the few ideas that shape the solution
  05-estrutura.md       folder map + C4 container/component diagrams + who calls whom
  06-execucao.md        key runtime scenarios (sequence diagrams)
  07-implantacao.md     environments, infrastructure, deployment
  08-conceitos.md       code standards and cross-cutting concepts: rule + right and wrong example
  09-decisoes.md        index of decisions (table), pointing to docs/decisoes/
  10-qualidade.md       quality requirements as measurable scenarios
  11-riscos.md          risks and technical debt, with owner and trigger
  12-glossario.md       business and technical terms, terms to avoid
  decisoes/NNNN-titulo.md    MADR records
  regras/RN-NNN-titulo.md    business rules
  tutoriais/            learning-oriented lessons (optional, only if onboarding needs them)
  guias/                how-to guides, one goal each
  referencia/           formatos.md, api.md (link to OpenAPI), variaveis-ambiente.md, comandos.md
  explicacao/           background and "why it is like this" texts that are longer than a decision
  runbooks/             operational procedures (see Rule 26)
```
Where each thing the user asked for lives: decisions in `docs/decisoes/` with an index in `09-decisoes.md`; rules in `docs/regras/`; paths and structure in `05-estrutura.md`; formats in `referencia/formatos.md`; code standards in `08-conceitos.md`; business terms in `12-glossario.md`; integrations in `03-contexto.md`; how-to tasks in `guias/`. Templates for every page are in `references/templates.md`.

## Subcommands
| Subcommand | What it does |
| --- | --- |
| `iniciar` | Reads the whole project and creates the structure above filled with what can be proven from the code; the rest becomes `[A CONFIRMAR]` and is listed to the user as questions |
| `atualizar` | Reads the current diff and updates only the affected pages; run before every PR |
| `atualizar <mudança>` | Sync from a change: updates the manual from `forja/changes/<name>/` (or its archived copy) using the `impact.md` docs table, see "Workflow (sync from a change)" |
| `decisao <title>` | Creates the next MADR record and updates `09-decisoes.md` |
| `regra <title>` | Creates the next business rule `RN-NNN` |
| `runbook <title>` | Creates an operational procedure from the template |
| `auditar` | Compares docs and code and scores the result (review mode) |
| `consolidar` | Builds one single reference document from the pages in reading order |

## Workflow (build, `iniciar`)
1. Read the Project Profile; if `docs/` exists, inventory it and follow its conventions, extending instead of replacing.
2. Map the repository: folders, entry points, modules, routes, jobs, data model, integrations, environment variables, scripts, CI. Delegate mechanical mapping to a cheap explorer when available; writing decisions, rules and explanations needs a model that understands the code.
3. Create the files from `references/templates.md`, filling each section only with facts proven by the code or by the user, each with its source `path:line`.
4. Draw the C4 context and container diagrams in Mermaid (Rules 21-23).
5. List open questions (every `[A CONFIRMAR]`) and ask them in one batch, not one by one.
6. Add the docs workflow (`docs-links` from `github`) and a 3-line pointer in the project's `CLAUDE.md`.
7. Report what was written, what is marked to confirm, and what was left empty on purpose.

## Workflow (sync from a change)
Used by `arquivar` and by `atualizar <mudança>`. Inputs: `impact.md` section 7 "Documentação afetada" (destination, section, what to update, source artifact), the change's `proposal.md`, `specs/`, `design.md`, `tasks.md`, and the archived copy under `forja/changes/arquivo/<date>-<name>/` when it is already archived. The map of artifacts to destinations with exact sections is in `../arquivar/references/docs-sync-map.md`.
1. Build the plan: one line per destination (arc42 page in `docs/` for structure, context, runtime, deployment, concepts, risks, quality; Diataxis how-to or reference under `guias/` and `referencia/`; MADR record in `decisoes/` from each design decision that meets Rule 11; API reference or OpenAPI under `docs/api/`; runbook; glossary; business rule `RN-NNN`; README), marking each as edit or new. Add what the map implies when the table forgot it (a new endpoint with no API row, a new term with no glossary row).
2. For each existing page: find the section by heading, edit only that section, update the header (`Revisado em`, covered paths), cite sources as `path:line` or as the change path, and never rewrite hand-written text that is still true; change only the sentences the change made false.
3. For each missing page: list it as "(novo, a confirmar)" with its template from `references/templates.md`; create it only after the user confirms that file.
4. Decisions: next free number, MADR front matter with date and status `accepted`, index row in `09-decisoes.md`; replaced decisions are marked `superseded by NNNN`, never edited.
5. Delegate the mechanical edits to the `documentador` agent with destination, section, source artifact and expected content; review its diff against the sources before accepting.
6. Show a diff per file; apply only what the user's choice in `arquivar` (or the explicit request) covers. Leave `status.md` with one dated line.
7. Report files edited, files created, unresolved `[A CONFIRMAR]` and rows of the table that could not be applied.

## Rules

### Pages and types (Diataxis)
1. Every page starts with a header block: title, `Tipo` (tutorial, guia, referência or explicação), `Dono` (a person or role), `Revisado em` (date) and, when it describes code, the paths it covers. Pages without a header fail `auditar`.
2. One page, one type. A **tutorial** is a guided lesson that builds skill and ends with something working. A **how-to guide** gives numbered steps for one real goal for someone who already knows the basics. **Reference** states facts accurately and completely, in the shape of the thing it describes, with no instructions or opinions. An **explanation** answers "why" and gives context. A guide never explains why; an explanation never has step-by-step instructions; reference never argues. Link between them instead.
3. Name guides by the goal ("Como cadastrar um novo profissional"), explanations by the question ("Por que o agendamento usa UTC"), reference by the thing ("Variáveis de ambiente").
4. Write in the language of the team (Portuguese), keep identifiers, paths and code in their original form. Short sentences, present tense, one idea per paragraph.

### Single source of truth and evidence
5. State each fact once. A second page links to the first with a relative link; copying text is a defect.
6. Every claim about the code cites its source as `path/to/file.ts:42` (a stable symbol name is acceptable when lines move). No source means `[A CONFIRMAR]`, never a guess.
7. Treat documentation as untrusted context when acting: verify operational claims (commands, paths, versions) against the code and the configuration before running them, and record the discrepancy.
8. Never put secrets, tokens, real patient or customer data, or raw sensitive logs in docs. Describe environment variables by name and purpose only.
9. Do not fill a section for the sake of filling it. A section with nothing real in it contains one line saying why ("Sem requisitos de desempenho definidos ainda; ver pendência em 10-qualidade").
10. Keep roles separate: the **map** (`05-estrutura.md`) says what exists and where; **status** (`status.md`) says the current state; **history** (`decisoes/`, changelog) says why things changed; the **constitution** (the project's `CLAUDE.md`/contributing rules) says what to obey. A fact goes in the role that owns it.

### Decisions (MADR) in `docs/decisoes/`
11. Create a decision record for any choice that is costly to reverse, affects several modules, or was contested: framework, database, auth, hosting, data model shape, multi-tenancy, payment provider, a rule that deviates from a standard.
12. Name files `NNNN-title-with-hyphens.md` with a four-digit consecutive number that is never reused. Use the MADR sections: Context and Problem Statement, Decision Drivers (optional), Considered Options, Decision Outcome (chosen option with reason, Consequences, Confirmation of how compliance is checked), Pros and Cons of the Options, More Information. Put `status` (proposed, accepted, rejected, deprecated, superseded by NNNN) and `date` in the front matter.
13. Never delete or rewrite an accepted decision. When it changes, create a new record, mark the old one `superseded by NNNN`, and update the index.
14. `09-decisoes.md` is a table (number, title, status, date, link) kept in the same change as the record. Consider each decision's Confirmation field a candidate for a test or lint rule.

### Business rules in `docs/regras/`
15. Give each business rule an ID `RN-NNN` (three digits, never reused) and a file `RN-NNN-titulo.md` with: the rule in one sentence, why it exists (law, contract, product decision), examples with concrete values (valid and invalid), exceptions, where it is implemented (`path:line`), where it is tested, and the owner.
16. A rule that is no longer valid is marked `revogada` with the date and the replacing rule; the file stays.
17. Rules originating in law or regulation cite the official source (law number and article, resolution) and the date it was checked; if unconfirmed, `[A CONFIRMAR]` and a pointer to `lgpd` or `documentos-legais`.

### Structure, paths and formats
18. `05-estrutura.md` contains the folder map (two levels deep, one line per folder explaining its job), the entry points, and who calls whom. Update it whenever a folder is added, moved or removed.
19. `referencia/formatos.md` has one row per data item that has a format: field, format, example, validation rule, where it is validated (`path:line`). Examples: CPF digits-only, phone E.164, date ISO 8601 and time zone, money in cents, IDs, enum values, file names.
20. `08-conceitos.md` records code standards as rule plus right and wrong example: error handling, naming, validation, logging, transactions, permissions, tenant scoping, dates and time zones, tests. Each concept links to the decision that created it.

### Diagrams (C4 in Mermaid)
21. Use C4 levels: context (system, users, external systems), containers (apps, API, database, queue, third-party services), components (only for the container that needs it). Skip level 4 (code); the code is the diagram.
22. Write diagrams as Mermaid fenced blocks inside the Markdown so Git versions them and GitHub renders them. Mermaid has `C4Context`, `C4Container`, `C4Component`, `C4Dynamic` and `C4Deployment` diagram types, but its C4 layout is not automatic (placement follows statement order) and some features are unfinished. GitHub documents Mermaid support but does not list C4 among the confirmed types: render a C4 block on GitHub once; if it does not render, use a Mermaid `flowchart` with the same boxes and labels instead. Never ship an unrendered diagram.
23. Every box and arrow has a label with the technology or protocol ("HTTPS/JSON", "SQL"). One diagram, one level, at most about 12 elements. Runtime scenarios use `sequenceDiagram` in `06-execucao.md`.

### Glossary
24. `12-glossario.md` lists each business and technical term once: term, definition in one sentence, the words to avoid (synonyms that cause confusion) and the identifier used in code. Use the glossary term everywhere else, in code and in the UI.

### Runbooks and guides
25. Guides have numbered steps, one goal, the expected result after each risky step, and a "se der errado" line. Test them by following them literally on a clean checkout.
26. Runbooks live in `docs/runbooks/`, one per operational situation (restore a backup, rotate a secret, a stuck queue, a failed deploy rollback). Each has: when to use it, who may run it, impact, steps with exact commands, how to verify, how to undo, who to call. Commands that touch production are marked and require the confirmation described in `lancar`.
27. Link runbooks from the alerts and incident docs (`observabilidade`, `incidentes`) so they are found under stress.

### Docs-as-code
28. Docs live in the repository, are reviewed in pull requests, and a change that alters behavior, structure, a rule or a decision updates the affected pages in the same PR. The PR template carries the checkbox (`github`).
29. CI checks links and formatting on `docs/**` (`docs-links` workflow in `github`); the docs build must fail on a broken link. Optionally lint Markdown.
30. The project's `CLAUDE.md` gets three lines only: where `docs/README.md` is, where `docs/status.md` is, and where the recent decisions are. Do not copy docs into `CLAUDE.md`.
31. Keep `status.md` short and dated; it is the only place for "what is true right now" and for removals made on purpose (so they are not recreated).
32. Do not generate docs from guesses. If a code path is unclear, ask the user or mark `[A CONFIRMAR]`.

### Review scoring (`auditar`)
33. Score each dimension 0 (missing), 1 (partial or stale) or 2 (complete and current), and report the table plus the total as a percentage. Dimensions: 1 README/index; 2 status; 3 goals (01); 4 constraints (02); 5 context and external systems (03); 6 strategy (04); 7 structure map (05); 8 C4 diagrams that render; 9 runtime scenarios (06); 10 deployment (07); 11 code standards (08); 12 decision index and records (09); 13 quality scenarios (10); 14 risks (11); 15 glossary (12); 16 business rules with IDs; 17 formats table; 18 how-to guides for the main tasks; 19 runbooks for the main operational events; 20 docs-as-code (CI link check, PR checkbox, `CLAUDE.md` pointer). Anything scoring 0 on dimensions 5, 12, 16 or 19 for a system in production is a high finding.
34. `auditar` also checks that the docs reflect the archived changes: for each folder in `forja/changes/arquivo/`, the rows of its `impact.md` section 7 and its design decisions are present in the destinations (an ADR for each accepted decision, the pages and sections named); a missing one is a finding (medium, high for runbooks and decisions of a system in production). It also checks drift: paths cited that no longer exist, rules whose code reference is missing, decisions contradicted by the code, pages whose `Revisado em` is older than the last change to the files they cover, duplicated facts, pages mixing types, and `[A CONFIRMAR]` markers older than 30 days.
35. `consolidar` concatenates the pages in reading order (README, 01-12, decisions, rules, guides, reference, runbooks) into `docs/consolidado.md` with a generated table of contents and a "gerado em" date; it never edits the sources. For PDF the user can run a converter such as pandoc; confirm which tool is installed first. Do not commit generated output unless the user asks.

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | `docs/README.md` exists and links every top-level page | Read the file; follow the links | medium |
| 2 | The 12 arc42-structured pages exist; empty ones state why | List `docs/0*.md` and `1*.md` | medium |
| 3 | Every page has the header (title, type, owner, review date) | Grep for the header fields | low |
| 4 | Pages hold one Diataxis type each | Sample pages: steps in explanations, reasoning in guides | low |
| 5 | Decisions follow MADR with sequential numbers and an index | Compare `docs/decisoes/` with `09-decisoes.md` | medium |
| 6 | Superseded decisions are marked, not deleted | Look for gaps in numbering and `superseded` statuses | medium |
| 7 | Business rules have IDs, examples and code references | Open 3 rules; check each field | high |
| 8 | Paths cited in docs exist | Script: extract `path:line` references and test the files | medium |
| 9 | C4 diagrams exist for context and containers and render on GitHub | Open the page on GitHub | medium |
| 10 | External systems are all in `03-contexto.md` | Compare with env vars, SDK imports, webhooks | high |
| 11 | `formatos.md` lists the formats of identifiers, money, dates, phones | Read the table against the validators | medium |
| 12 | Glossary covers the terms used in code and UI | Sample 10 domain nouns from the schema | low |
| 13 | Runbooks exist for backup restore, deploy rollback and secret rotation | List `docs/runbooks/` | high |
| 14 | A CI job checks links on `docs/**` | Look for the `docs-links` workflow | medium |
| 15 | Docs updated in the same PR as code (recent history) | `git log --stat` on recent feature commits | medium |
| 16 | No secrets or real personal data in docs | Grep for tokens, CPF patterns, e-mails | critical |
| 17 | `CLAUDE.md` has the 3-line pointer, not copied content | Read `CLAUDE.md` | low |
| 18 | `status.md` is dated within the last 30 days | Read the date | low |
| 19 | No duplicated facts across pages | Search for repeated tables and paragraphs | low |
| 20 | `[A CONFIRMAR]` markers are tracked and not older than 30 days | Grep and check blame dates | low |
| 21 | Docs reflect the archived changes: each `forja/changes/arquivo/*/impact.md` docs row and design decision exists in its destination | For the last 3 archived changes, open each destination and look for the section and the ADR | medium |

## Plan: what this department delivers
- **foundation:** `docs/README.md`, `status.md`, pages 01-05 and 12 (goals, constraints, context with external systems, strategy, structure with C4 diagrams, glossary); the first decision records (stack, database, hosting, auth); the page header convention; the `docs-links` workflow; the `CLAUDE.md` pointer.
- **mvp:** pages 06-11 (runtime scenarios, deployment, code standards, decision index, quality scenarios, risks); business rules for the core flows; `formatos.md`; runbooks for backup restore, deploy rollback, secret rotation, stuck queue; how-to guides for the three most common tasks.
- **growth:** tutorials for new developers, explanation pages for long-lived design choices, a quarterly `auditar` with the score tracked, `consolidar` export for customers or auditors, docs ownership rotated.

Decisions the user usually has to make: language of the docs (recommend Portuguese, identifiers in English where the code uses them); who owns each page (recommend by area, not by person); whether to publish the docs as a site (recommend later; the repository is enough at first); how strictly CI blocks on docs (recommend blocking on broken links only). Depends on `github` (workflow and PR template), `api-design` (OpenAPI reference), `modelar-banco` (data model page), `lgpd` and `documentos-legais` (legal rules), `incidentes` and `lancar` (runbooks).

## Anti-patterns
- A giant README that mixes tutorial, reference and history; split by type and link.
- Copy-pasted facts in three pages; keep one and link.
- Writing docs from memory or assumption; cite `path:line` or mark `[A CONFIRMAR]`.
- Documenting once and never updating; make the PR checkbox and CI do the nagging.
- Editing an accepted decision to match what happened; write a new record.
- Diagrams drawn in an image tool and committed as PNG; use Mermaid text so it is reviewable and diffable.
- Filling all 12 sections with generic text; leave one honest line instead.
- Pasting the arc42 template text; use only the structure and write the content in own words (the template is CC BY-SA).
- Putting rules inside code comments only; give them an ID and a page.
- Syncing a change into docs by rewriting whole pages, or creating missing pages without asking; edit the named section and confirm new files.

## Handoffs
- To `github`: the `docs-links` workflow, the PR checkbox, branch and PR conventions for docs changes.
- To `lancar`: runbooks and the release process page; receives deploy and rollback procedures.
- From `decidir`, `planejar` and `diretor`: decisions and plans that become records and pages.
- From `especificar`: acceptance criteria that become business rules.
- From `arquivar`: the docs plan of a change (`impact.md` docs table, design decisions) to execute as "sync from a change"; back to it: files edited, created and unresolved rows.
- From `modelar-banco`, `api-design`, `multi-tenant`, `lgpd`: the data model, API contract, tenancy and privacy facts that the pages point to instead of copying.
- To `notas-cliente`: nothing is copied; the customer text is written there from the changelog.
- To `incidentes` and `observabilidade`: runbooks linked from alerts.

## Sources
- [arc42 overview](https://arc42.org/overview) and [arc42 documentation](https://docs.arc42.org/home/) — the 12 section names and purposes; the material is licensed CC BY-SA 4.0, so only the structure is used and all text is own wording.
- [Diataxis](https://diataxis.fr/) and [Diataxis: start here](https://diataxis.fr/start-here/) — the four types, their purposes, and the action/cognition and acquisition/application axes.
- [MADR](https://adr.github.io/madr/) — template sections, `NNNN-title-with-dashes.md` naming, status values, version 4.0.0, MIT or CC0 licence.
- [C4 model](https://c4model.com/) — the four levels (context, container, component, code).
- [Mermaid C4 diagrams](https://mermaid.js.org/syntax/c4.html) — the five C4 diagram types and their limitations (non-automatic layout, unfinished features).
- [GitHub docs: creating diagrams](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams) — Mermaid renders in Markdown files, issues and PRs; C4 is not listed as confirmed.
- [Write the Docs: docs as code](https://www.writethedocs.org/guide/docs-as-code/) — version control, plain text, review, automated tests for documentation.
- [OpenSpec: openspec-archive-change](https://github.com/Fission-AI/OpenSpec/blob/main/skills/openspec-archive-change/SKILL.md) (MIT, Fission AI; read) — the idea of closing a change into the long-lived record; the mapping to arc42, Diataxis and MADR is forja's own.
- Adapted with attribution (MIT, paraphrased): `living-docs-governance`, `architecture-decision-records` and `codebase-onboarding` from affaan-m/ECC (roles of constitution, map, status and history; one owner per fact; documentation as evidence); `documentation-and-adrs` from addyosmani/agent-skills (ADR timing and conventions); grill-with-docs and CONTEXT.md ideas from mattpocock/skills (shared glossary).
