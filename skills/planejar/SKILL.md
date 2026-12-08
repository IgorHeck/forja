---
name: planejar
description: "Inside a forja change, turns proposal, delta specs and impact.md into design.md (only when the rigor rules require it: cross-cutting, new dependency, data model, security/performance/migration, ambiguity) and tasks.md (small checkbox tasks in dependency order, each with a verification and an owner skill, groups that land their own tests and docs, risky tasks marked for confirmation, a follow-up section). Assigns the owner skill per task and checks that every impact.md row has a task or a recorded decision. Large plans go through the mentor agent. Argument: the change name (optional). Triggers: planejar, plano técnico, design da mudança, quebrar em tarefas, lista de tarefas, tasks.md, design.md, como vamos construir, implementation plan, task breakdown, vertical slices. Not for: proposal and specs (especificar), the impact survey (impacto), executing the tasks (aplicar), GitHub issues (virar-issues)."
license: MIT
metadata:
  department: processo
  role: tool
  argument-hint: "[change-name]"
  forja-version: "0.2.0"
---

# Design and break down (planejar)

Decides how to build what the specs describe, then splits the work into small, ordered, verifiable tasks. Output: `design.md` (when required) and `tasks.md` in `forja/changes/<name>/`. It reads `proposal.md`, the delta specs and `impact.md` first, and it writes no application code. This is the `design` and `tasks` artifacts of the change flow.

## When to use
- A change has its proposal and delta specs (and, at `padrao` or `completo` rigor, `impact.md`) and needs a technical approach and a task list.
- A plan changed (a spec, the impact, a decision) and `design.md` or `tasks.md` must be updated or extended.
- A task is too big to start directly and needs a dependency-ordered breakdown.
- The user is in plan mode and wants the approach reviewed before editing.

**Not for:** the what and why (`especificar`); the impact survey (`impacto`); running the tasks (`aplicar`); creating GitHub issues (`virar-issues`); a single hard technology choice (`decidir`); a trivial change that needs no plan (`enxuto`, or rigor `leve` with a short `tasks.md`).

## Core principles
1. The plan serves the specs: nothing is planned that no requirement or impact row asks for.
2. Design only when it earns its place. Without a design trigger, say so in `impact.md` and write only `tasks.md`.
3. Vertical slices, not layers: each slice crosses schema, logic, interface and tests and works on its own.
4. A task is one small action with a checkable result and an owner skill whose rules govern it.
5. Each group lands its own tests and docs; a final "tests and docs" dump group is how failures cascade back through every earlier group.
6. The reader of the plan has not seen this codebase: decisions, paths and signatures are written down, not implied.

## Workflow
1. **Find the change** and announce "Usando a mudança: <name>" (infer, auto-select when one is active, else list and ask). Stop and send the user to `especificar` if `proposal.md` is missing or its specs list is empty without `skip_specs: true`; to `impacto` if rigor is `padrao` or `completo` and `impact.md` is missing (offer, do not force).
2. **Load inputs.** `forja/config.yaml` (context and `rules.design` / `rules.tasks`), `proposal.md`, every delta spec, `impact.md`, `forja/specs/` of the touched capabilities, `CONTEXT.md`, relevant ADRs, and the code the change will touch. Check open questions in proposal and impact: anything that changes what gets built is resolved with the user now, never baked in as an assumption.
3. **Decide whether `design.md` is required** (see Rules, Design). Required at rigor `completo`. State the decision in one line.
4. **Write `design.md`** from `references/design.md` when required: Contexto, Objetivos / Não-objetivos, Decisões (choice, why, alternatives), Riscos / Trade-offs, Plano de migração, Perguntas em aberto. A choice that is expensive to reverse goes to `decidir`, and the result is recorded in "Decisões".
5. **Slice.** Map the dependency graph, then cut vertical slices in spec order (the most valuable first). Foundation tasks are only what every slice needs.
6. **Write `tasks.md`** with `references/tasks.md`: groups, checkbox tasks with verification and `(skill: x)`, `⚠ confirmar` where required, and "Depois de aplicar".
7. **Assign owners** using the owner-skill table (Rules, Owner skills). Every task has a skill or `(skill: nenhuma)` with a reason.
8. **Coverage check** (read-only): every scenario of every delta spec is exercised by a task verification; every `impact.md` row (sections 1, 2, 4 to 8) has a task or a recorded decision (in `design.md` "Decisões" or in `impact.md` "Decisões em aberto"). Report gaps with severity; a conflict with `config.yaml` rules is critical. Fix `tasks.md`; if the specs are wrong, go back to `especificar`.
9. **Review.** For a large plan (more than about 15 tasks, new architecture, data migration, money, patient data, or rigor `completo`) send it to the `mentor` agent for a second opinion.
10. **Show and stop.** Summarize slices, task count, risks, decisions pending the user, the `⚠ confirmar` tasks. Never start implementing; `aplicar` needs a new explicit request. The `planejador` agent can do steps 2 to 8 read-only.

## Rules

### Design
1. Write `design.md` only when any applies: cross-cutting change (several services or modules) or new architectural pattern; new external dependency; data model change; security, performance or migration complexity; ambiguity that benefits from technical decisions before coding. Otherwise skip it and write in `impact.md` that it was skipped and why.
2. Contexto holds only current state and constraints needed to explain the approach and points to `proposal.md` for motivation; Objetivos / Não-objetivos add design-level boundaries, never restate the proposal.
3. Every Decisão states the choice, why, and the alternatives considered. Decisions made during the change are recorded here and become MADR records in `docs/decisoes/` at archive; use `decidir` for the hard ones.
4. Riscos use the form `[risco] → mitigação`. Plano de migração covers deploy order, rollback and data backfill, or says "não se aplica".
5. Perguntas em aberto hold only questions that can safely be answered later without changing specs, approach or tasks; anything else is asked now.
6. Keep it short: focus on architecture and approach, never line-by-line implementation; link to specs and impact instead of restating them.

### Tasks
7. Format exactly: `# Tarefas`, then `## N. <grupo>`, then `- [ ] N.M <task> — verificação: <how> (skill: <name>)`. Only checkbox lines are tracked: `- [x]` or `- [X]` is done; any other marker counts as not done; a line without a checkbox is not tracked.
8. Keep tasks small (one session, about 1 to 5 files); "and" in a title means two tasks. Order them by dependency and cut vertical slices; a "all models, then all services, then all UI" breakdown is rejected.
9. Every task states how to verify it (a test, command, observable behavior or delivered artifact) in its own line; a separate verification task exists only for broader integration that spans several tasks.
10. Every group lands its own tests and its own docs (the docs rows of `impact.md` section 7 that belong to its work); a group with neither (scaffolding, dependency setup) carries neither. There is no final "tests and docs" group; a last group is for integration checks only.
11. Tests come first inside each slice (failing test, then implementation) unless the specs say otherwise; use `tdd`.
12. Put risky or unknown work early (spikes, external integrations, migrations) and add a checkpoint after each slice.
13. A wide mechanical change (rename a column, retype a shared symbol) is sequenced as expand, migrate in batches, contract.
14. A task that touches production, money, legal documents or data deletion carries `⚠ confirmar` and needs a yes from the user before `aplicar` runs it; database changes are their own tasks owned by `migracoes-banco`.
15. "Depois de aplicar" is plain bullets (not tracked) with archive, docs sync from `impact.md` section 7, release notes and rollout: `arquivar`, `documentar`, `notas-cliente`, `lancar`.
16. Never edit the proposal or the delta specs from here; if they are wrong, say what must change and go back to `especificar`. Never overwrite a finished `design.md` or `tasks.md` the user did not ask to redo: update in place and keep checked boxes.

### Owner skills
17. Every task names the forja skill whose rules govern it, so `aplicar` loads that skill before editing. Use this table; pick the most specific:

| Kind of task | `(skill: ...)` |
| --- | --- |
| Table, column, index, constraint, Prisma schema | `modelar-banco` |
| Migration or backfill on real data | `migracoes-banco` (plus `migracao-dados` for imports) |
| Tenant isolation, per-clinic scoping | `multi-tenant` |
| Endpoint, contract, versioning, errors | `api-design` |
| Login, sessions, roles, permissions | `auth` |
| Authorization review, secrets, input validation, hardening | `seguranca` (secrets: `segredos-config`) |
| Patient data, consent, retention | `lgpd` (audit log: `trilha-auditoria`) |
| Queues, scheduled jobs, retries | `jobs-filas` |
| Webhooks and third-party integrations | `integracoes-webhooks` |
| File upload and storage | `upload-arquivos` |
| E-mail, WhatsApp, push messages | `emails`, `whatsapp`, `notificacoes` |
| Payments, invoices | `pagamentos-brasil` or `pagamentos-polar`, `nota-fiscal` |
| UI screens, components, accessibility | `design-ui`, `shadcn`, `react-boas-praticas` |
| Feature flag, gradual rollout | `feature-flags` |
| Tests written before or with code | `tdd` (browser checks: `testar-webapp`, load: `testes-carga`) |
| Performance work | `performance` |
| Containers, CI, infrastructure | `containers-ambientes`, `infra-como-codigo` |
| Metrics, logs, alerts | `observabilidade` |
| Docs of the system manual | `documentar` |
| Customer-facing notes | `notas-cliente` |
| Release, deploy, rollback | `lancar` |
| Dependency upgrades | `atualizar-dependencias` |
| Git and branches | `git-seguro` |
| Anything else | `(skill: nenhuma)` and say why |

### Coverage
18. Every `impact.md` row in sections 1 (where), 2 (impacted), 4 (data), 5 (security), 6 (tests), 7 (docs) and 8 (rollout), and every "Tarefas a incluir" line from the departments, is traced to a task, or to an explicit decision (a line in `design.md` "Decisões" or `impact.md` "Decisões em aberto" saying it is deferred or declined, with the reason). Add the trace as a short table in the summary, not in `tasks.md`.
19. Every scenario in the delta specs appears in some task's verification; unmapped scenarios are reported as gaps.
20. Use exact versions and facts from project files and official docs; mark unverified facts as open questions. Do not plan beyond the specs (apply `enxuto` thinking); do not bulk-create issues or branches here.

## Example (output)
```text
Usando a mudança: add-agendamento-online (rigor: padrao)
design.md: necessário (muda o modelo de dados). tasks.md: 3 grupos, 9 tarefas, 1 ⚠ confirmar.
Cobertura: 8/8 linhas do impact.md com tarefa ou decisão; 6/6 cenários verificados.
```
```markdown
# Tarefas

## 1. Modelo de dados
- [ ] 1.1 Adicionar a tabela `consulta` com `clinic_id` e a migração — verificação: migração aplica em banco vazio e o teste de isolamento por clínica passa (skill: modelar-banco)
- [ ] 1.2 Aplicar a migração no banco de produção — verificação: `prisma migrate status` limpo ⚠ confirmar (skill: migracoes-banco)

## 2. Marcação pelo paciente
- [ ] 2.1 Teste falhando "horário ocupado não aparece" e a lógica que o satisfaz — verificação: `npm test -- agenda` passa (skill: tdd)
- [ ] 2.2 Documentar o endpoint `POST /consultas` em `docs/api/consultas.md` — verificação: o exemplo do doc roda como escrito (skill: api-design)

## Depois de aplicar
- Arquivar a mudança e sincronizar `docs/api/` e `docs/decisoes/` (arquivar).
```

## Anti-patterns
- A design that restates the proposal with technology words added.
- Layer-by-layer tasks that cannot be demoed until the last one.
- Tasks like "implementar backend" with no files, verification or owner skill.
- A final group "testes e documentação" that collects what earlier groups owed.
- Writing `design.md` for a copy fix, or skipping it for a data model change.
- Ignoring an `impact.md` row because it is inconvenient: add a task or record the decision.
- Marking `- [x]` before the verification ran.
- Planning without reading the existing code, then proposing a parallel architecture.
- Approving a huge plan without a second opinion.
- Fixing the plan silently when the spec was the problem.

## Handoffs
- `especificar` — owns proposal and delta specs; receives requirement gaps found in the coverage check.
- `impacto` — produces `impact.md`, whose rows this skill must cover.
- `decidir` — hard choices; the result goes to `design.md` "Decisões".
- `modelar-banco`, `api-design`, `migracoes-banco`, `multi-tenant` and the other owners in the table — their rules govern the tasks.
- `estimar` — turns the task list into an estimate.
- `aplicar` — executes `tasks.md` and updates the checkboxes.
- `arquivar` — turns "Decisões" into MADR records and syncs docs after the change.
- `virar-issues` — publishes groups as GitHub issues after user confirmation.
- `mudanca` — status of the change (artifact states, task progress).
- Agent `planejador` — read-only drafting of `design.md` and `tasks.md`; `mentor` — second opinion on large plans.

## Sources
- OpenSpec (MIT, Fission AI): `schemas/spec-driven/schema.yaml` design and tasks instructions (when design is required, sections, checkbox format and what counts as done, verification per task, groups land their own tests and docs, follow-up section) and `schemas/spec-driven/templates/`. Own wording; forja does not use the OpenSpec CLI.
- [Fission-AI/OpenSpec](https://github.com/Fission-AI/OpenSpec) (MIT) — upstream project.
- [github/spec-kit](https://github.com/github/spec-kit) (MIT) — constitution gate idea, research then design, cross-artifact analysis.
- [obra/superpowers: writing-plans](https://github.com/obra/superpowers) (MIT) — plans for a reader who has not seen the code, bite-sized steps with exact files and tests.
- [addyosmani/agent-skills: planning-and-task-breakdown](https://github.com/addyosmani/agent-skills) (MIT) — dependency graph, vertical slicing, task sizing, checkpoints.
- [mattpocock/skills: to-tickets](https://github.com/mattpocock/skills) (MIT) — tracer-bullet slices and expand-migrate-contract for wide refactors.
