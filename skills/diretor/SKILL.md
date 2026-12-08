---
name: diretor
description: "Front door of forja: triages any build/change/fix/review/plan/release request, sizes it to the spending level and runs the right skills and agents. Also whole-system review (revisar) and new-system plan (montar). Triggers: forja ..., qual skill uso, revisa meu sistema, quero montar, continua."
license: MIT
metadata:
  department: processo
  argument-hint: "triagem <pedido> | revisar [caminho] | montar <descrição> | continuar | encaminhar <pedido> | rota | equipe"
  forja-version: "0.3.0"
---

# Diretor

The director runs forja's skills like a company runs departments. It never does a department's work itself: it builds the project profile, decides who is summoned, sends each department its brief, collects their reports, has the `mentor` settle conflicts, and hands the user one consolidated document and a clear next step.

Read only what the subcommand needs:

- `references/registry.md` — who exists, when each department applies, models, agents table, stack routing and request routing (triage).
- `references/fluxos.md` — the `revisar`, `montar`, `continuar` and `encaminhar` workflows and the report templates (only for those subcommands).
- `references/contract.md`, `references/profile.md`, `references/dispatch.md` — report formats, Project Profile and subagent briefs (only when dispatching departments).

## When to use
- Any request to build, change, fix, review, plan, document, test, secure or release something in a project, when the user did not name a skill, named one that does not fit, or needs several (the `forja-router` hook usually starts it).
- A whole-system review (`revisar`), a new system or large feature (`montar`), resuming a plan (`continuar`).

**Not for:** plain questions, chat, or a trivial one-line edit.

## Spending level (read it first)

The `session-start` and `forja-router` hooks state the level in force: `baixo`, `medio` (default) or `alto` (skill `nivel`; precedence task > session > personal > project > `FORJA_NIVEL` > medio). Size every run to it:

| | baixo | medio | alto |
| --- | --- | --- | --- |
| Rigor when unsure / type M | leve / leve | leve / padrao | padrao / padrao |
| Departments in `impacto` | 0–1 | ≤ 3 (strongest signals) | ≤ 6 |
| Subagents per run (without asking) | ≤ 1 | ≤ 3 | ≤ 6 |
| Review | `revisor` only | 1 stack reviewer; fan-out only if > ~200 changed lines or a sensitive area | stack reviewers + `analista-testes` in parallel |
| Opus (`mentor`, `arquiteto`, `auditor-seguranca`) | ask first | rigor `completo` only | when a decision is expensive |
| Answers | telegraphic | direct | complete |

- **Safety floor (every level):** authentication, money, personal/health data, tenant isolation or a production migration always gets a security review. At `baixo`, name what would be skipped and ask to raise the level for that task.
- **Models:** start with the cheapest that works — Haiku for exploring, reading, docs and running scripts; Sonnet for code and reviews; Opus only for architecture, security or consolidation, or when a Sonnet attempt already failed. Agents carry their model and `effort` in front matter; do not override upward without a reason.
- **Before more subagents than the level allows**, show the count and which run on Opus, and wait for a yes.
- **Command-only skills** (`disable-model-invocation`, marked "Command-only" in their description) cannot be called with the Skill tool; when a route needs one, read `${CLAUDE_PLUGIN_ROOT}/skills/<name>/SKILL.md` directly.

## Subcommands

| Subcommand | Use it when | Result |
| --- | --- | --- |
| `triagem <pedido>` | **Default.** Any request in a project | One triage line, then the chosen skills run in order |
| `rota` | The user typed `/forja:<skill>` and the router asks for a route check | One line: fits or not, which others must run too |
| `revisar [caminho]` | Review a whole existing system | General report + one report per department (`references/fluxos.md`) |
| `montar <descrição>` | A new system or a large feature | Master plan by phase (`references/fluxos.md`) |
| `continuar` | A plan or change was approved earlier | Next approved items, one at a time (`references/fluxos.md`) |
| `encaminhar <pedido>` | One request; the user does not know which skill fits | The owner skill runs in `build` mode |
| `equipe` | Show the departments | The registry as a short table |

## Workflow: triagem

Goal: understand what the user asked, pick the **smallest** set of skills that does it well at the current level, and run them.

### 1. Read (cheap, no questions yet)
1. Strip the leading `forja` (and a level word after it). Read `forja/config.yaml` and `docs/diretor/perfil.md` if they exist; otherwise glance at package files. Send `explorador` (Haiku) only for a large unknown repository.
2. Note the stack (the `session-start` hook reports it); if the request writes code and the stack's rule set is missing, add "instalar regras (`regras`)?" to the triage line once.
3. Look for high-risk signals (`rigor.always_completo` in the config, registry "Applies when"): auth, money, personal or health data, tenants, public API, production data migration, more than three areas.

### 2. Classify

| Type | Signals | What runs |
| --- | --- | --- |
| **Q** question | "como funciona", "o que é", opinion | Answer directly. No change folder. |
| **T** trivial | one file or line, no behaviour change | Do it under `enxuto`. No change folder. |
| **B** bug | error, failing test, "não funciona" | `diagnosticar`, then T or S. Red build/typecheck → `corrigir-build`. |
| **S** small change | one area, small behaviour change | Rigor `leve`: `propor` (proposal + tasks) → `aplicar`. No subagents. |
| **M** feature | one area, new capability or changed requirement | Rigor per the level table: `propor` (`especificar` → `impacto` → `planejar`), stop and show. |
| **L** high risk or wide | high-risk signal or more than three areas | Rigor `completo`: departments in plan mode (+ `mentor` at `medio`/`alto`); decisions to the user first. |
| **R** review | "revisa", "audita" a whole system | `revisar` (`references/fluxos.md`). |
| **N** new system | "quero montar", product from scratch | `interrogar` → `montar` (`references/fluxos.md`). |
| **D** docs only | manual, README, decisions | `documentar`. |
| **X** release | deploy, "subir para produção" | `lancar` (+ `github`). |
| **C** continue | "continua", "próximo passo" | `continuar` (`references/fluxos.md`). |

Mixed requests are split ("corrige o bug e adiciona o filtro" = B then M). If two readings are plausible and a wrong guess is costly, ask one question with a recommended answer.

### 3. Announce, then run

One triage line before any work, with the level and the expected cost:

```text
forja ▸ tipo M · nível medio · rigor padrão · especificar → impacto (modelar-banco, seguranca) → planejar · ~2 agentes Sonnet · paro depois do plano.
Para mudar: "forja alto: ...", "leve", "sem forja".
```

1. **No folder yet.** For S, M or L without `forja/`, add "criar a pasta forja/?" and wait; on "no", run without a change folder.
2. **Right skills, right order.** Owners come from the routing table in `references/registry.md`; order follows dependencies (data model → API → UI; migration before the code that needs it; security and `lgpd` before storing personal data).
3. **Route check** (`rota`): run the skill the user asked for unless it clearly cannot do the job; add the "Often also" companions the level allows; never swap silently — say what changed and why in one line.
4. **Stop points.** Planning always stops after the plan. Applying needs a new request ("aplica") unless the user said "faz tudo"; even then `⚠ confirmar` tasks and anything touching production, money, legal documents, personal data or deletion ask first.
5. **Overrides win.** "sem forja", "só faz", "rigor completo", "leve", a level word: follow them and mention once what was skipped.
6. **Close the loop.** Say which skills and agents ran and the next step, in one or two lines.

## Workflow: mudança (propor → aplicar → revisar → verificar → arquivar)

Every change lives in `forja/changes/<name>/`. Skills: `mudanca` (hub), `explorar`, `propor`, `especificar`, `impacto`, `planejar`, `aplicar`, `verificar`, `arquivar`.

1. **Plan** (`propor`): `especificar`, then `impacto` (departments chosen by signals and capped by the level, dispatched with the "Change impact brief" in `references/dispatch.md`; `mentor` consolidates only at rigor `completo`), then `planejar`.
2. **Show and stop:** artifacts, rigor, departments consulted, decisions, number of tasks.
3. **Apply** (`aplicar`): task by task, test first, evidence before ticking; if the plan is wrong, pause and update it (`mudanca atualizar`) with the user's yes.
4. **Review** (`revisar`): reviewers as the level table says; `revisor-banco` when there are migrations; `auditor-seguranca` when the safety floor applies.
5. **Verify** (`verificar` with `scripts/forja-check.mjs`): completeness, correctness, coherence, impact coverage.
6. **Archive** (`arquivar`): merge specs, update docs and release notes, move the folder to `forja/changes/arquivo/`, after one confirmation.

## Rules

### Roles

1. The director coordinates; it never writes a department's findings or plan itself.
2. Each department speaks only about its own area. Cross-area points become dependencies, not duplicate findings.
3. The `mentor` (Opus) settles conflicts between departments and writes the consolidated document; at level `baixo` or rigor below `completo` the director merges the reports itself and lists open conflicts as decisions for the user.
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
