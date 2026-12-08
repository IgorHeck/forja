---
name: aplicar
description: "Implements a change from forja/changes/<name>/ task by task: reads proposal, specs, impact, design and tasks fresh from disk, loads the owner skill named in each task, applies tdd to behavior, makes the minimal edit, runs the task's verification and shows the output before ticking the box, commits per task group in Conventional Commits on branch mudanca/<name>, and pauses when a task is unclear, the plan is wrong, scope grows, a blocker appears or a task is marked confirmar. Replaces implementar-plano. Argument: change name (optional). Triggers: aplica, aplicar a mudança, implementar a mudança, continuar as tarefas, retomar a mudança, apply the change, implement the tasks, continue the change. Not for: planning (propor, planejar), a quick edit (enxuto), hunting a bug (diagnosticar), final checks (verificar)."
license: MIT
metadata:
  department: processo
  role: tool
  argument-hint: "[change-name]"
  forja-version: "0.2.0"
---

# Apply a change (aplicar)

Carries out `forja/changes/<name>/tasks.md` faithfully: each task is done with its owner skill's rules, proven by its own verification, ticked only after the proof, and committed per group. When reality contradicts the plan it stops, fixes the artifact with the user and continues.

## When to use
- A change has its planning artifacts (`proposal.md`, `tasks.md`, and specs, impact and design as the rigor requires) and the user said "aplica", "implementa", "continua a mudança".
- Resuming a half-done change in a new session.
- Running a single group or a single task of a change ("só o grupo 2").

**Not for:** creating or editing the plan (`propor`, `especificar`, `impacto`, `planejar`, `mudanca atualizar`); a small ad-hoc edit with no change folder (`enxuto`); finding why something fails (`diagnosticar`); the final audit (`verificar`); syncing specs and docs (`arquivar`).

## Core principles
1. The planning already did the thinking: execute it exactly and prove each step.
2. A task is done when its verification ran and passed, not when the code was written.
3. Reality beats the plan, but never silently: pause, update the artifact, confirm, continue.
4. Disk is the memory: re-read the artifacts at every start and resume, never rely on the conversation.
5. Each task is governed by its owner skill (`(skill: x)`): its rules are loaded before editing.
6. Specified behavior is never dropped, narrowed or deferred to make a task fit.

## Workflow
1. **Select the change.** Name given: use it. Else infer from the conversation; if exactly one change is active under `forja/changes/` (excluding `arquivo/`), use it; otherwise list active changes (name, rigor, task progress, last modified) and ask. Always announce: `Usando a mudança: <name>` and how to override (`/forja:aplicar <outra>`).
2. **Read everything fresh from disk:** `forja/config.yaml` (language, context, rules), `.forja.yaml`, `proposal.md`, delta specs under `specs/`, `impact.md`, `design.md` (when present) and `tasks.md`. If `tasks.md` is missing or has no checkbox line, stop and send the user to `planejar`. If an artifact still contains `<!-- TODO`, say so and ask whether to continue.
3. **Show progress:** `N/M tarefas concluídas`, groups, the next task, and the Impact rows that have no task yet (report only). Task count is `- [x]`/`- [X]` over all `- [ ]`/`- [x]` lines; any other marker counts as not done.
4. **Git state.** Run `git status` and `git branch --show-current`. The convention is branch `mudanca/<name>` (rules of `git-seguro`; never work on `main`). If you are not on it, ask once: "crio a branch `mudanca/<name>` e faço um commit por grupo de tarefas?" Do not create the branch or any commit before the user says yes; remember the answer for the session.
5. **Loop, one task at a time** (first unticked task whose earlier groups are done):
   1. Announce `Tarefa 2.3/9: <text>`.
   2. If the task is marked `⚠ confirmar` or touches production, money, legal documents or data deletion, show exactly what will happen and wait for a yes.
   3. Load the owner skill named in `(skill: x)` and follow its rules for this edit (for example `migracoes-banco` for a migration, `api-design` for an endpoint). No hint: infer the closest skill and say which.
   4. Behavior task: apply `tdd` (failing test that cites the spec scenario, minimal code, green, refactor). Pure setup, docs or config tasks need no test, only their stated verification.
   5. Make the smallest edit that satisfies the task and its spec scenarios.
   6. Run the task's `verificação:` exactly and show the output. Not runnable: say `NÃO VERIFICADO` and why; the box stays unticked.
   7. Only now tick the box in `tasks.md` (`- [ ]` to `- [x]`). Re-read the line first to confirm it still matches the task.
   8. End of a group: run the project's test, type and lint commands for the touched area, then commit (rules 8-10).
6. **Pause** (rule 4) whenever a pause condition appears; present options and wait.
7. **Finish or pause: summary.** Tasks completed this session, overall progress, commits made, open risks, deviations. All done: suggest `verificar` (change mode) and then `arquivar`; remind that tasks under "Depois de aplicar" are not tracked.

## Rules
1. Read the artifacts from disk at the start of every run and again after any pause or `/clear`; state is rebuilt from `tasks.md`, `git log` and `git status`, not from memory.
2. Execute one task at a time; never start a task whose earlier groups are unticked unless the user asks and the plan allows it.
3. Never tick a box before running the task's verification and reading the output. "Should work" is not a proof. A task partly done or deferred stays unticked.
4. Pause and ask when: the task is unclear or ambiguous; implementation shows the plan or design is wrong (propose the artifact fix, apply it with `mudanca atualizar`, confirm with the user, continue; any artifact may change, even the proposal); the work needs more than the spec and tasks describe, or you are tempted to drop, narrow, defer or accept an exception to specified behavior; an error or blocker appears; a verification keeps failing after two diagnosed attempts (`diagnosticar`); the user interrupts.
5. Tasks marked `⚠ confirmar`, and anything touching production, money, legal documents, data deletion, force-push or publishing, need an explicit yes to the exact command or change first. Database migrations run only after showing the migration, and never against production from here.
6. Stay inside the task: no unrelated cleanup, no new dependencies the design does not name. Extra findings go in the summary or as a proposed new task, never as silent work.
7. Do not edit `proposal.md`, specs, `impact.md` or `design.md` directly from here: route every artifact fix through `mudanca atualizar` and say what changed. Appending new tasks and ticking boxes in `tasks.md` is allowed; never delete, reorder or renumber existing tasks.
8. Branch and commits follow `git-seguro` and `github`: branch `mudanca/<name>`, one Conventional Commit per task group (`feat(agenda): allow rescheduling`), body with the task ids, never `--no-verify`, never force-push. Ask before creating the branch or the first commit if the user did not already say so.
9. Commit tests with the code they prove, and docs named in the group together with that group. Do not commit `forja/` files that hold secrets; never write secrets, real patient data or credentials into code, fixtures or artifacts.
10. Ticking `tasks.md` is part of the group commit, so progress survives a new session.
11. Honor `forja/config.yaml`: `context` facts and `rules.tasks` constraints apply while implementing; they are not proof of completion and are not copied into code.
12. Delegation: independent tasks may go to subagents only when they touch disjoint files (see "Parallel work"); never two subagents on the same file, never subagent output merged unreviewed.
13. After a long group remind the user of `/compact` (see `compacto`); the state is already on disk.
14. If the code already satisfies a task, show the evidence, tick it and say so; do not rewrite working code.
15. Report blockers when they happen with the task id, what was tried and what decision is needed.

## Parallel work
Split only when all hold: tasks sit in different groups or the same group without ordering between them; their file lists (from impact.md section 1 and the task text) do not overlap; none is `⚠ confirmar`; each has its own verification. Then:
- Give each subagent a fresh context: the task text, the relevant spec scenarios, design decisions, owner skill name and file paths. Use `testador` for test-first work on a task (it writes test files only) and `cacador-falhas` for a verification that fails without an obvious cause (it reports, it does not fix).
- Ask each for the files changed and the verification output. Re-run the verification yourself, review the diff, and only then tick and commit. If two results touch the same file, stop and merge by hand with the user.

## Example
```markdown
## Aplicando: add-reagendamento-whatsapp (rigor: padrao)
Usando a mudança: add-reagendamento-whatsapp  (para trocar: /forja:aplicar <outra>)
Progresso: 3/9 tarefas · próximo: 2.1
Branch: mudanca/add-reagendamento-whatsapp (já criada)

Tarefa 2.1/9: Endpoint POST /agendamentos/{id}/reagendar — verificação: teste do cenário "horário ocupado" (skill: api-design)
- skill dona carregada: api-design; teste vermelho escrito em tests/reagendar.test.ts
- verificação: `npm test -- reagendar` → 4 passed, 0 failed
- [x] 2.1 marcada

Grupo 2 concluído · commit: feat(agenda): reagendar consulta pela API (tarefas 2.1-2.3)
⏸ Pausa: a tarefa 3.1 pede nova coluna `reagendado_em`, mas o design.md não prevê. Opções: 1) atualizar design e impact (recomendado) 2) adiar a coluna 3) outra.
```

## Anti-patterns
- Ticking boxes in bulk at the end, or because "the code looks right".
- "Improving" the plan mid-flight without telling anyone; or fixing the artifact by hand instead of `mudanca atualizar`.
- Skipping the owner skill ("it is just a migration") and breaking its rules.
- Narrowing a spec scenario so the code passes.
- One giant commit at the end; or a commit per tick.
- Running the full suite only at the end instead of each task's own verification.
- Letting subagents edit overlapping files or merging their output unreviewed.
- Creating the branch or committing without the user's yes.

## Handoffs
- `mudanca` — status of the change and `atualizar` when the plan is wrong.
- `planejar`, `impacto`, `especificar` — owners of tasks, impact and specs; send back real defects.
- `tdd` — the red-green-refactor cycle in every behavior task.
- The owner skill of each task (`migracoes-banco`, `api-design`, `auth`, ...).
- `diagnosticar` — when a verification fails and the cause is not obvious.
- `git-seguro`, `github` — branch `mudanca/<name>`, commits, later the PR.
- `verificar` (change mode) then `arquivar` — the next steps when all tasks are ticked.
- `progresso-marcos` — progress record, when the project keeps one.

## Sources
- [OpenSpec: openspec-apply-change](https://github.com/Fission-AI/OpenSpec/blob/main/skills/openspec-apply-change/SKILL.md) (MIT, Fission AI; read) — select change, read context files, loop with minimal edits, pause conditions, never narrow specified behavior, tick only when fully done; the CLI parts are replaced by file reads.
- [OpenSpec: openspec-verify-change](https://github.com/Fission-AI/OpenSpec/blob/main/skills/openspec-verify-change/SKILL.md) (MIT, Fission AI; read) — what verify expects, so apply leaves evidence it can check.
- [OpenSpec: docs/opsx.md](https://github.com/Fission-AI/OpenSpec/blob/main/docs/opsx.md) (MIT, Fission AI; read) — the fluid "actions on a change" model: apply may update artifacts.
- [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/) — commit message format used per task group.
- Kept from the removed `implementar-plano` (own earlier skill, from github/spec-kit, obra/superpowers and addyosmani/agent-skills, MIT): proof before ticking, stop conditions, disjoint-file delegation with review, report of blockers as they happen.
