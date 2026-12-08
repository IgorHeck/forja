---
name: especificar
description: "Spec-driven development inside a forja change: writes proposal.md (why, what changes, capabilities, out of scope, assumptions) and the delta specs forja/changes/<name>/specs/<capability>/spec.md (ADDED / MODIFIED / REMOVED / RENAMED requirements, each with SHALL/MUST text and WHEN/THEN scenarios, behavior only, never technology); runs a clarify pass only for material ambiguity; ships proposal, delta-spec, checklist and principles templates. Modes: build, review (audits forja/specs coverage of an existing system), plan. Argument: the change or feature description, or review / plan. Triggers: especificar, escrever a spec, especificação, requisitos, critérios de aceite, cenários, proposta, delta de spec, esclarecer requisitos, nova feature, PRD, acceptance criteria, clarify, spec-driven. Not for: design and tasks (planejar), a loose idea (interrogar, explorar), MVP scope of a whole product (definir-mvp)."
license: MIT
metadata:
  department: processo
  argument-hint: "[review|plan] <change or feature description, or change name>"
  forja-version: "0.1.0"
---

# Specify (proposal and delta specs)

This department owns the written definition of what a change must do and why, before anyone decides how. The outcome it guarantees: a `proposal.md` and one delta spec per capability, inside `forja/changes/<name>/`, where every requirement is observable and testable, every scenario can become a test, every material ambiguity is resolved or visibly marked, and nothing names a technology.

The change flow is `explorar` / `interrogar` (idea) -> `propor` (fast path) or `especificar` (this skill) -> `impacto` -> `planejar` (design and tasks) -> `aplicar` -> `verificar` -> `arquivar`. The current behavior of the system lives in `forja/specs/<capability>/spec.md`; only `arquivar` writes there. This skill writes only inside `forja/changes/<name>/`.

## When to use
- A feature or behavior change that touches more than a few lines, or whose requirements exist only as a chat message, a vague issue or someone's head.
- The user asks for a proposal, spec, PRD, requirements, acceptance criteria or scenarios.
- A change folder exists and its `proposal.md` or `specs/` are missing, weak or stale.
- Clarifying requirements before `planejar`.

**Not for:** design decisions, data model and task list (`planejar`); an idea not yet formed (`interrogar`, or `explorar` for open investigation); product-wide MVP scope and roadmap (`definir-mvp`, `priorizar`); one-line fixes and typos (rigor `leve`: only a short proposal, no delta specs); how the system is built and operated (`documentar` owns `docs/`); Betha BFC/Groovy work (the separate `betha` plugin).

## Modes
- **build** — writes `proposal.md` and the delta specs of one change, runs clarification when needed, and a requirements checklist when asked. The default.
- **review** — audits an existing system's specification coverage: does `forja/specs/` exist, do the capabilities cover the shipped behavior, are the requirements testable, do they match what the code does. Output follows the Review Report in `../diretor/references/contract.md`.
- **plan** — as head of specification for a new project; output follows the Department Plan in the same contract. See "Plan: what this department delivers".

## Core principles
1. A spec states observable behavior, never implementation. Test: if the implementation can change without changing what users or neighbouring systems see, it does not belong in a requirement.
2. Every requirement is testable and every scenario is a candidate test case. "Fast" becomes "responds in under 200 ms at the 95th percentile".
3. Capabilities are named for durable behavior (`agendamento-online`), not for the work (`add-booking-endpoint`); one cohesive capability owns related requirements as the system evolves.
4. Ask only about material ambiguity (scope, observable behavior, compatibility, acceptance criteria); write a reasonable default under "Suposições" for the rest.
5. Match the ceremony to the stakes: a typo fix needs no requirements, a tenant-isolation change needs scenarios for the failure cases.
6. The project's principles outrank any change: they live in `forja/config.yaml` and every proposal is checked against them.

## Project principles (the old constitution)
The non-negotiable principles of the project (tenant isolation, money in integer cents, audited access to patient data, tests with every behavior change) are written once into `forja/config.yaml`: facts in `context`, enforceable rules in `rules` per artifact id (`proposal`, `specs`, `impact`, `design`, `tasks`). `mudanca iniciar` creates the file; this skill proposes the principles from `references/constitution.md` and shows them before they are written, and never edits `config.yaml` as a side effect of writing a proposal (changing it is `mudanca`). When writing a proposal, apply those rules and name any conflict.

## Workflow (build)
1. **Find the change.** Announce "Usando a mudança: <name>" (rule: one change = one folder = one intent; infer from the conversation, auto-select when only one is active, otherwise list and ask). If `forja/` does not exist, offer `mudanca iniciar` in one line and wait. If the folder `forja/changes/<name>/` does not exist and `propor` was not used, create it with `.forja.yaml` (created, rigor, `skip_specs: false`).
2. **Read the context.** `forja/config.yaml` (context and rules), the Project Profile if the diretor sent one, `CONTEXT.md`, `docs/decisoes/` or `docs/adr/`, existing `forja/specs/`, the other changes in flight (overlap check), and the user's request. Never ask what these answer.
3. **Scope and rigor check.** If the request bundles several independent intents (identity, billing, notifications), propose a split into separate changes (one intent you can state in a sentence). Confirm the rigor (`leve`, `padrao`, `completo`); at `leve` write only a 5 to 10 line proposal and stop. `skip_specs: true` only when no observable behavior changes.
4. **Inventory capabilities.** List the folders of `forja/specs/`, read the related ones in full (requirements and scenarios), and decide per capability: new, or modified (use the exact existing path). Reuse an existing capability instead of inventing a near-duplicate name.
5. **Draft `proposal.md`** from `references/proposal.md`: Por quê, O que muda (mark **BREAKING**), Capacidades (novas, modificadas), Fora do escopo, Suposições. Why and what, never how; one to two pages.
6. **Clarify** (see Rules, Clarification) only when a material ambiguity remains; otherwise record defaults under Suposições. Write each answer back into the proposal immediately.
7. **Write the delta specs**, one file per capability listed in the proposal, one at a time, saying in one line which capability is being written: `specs/<capability>/spec.md` from `references/delta-spec.md`. For MODIFIED, copy the whole existing requirement block from `forja/specs/` and edit it.
8. **Quality gate.** Run the quality bar in `references/delta-spec.md` and, when the area is risky (privacy, payments, accessibility, tenants), generate and run `references/checklist.md` against the specs. Fix failures.
9. **Show and stop.** Summarize: capabilities, requirement count per delta type, assumptions, open questions. Next step: `impacto` (if not yet done) then `planejar`. Do not apply; applying needs a new explicit request. Offer `/compact` only at this boundary (see `compacto`).

## Rules

### Proposal
1. `proposal.md` has exactly these sections: Por quê, O que muda, Capacidades (Novas, Modificadas), Fora do escopo, Suposições; keep it to 1-2 pages. The text is written in the language of `forja/config.yaml` (default Portuguese); headings and identifiers stay as in the template.
2. List a capability under Modificadas only when its requirements change (not when only the implementation does); each listed capability needs a delta spec file, and each delta file must be listed.
3. Every change declares at least one capability or sets `skip_specs: true` in `.forja.yaml`; never invent a requirement just to satisfy the rule.
4. Mark breaking compatibility changes with **BREAKING** in "O que muda" and say who is affected.
5. Always write "Fora do escopo"; "nothing is out of scope" is never true.

### Delta specs
6. Keep OpenSpec's English keywords exactly: `## ADDED Requirements`, `## MODIFIED Requirements`, `## REMOVED Requirements`, `## RENAMED Requirements`, `### Requirement: <name>`, `#### Scenario: <name>` (exactly four `#`), `**WHEN**`, `**THEN**` (`GIVEN`/`AND` allowed), so the folder stays compatible if `forja/` is renamed to `openspec/`. Descriptive text may be Portuguese.
7. A new capability's delta starts with `## Purpose` (one or two sentences, at least 50 characters). Never add `## Purpose` to a delta of an existing capability.
8. Each requirement states one behavior with SHALL or MUST (the Portuguese sentence may use "DEVE", but keep SHALL/MUST in English if the project wants OpenSpec validation), at most 500 characters before its first scenario; examples and edge cases go into scenarios. Use SHOULD only for a justified exception, MAY for genuinely optional.
9. Every requirement has at least one scenario with a trigger (`WHEN` or `GIVEN`) and an outcome (`THEN`); a scenario that restates the requirement tests nothing, so make it a specific situation with a specific result. Name the case in the title ("Rejeita token expirado", not "Teste 2").
10. Cover edge and error cases, not just the happy path: empty input, duplicates, concurrency, time zones, permissions, failure of an external system, large volumes.
11. MODIFIED carries the WHOLE updated requirement block (header through all scenarios), copied from `forja/specs/<capability>/spec.md`; partial content loses detail at archive. Never split, trim or rewrite existing text just to meet the length limit. If you only add a new concern, use ADDED.
12. REMOVED carries **Reason** and **Migration**; RENAMED uses `- FROM: ### Requirement: Old` and `- TO: ### Requirement: New`; removing the last requirement of a capability needs `retire_capabilities: true` in `.forja.yaml`.
13. Never name classes, functions, libraries, frameworks, tables or endpoints in a requirement; a technology constraint from the user goes to "Suposições" and later to `design.md`. Exception: a public contract that clients depend on (a documented endpoint or file format) may be named when its observable shape is the requirement.
14. For regulated data (patient data, payments) state the requirement in business terms and mark the exact legal basis or retention period as open unless an official source is cited; never invent legal numbers.
15. Use the project glossary from `CONTEXT.md`; a new term goes there once agreed.

### Clarification
16. Ask only when the answer changes scope, observable behavior, compatibility or acceptance criteria. Anything else becomes an assumption in the proposal.
17. Scan the proposal and specs against these categories (Clear, Partial, Missing): scope and out of scope, roles, entities and lifecycle, user flows and empty or error states, non-functional (performance, availability, security, privacy, compliance), integrations and failure modes, edge cases, terminology, testability of the scenarios.
18. Ask at most 5 questions in total, one per message, ranked by impact times uncertainty, in the `interrogar` format: a one-line why it matters, 2 to 4 options, a recommended option with a reason. The user may answer "recommended".
19. Keep at most 3 open questions ("a confirmar") in an approved proposal; turn the rest into assumptions. Update the file after each answer and remove the resolved marker.
20. End with a short coverage summary: resolved, deferred, clear, outstanding.

### Files and boundaries
21. Write only inside `forja/changes/<name>/` (`proposal.md`, `specs/<capability>/spec.md`, `.forja.yaml`). Never edit `forja/specs/` (archive does), project code, branches or issues.
22. Never overwrite a finished file that the user did not ask to redo; update in place. An artifact is "done" when it exists, is non-empty and has no `<!-- TODO` placeholder.
23. Never delete or renumber requirements silently after the plan exists: change them through MODIFIED or REMOVED and tell `planejar` so tasks stay aligned.

## Example (short)
Request: "pacientes devem poder agendar online". Delta for the new capability `agendamento-online` (the full template with Portuguese text is in `references/delta-spec.md`).
- Bad: "O sistema usa um componente de calendário e é rápido."
- Good: `### Requirement: Horários livres` "O sistema SHALL oferecer apenas horários em que o profissional escolhido está livre", with `#### Scenario: Horário ocupado não aparece`, `- **WHEN** o paciente abre a agenda de uma profissional com consulta às 10h`, `- **THEN** o horário das 10h não é oferecido`.
- Default written as assumption: janela de agendamento de 60 dias. Question kept: prazo de cancelamento (2 h, 24 h ou sem prazo), because it changes behavior.

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | `forja/` exists with `config.yaml` and `specs/` | `ls forja forja/specs` | medium |
| 2 | Every shipped capability (module, area) has a spec under `forja/specs/<capability>/spec.md` | Compare modules and routes in the code with the folders | high |
| 3 | Specs are named by durable capability, not by work item | Read folder names | low |
| 4 | Every requirement is one observable behavior with SHALL/MUST | Read each requirement; flag adjectives without a measure | high |
| 5 | Every requirement has at least one scenario with WHEN/THEN | Search for requirements with no `#### Scenario:` | high |
| 6 | Scenarios use exactly four `#` | `grep -n "^###\? Scenario" forja/specs -r` | high |
| 7 | Requirements cover errors, permissions and edge cases, not only the happy path | Read scenarios against the feature | medium |
| 8 | No technology names in requirements | Search for framework, library, table, class names | medium |
| 9 | Specs match what the code does | Compare scenarios with tests and code paths; list behavior with no spec and specs with no behavior | high |
| 10 | Every change in flight has a proposal and consistent capability list | Compare `proposal.md` capabilities with `specs/` folders | medium |
| 11 | Delta specs use ADDED/MODIFIED/REMOVED correctly against `forja/specs/` | MODIFIED headers exist in the main spec; ADDED headers do not | high |
| 12 | MODIFIED blocks are complete, REMOVED has reason and migration | Read the delta | medium |
| 13 | Requirements for sensitive data state privacy in business terms, legal terms cited or open | Read specs touching patient or payment data | high |
| 14 | Main specs have `## Purpose` and no leftover `TBD` or delta headers | `grep -rn "TBD\|## ADDED" forja/specs` | low |
| 15 | At most 3 open questions in approved proposals | Read "Suposições" and open items | medium |
| 16 | Project principles exist in `forja/config.yaml` and proposals respect them | Read `context` and `rules` | medium |
| 17 | Requirement length is at most 500 characters before the first scenario | Read long requirements | low |
| 18 | Archived changes still match `forja/specs/` (no drift) | Compare the last archived deltas with the main specs | medium |

## Plan: what this department delivers
**Applies:** yes for any project that will build features; `later` only for a pure spike with no users.

**Foundation phase**
- `forja/config.yaml` with `context` and the project principles in `rules` (privacy and tenancy, money handling, testing, security) agreed with the user, created through `mudanca iniciar` — acceptance: every proposal template reads them.
- A capability map when the product has several independent modules (module, responsibility, depends on, build order) — acceptance: approved; it fixes the folder names under `forja/specs/`.

**MVP phase**
- One change per MVP feature with `proposal.md` and delta specs, clarified — acceptance: quality bar passed, at most 3 open questions.
- Requirement checklists for risky areas (patient data, payments, accessibility) — acceptance: reviewed before `planejar`.
- After archive, `forja/specs/` holds the current behavior of every shipped capability.

**Growth phase**
- Changes that modify shipped behavior through MODIFIED deltas; periodic review of spec drift against the code — acceptance: each change links the capability it extends.

**Decisions the user usually has to make:** the project principles; how finely to split capabilities; which clarification answers to accept; whether legal rules for clinic data are confirmed (open until checked with official sources).

**Dependencies:** needs the product brief and `definir-mvp` scope; feeds `impacto`, `planejar`, `estimar`, `priorizar`, `tdd` and `virar-issues`; privacy specifics go to `lgpd`; screens to `jornadas-usuario`.

## Anti-patterns
- Writing the architecture inside the spec: it ties the requirement to a guess and hides the real need. Move it to `design.md`.
- Twenty questions in one go: ask the top few, default the rest.
- "The system should be fast and user-friendly": untestable. Give numbers.
- A capability named after the task (`add-login-endpoint`): name the durable behavior.
- MODIFIED with half a requirement: copy the whole block.
- Scenarios that only repeat the requirement, or only the happy path.
- One giant change for several intents: split it.
- A spec never updated after the design changes behavior: update the delta first, then the design.
- Principles of generic slogans ("write clean code"): keep only testable rules.

## Handoffs
- `explorar`, `interrogar` — before this skill when the idea is vague; they provide decisions and `CONTEXT.md` terms.
- `propor` — the fast path that produces proposal, specs, impact, design and tasks in one go; it uses this skill's templates.
- `impacto` — reads the proposal and specs and gathers the departments' impact notes.
- `planejar` — consumes proposal and specs; writes `design.md` and `tasks.md`.
- `decidir` — decisions surfaced by clarification that need a real comparison.
- `mudanca` — creates `forja/` and `config.yaml`, shows status.
- `arquivar` — syncs the deltas into `forja/specs/` after the change is done.
- `definir-mvp`, `priorizar`, `jornadas-usuario` — product scope and journeys feed the proposal.
- `lgpd`, `trilha-auditoria`, `documentos-legais` — privacy, audit and legal requirements.
- `diretor` — summons this department in plan or review mode.

## Sources
- OpenSpec (MIT, Fission AI): `schemas/spec-driven/schema.yaml` (proposal and specs instructions: sections, capabilities contract, delta operations, scenario format, 500-character limit, Purpose rule, MODIFIED workflow), `schemas/spec-driven/templates/`, `docs/writing-specs.md` and `docs/concepts.md`. Adapted in own words; forja uses no OpenSpec CLI. Local clone: `/home/claude/novos/Fission-AI_OpenSpec`.
- [Fission-AI/OpenSpec](https://github.com/Fission-AI/OpenSpec) (MIT) — the upstream project and its writing-specs guide.
- [github/spec-kit](https://github.com/github/spec-kit) (MIT) — clarify taxonomy and question rules, requirement-quality checklists, constitution idea; shortened and adapted.
- [spec-kit: spec-driven.md](https://github.com/github/spec-kit/blob/main/spec-driven.md) — specs as the source of truth.
- [addyosmani/agent-skills: spec-driven-development](https://github.com/addyosmani/agent-skills) (MIT) — capability map for multi-capability requests, surfacing assumptions.
- [RFC 2119](https://www.rfc-editor.org/rfc/rfc2119) — meaning of MUST, SHALL, SHOULD and MAY.
