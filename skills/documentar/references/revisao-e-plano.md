# System Documentation — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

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
