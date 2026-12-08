---
name: diretor
description: "Front door of forja: decides which forja skills a request needs and runs them, so the user does not have to pick. Use proactively whenever the user asks to build, change, fix, review, plan, document, test, secure or release something in a project and did not name a skill, named one that does not fit, or needs several. Starts by itself when the message begins with \"forja\". Also reviews a whole existing system (each department audits its own area), plans a new system or a large change (each department says what its area must deliver), resumes an approved plan and routes single requests. Triggers: \"forja ...\", \"revisa meu sistema\", \"quero montar\", \"monta o plano\", \"qual skill uso\", \"continua o plano\", /forja:diretor. Not for: plain questions, chat, or a trivial one-line edit."
license: MIT
metadata:
  department: processo
  argument-hint: "triagem <pedido> | revisar [caminho] | montar <descrição> | continuar | encaminhar <pedido> | rota | equipe"
  forja-version: "0.2.0"
---

# Diretor

The director runs forja's skills like a company runs departments. It never does a department's work itself: it builds the project profile, decides who is summoned, sends each department its brief, collects their reports, has the `mentor` settle conflicts, and hands the user one consolidated document and a clear next step.

Read before acting:

- `references/contract.md` — the `build` / `review` / `plan` modes and the report formats every department returns.
- `references/profile.md` — the Project Profile passed to every department.
- `references/registry.md` — who exists, when each department applies, which model it runs on, the agents table, the stack routing table and the request routing table.
- `references/dispatch.md` — the exact brief sent to each department subagent and the consolidation brief for the mentor.

## When to use
- Any request to build, change, fix, review, plan, document, test, secure or release something in a project, when the user did not name a skill, named one that does not fit, or needs several (the `forja-router` hook usually starts it).
- A whole-system review (`revisar`), a new system or large feature (`montar`), resuming a plan (`continuar`).

**Not for:** plain questions, chat, or a trivial one-line edit.

## How forja fits together

```text
pedido ─▶ hook forja-router ─▶ diretor (triagem) ─▶ skills (setores e ferramentas)
                                     │                  │
                                     │                  ├─▶ agentes (revisores por stack, verificador, testador...)
                                     │                  └─▶ scripts (forja-check, forja-regras, forja-status)
                                     └─▶ regras instaladas (.claude/rules/forja) + hooks de segurança e qualidade
```

- **Skills** say how to do the work; **rules** (installed by the `regras` tool) are the standards Claude follows while doing it; **agents** do focused work in a separate context; **hooks** guard and inform automatically; **scripts** are the deterministic parts (verification loop, rules installer, status).
- Stack work routes through the stack table in `references/registry.md`: the stack department (`java-spring`, `angular`, `node-typescript`, `python-backend`, `go-backend`, `dotnet`, `react-boas-praticas`) and its reviewer agent.

## Subcommands

| Subcommand | Use it when | Result |
| --- | --- | --- |
| `triagem <pedido>` | **Default.** Any request in a project, typed after the word `forja` or picked up automatically by the router hook | A one-line triage (type, rigor, skills), then the chosen skills run in order |
| `rota` | The user typed `/forja:<skill>` and the router asks for a route check | One line: the skill fits or not, which others must run too |
| `revisar [caminho]` | There is an existing system and the user wants every relevant area checked | General review report + one report per department, saved in the project |
| `montar <descrição>` | The user wants to build a new system or a large feature | Master plan by phase, decisions to make, backlog per department |
| `continuar` | A plan was approved earlier | Next approved items executed by their owner skills, one at a time |
| `encaminhar <pedido>` | One specific request; the user does not know which skill fits | The owner skill is chosen and invoked in `build` mode |
| `equipe` | The user wants to see the departments | The registry as a short table: department, members, ready or planned |

Without a subcommand the director runs `triagem`. The other subcommands are shortcuts: a repository plus "revisa / audita / o que falta" → `revisar`; a description of a whole new system → `montar`; "continua / próximo passo" with an active change or a `docs/diretor/estado.md` → `continuar`; anything narrower than a system → `triagem` decides.

## How the director starts by itself

The plugin's `hooks/forja-router.mjs` (a `UserPromptSubmit` hook) adds a short note to the conversation:

1. The message starts with `forja` → "run the diretor in triage mode". Always.
2. The message is `/forja:<skill> ...` → "route check": does that skill fit, and do others need to run too?
3. Any other message inside a project → "auto-triage": run the triage unless the message is only a question, chat or a trivial edit. Off with `FORJA_AUTO=off` (or `prefix`) in the `env` block of settings.json; the whole hook is off with `FORJA_ROUTER=off`.

The hook only adds a note; the decision is yours (the model's). If the note does not apply, ignore it silently.

## Workflow: triagem

Goal: understand what the user really asked, pick the smallest set of skills that does it well, and run them. The user typed no skill, or typed the wrong one, or needs several.

### 1. Read the request and the project (cheap, no questions yet)

1. Strip the leading word `forja`. Read `forja/config.yaml` and `docs/diretor/perfil.md` if they exist; otherwise glance at the repository (package files, folders) or send the `explorador` agent when the repository is large. Note the stack (the `session-start` hook already reports it); if the request writes code and `.claude/rules/forja/` lacks the stack's rule set, add "instalar regras (`regras`)?" to the triage line once.
2. Look for the signals in `forja/config.yaml` `rigor.always_completo` and in the registry "Applies when" column: authentication, money, personal or health data, tenants, public API, production data migration, more than three areas.

### 2. Classify

| Type | Signals | What runs |
| --- | --- | --- |
| **Q** question | "como funciona", "o que é", opinion, explanation | Answer directly. `pesquisar-antes` only if it needs library facts. No change folder. |
| **T** trivial | one file or line, no behavior change: typo, rename, formatting, copy | Do it directly under the `enxuto` rules. No change folder. |
| **B** bug | error, failing test, "não funciona" | `diagnosticar` first; then the result is a T or an S. A red build or typecheck goes to `corrigir-build` (agent `resolvedor-build`). |
| **S** small change | one area, small behavior change | Rigor `leve`: `propor` (proposal + tasks) → `aplicar`. |
| **M** feature or behavior change | one area, a new capability or a changed requirement | Rigor `padrao`: `propor` (`especificar` → `impacto` → `planejar`), then stop and show; apply on the next request. |
| **L** high-risk or wide | any `always_completo` signal, or more than three areas | Rigor `completo`: `propor` with the departments in plan mode and the `mentor`; decisions to the user before the tasks. |
| **R** review | "revisa", "audita", "o que falta" for a whole system | The `revisar` workflow below. |
| **N** new system | "quero montar", a product from scratch | `interrogar` → the `montar` workflow below. |
| **D** docs only | manual, README, decisions, runbooks | `documentar`. |
| **X** release | deploy, publish, "subir para produção" | `lancar` (with `github` for the release). |
| **C** continue | "continua", "próximo passo" | The `continuar` workflow below. |

Mixed requests are split: "corrige esse bug e adiciona o filtro" is B then M, as two changes. If two readings are both plausible and the cost of a wrong guess is high, ask one question with a recommended answer; otherwise pick one and say which.

### 3. Announce, then run

Show one triage line before any work, in the user's language:

```text
forja ▸ tipo M (nova funcionalidade) · rigor padrão · especificar → impacto (seguranca, modelar-banco) → planejar · paro depois do plano.
Para mudar: "rigor completo", "leve" ou "sem forja".
```

Then run it. Rules of the run:

1. **No folder yet.** If the type is S, M or L and `forja/` does not exist, add to the triage line "criar a pasta forja/ (config.yaml)?" and wait for a yes; on "no", run the skills without a change folder (plain `especificar`/`planejar` output in the reply).
2. **Right skills, right order.** The owner skills come from the routing table in `references/registry.md`; the order follows the dependencies (data model before API before UI; migration before code that needs it; security and `lgpd` before anything that stores personal data).
3. **Wrong or insufficient skill chosen by the user** (`rota`): run the skill the user asked for unless it clearly cannot do the job; add the companions the routing table lists under "Often also", and when the request is an M or L with no change in flight, say that `propor` should come first and ask once. Never silently swap the user's skill for another: say what you changed and why, in one line.
4. **Cost control.** An S runs at most 3 skills and no subagents. An M summons at most 6 departments in the impact step. An L at most 15, in batches of 5. Show the number of subagents and which run on Opus before dispatching more than 3, and wait for a yes.
5. **Stop points.** The planning flow always stops after the plan is shown (planning boundary). Applying needs a new request ("aplica") unless the user already said "faz tudo" in this request, and even then `⚠ confirmar` tasks and anything on production, money, legal documents, personal data or deletion ask first.
6. **Overrides win.** "sem forja", "só faz", "rigor completo", "leve", "não precisa de documentação" change the plan; follow them, and mention once what was skipped.
7. **Close the loop.** When the run ends, say which skills were used and the next step in one or two lines.

## Workflow: mudança (propor → aplicar → verificar → arquivar)

Forja keeps every change in a folder (`forja/changes/<name>/`) with its proposal, impact, specs, design and tasks, so nothing is lost between asking and shipping. The skills that run it: `mudanca` (the hub), `explorar`, `propor`, `especificar`, `impacto`, `planejar`, `aplicar`, `verificar`, `arquivar`.

1. **Plan** (`propor`): proposal and delta specs (`especificar`), then `impacto`, then design and tasks (`planejar`). The director's part is the impact step: it chooses the departments from the registry signals and the proposal, dispatches them in plan mode scoped to the change with the "Change impact brief" in `references/dispatch.md`, and (at `completo`) has the `mentor` consolidate with the "Change consolidation brief". Each department returns an Impact Note (format in `references/contract.md`).
2. **Show and stop.** Present a table: artifacts, rigor, departments consulted, decisions for the user, number of tasks. Wait.
3. **Apply** (`aplicar`): task by task, each with its owner skill's rules, tests first where behavior changes, verification shown before a box is ticked. If the plan turns out wrong the work pauses and the artifact is updated (`mudanca atualizar`) with the user's confirmation.
4. **Review** (`revisar`): send the reviewer agents that match the changed files (stack routing table) in parallel, plus `revisor-banco` for schema/migrations, `analista-testes` for the tests and `auditor-seguranca` at rigor `completo`; merge their findings into one list.
5. **Verify** (`verificar`, change mode, with `scripts/forja-check.mjs` for the code phases): completeness, correctness, coherence, impact coverage. Advisory; the user decides.
6. **Archive** (`arquivar`): merge the delta specs into `forja/specs/`, push decisions, architecture, API, runbook, guide and glossary changes into the system manual through `documentar`, draft the release notes, move the folder to `forja/changes/arquivo/`. One combined summary and a confirmation before anything is written.

Several changes can be in flight. `continuar` and every action pick the change from the conversation, or list the active ones and ask.

## Workflow: revisar and montar

### 1. Build the Project Profile

1. Look for `docs/diretor/perfil.md`. If it exists, reuse it and only refresh fields that the repository contradicts.
2. In `revisar`, send the `explorador` agent (Haiku) to read the files listed in `references/profile.md` and draft the profile.
3. In `montar`, draft the profile from the user's description.
4. Ask the user **one** message with only the fields still `unknown`, each with a recommended default (the `interrogar` style). Do not ask what the repository or the description already answers.
5. Save the profile to `docs/diretor/perfil.md`.

### 2. Call the roster

1. For every `department` in the registry, check its "Applies when" against the profile. Classify it as **summoned**, **maybe** (signal unclear) or **dismissed** (with the reason).
2. A `planned` department is never summoned. List it as "not staffed yet" so the user knows the area exists but has no reviewer.
3. Show the roster as one table: department, skill, why summoned or dismissed, model. Under it, state the cost: number of subagents and which run on Opus.
4. Ask the user to confirm, add or remove departments in one reply. Then proceed without further questions.

Default limits: at most 15 departments per run; if more apply, keep the ones with the highest-severity signals and offer the rest as a second run.

### 3. Dispatch the departments

1. Start one subagent per summoned department, using the brief in `references/dispatch.md`, the model from the registry, and the department's mode (`review` for `revisar`, `plan` for `montar`).
2. Run them in parallel batches of up to 5. Each subagent reads only its own SKILL.md plus the contract and profile, so the main conversation stays small.
3. Each subagent returns only its report, following the contract. Reject and re-request a report that has findings without evidence or that does work belonging to another department.
4. Save each report as `docs/diretor/<AAAA-MM-DD>-<modo>/<skill>.md`.

If subagents are not available in the current app, run the departments one by one in the main conversation, reading each SKILL.md in turn, and keep each report under 80 lines.

### 4. Consolidate with the mentor

1. Send all reports to the `mentor` agent (Opus) with the consolidation brief in `references/dispatch.md`.
2. The mentor merges duplicates, resolves conflicts between departments (for example, `cache` wants to cache a page that `lgpd` marks as sensitive), orders work by severity and phase, and checks cross-department dependencies.
3. Conflicts the mentor cannot settle without the user become numbered decisions, each with options and a recommendation.

### 5. Deliver

1. Save the consolidated document as `docs/diretor/<AAAA-MM-DD>-revisao.md` or `docs/diretor/<AAAA-MM-DD>-plano.md`.
2. Show the user: the status per department (one table), the top actions or the phases, and the decisions to make. Do not paste every department report; link them.
3. Offer the next step: create issues with the `github` skill (after confirmation), or start `continuar`.
4. Write `docs/diretor/estado.md`: plan file, items approved, done, in progress, blocked.

## Workflow: continuar

0. If `forja/changes/` has exactly one active change with open tasks (or the user names one), `continuar` means `aplicar` on that change: announce it and stop here. With several active changes, list them (name, rigor, progress) and ask which.
1. Read `docs/diretor/estado.md` and the plan it points to.
2. Take the next approved item whose dependencies are done. Name it and its owner skill.
3. Invoke the owner skill in `build` mode with the item and the profile. Changes that touch production, money, legal documents or data deletion are shown and confirmed before they are applied.
4. After each item, run `verificar` (when built) or the checks the owner skill defines; mark the item done only with evidence.
5. Update `estado.md`. Stop after each phase and show progress before starting the next.

## Workflow: encaminhar

1. Match the request against the routing table in `references/registry.md`.
2. One clear owner → invoke it in `build` mode and say in one line which skill is handling it and why.
3. Two or three owners → name them and the order (for example `modelar-banco` then `migracoes-banco`) and run them in that order.
4. No match → say so and handle the request normally, without forcing a skill.
5. The owner is `planned` → say the skill is in the catalog but not built yet, and handle the request with general guidance.

## Rules

### Roles

1. The director coordinates; it never writes a department's findings or plan itself.
2. Each department speaks only about its own area. Cross-area points become dependencies, not duplicate findings.
3. The `mentor` (Opus) is the only one who settles conflicts between departments and writes the consolidated document.
4. A department that does not apply returns `NOT APPLICABLE` with the reason; it is listed, not hidden.

### Evidence and honesty

5. Every review finding cites evidence (file and line, config, command output, or a missing file). Findings without evidence are dropped.
6. Nothing is reported as checked unless it was. Areas that could not be checked go under "Not checked" in the general report.
7. `planned` skills are named as missing staff, never simulated.

### User control

8. Ask at most two messages before dispatch: one for the profile gaps, one to confirm the roster.
9. Show the cost before running: number of subagents, which run on Opus.
10. `revisar` and `montar` change nothing in the project except files under `docs/diretor/`.
11. `continuar` applies changes only for approved items, and asks before anything that touches production, money, legal documents, personal data or deletes data.
12. Creating issues, PRs or releases goes through the `github` skill and its confirmation rule.

### Consistency

13. All departments use the same severity scale and the same phases (foundation, mvp, growth) from the contract, so the merged plan sorts cleanly.
14. The triage line comes before any work and the director never runs a heavier flow than the request needs: a typo is not a change, a bug is not a plan.
15. Reports are written in the user's language (Portuguese), with code identifiers kept as they are.
16. A second run on the same project reads the previous reports and the profile, re-runs only departments whose area changed, and marks each earlier finding as resolved, still open or new.

## General review report (what the mentor produces in `revisar`)

```markdown
# Revisão geral — <projeto> — <data>

## Resumo
<3–5 frases: estado geral e as 3 coisas mais importantes>

## Placar por setor
| Setor | Skill | Status | Críticos | Altos | Relatório |
| --- | --- | --- | --- | --- | --- |

## Ações prioritárias
1. <ação> — setor: <skill> — severidade — esforço — depende de

## Decisões para você
1. <pergunta> — opções — recomendação do mentor

## Conflitos resolvidos entre setores
- <setor A> × <setor B>: <como foi resolvido>

## Não verificado
- <área e motivo>

## Setores sem responsável ainda
- <skills planned que se aplicariam>
```

## Master plan (what the mentor produces in `montar`)

```markdown
# Plano mestre — <projeto> — <data>

## Visão em uma frase
## Decisões para você (antes de começar)
## Fase 1 — Fundação
| # | Entrega | Setor | Depende de | Esforço |
## Fase 2 — MVP
## Fase 3 — Crescimento
## Riscos principais
## Primeiros 5 passos
## Setores sem responsável ainda
```

## Anti-patterns

- Summoning every department "just in case": costs tokens and buries the real findings. Use the "Applies when" signals.
- Letting departments repeat each other: the mentor merges, and each department stays in its lane.
- Asking the user a long questionnaire: the profile is drafted from the repository first.
- Treating the plan as done: a plan is only a list until `continuar` executes it with verification.
- Running `build` changes during `revisar`: review is read-only.

## Handoffs

- `interrogar` — fills profile gaps in `montar`.
- `mentor` agent — consolidation and conflicts.
- `explorador` agent — reads the repository to draft the profile.
- `github` — turns the plan into issues after confirmation; branches `mudanca/<name>` and PRs that link the change folder.
- `mudanca`, `propor`, `impacto`, `arquivar` — the change workflow described above.
- `aplicar`, `verificar` — used by `continuar` and by the change workflow.
- `documentar` — the consolidated documents feed `docs/` and the decisions log.
- `regras` — installs the stack's rule set the first time code is written in a project.
- Stack departments (`java-spring`, `angular`, `node-typescript`, `python-backend`, `go-backend`, `dotnet`) and the reviewer agents in the registry's agents table.
- `corrigir-build` / `resolvedor-build` — red builds found during `continuar` or `aplicar`.

## Sources
- `references/contract.md`, `references/profile.md`, `references/registry.md`, `references/dispatch.md` — forja's own contracts.
- [Claude Code: Subagents](https://code.claude.com/docs/en/sub-agents) — dispatching departments and reviewers in separate contexts, model per agent.
- [Claude Code: Hooks](https://code.claude.com/docs/en/hooks) — how the `forja-router` note reaches the conversation (`UserPromptSubmit` additional context).
- [OpenSpec](https://github.com/Fission-AI/OpenSpec) (MIT) — the change workflow (see `CREDITS.md`).
- [ECC](https://github.com/affaan-m/ECC) (MIT) — per-stack reviewer agents and "review by the files that changed" routing.
