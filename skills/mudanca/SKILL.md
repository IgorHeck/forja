---
name: mudanca
description: "The hub of the forja change workflow: creates the forja/ folder and config.yaml (iniciar), lists changes with artifact states, task progress, rigor and last modified computed from the file system (status), revises a change's artifacts coherently in any direction without touching code (atualizar), and renames or abandons changes. Holds the artifact templates, delta-spec format, config reference and rigor rules. Argument: iniciar | status | atualizar <name> [request] | renomear <old> <new> | abandonar <name>. Triggers: mudança, nova mudança, iniciar forja, status das mudanças, o que está em andamento, atualizar a mudança, o plano mudou, renomear mudança, abandonar mudança, change status, update change, list changes. Not for: writing the artifacts (propor, especificar, impacto, planejar), implementing (aplicar), archiving (arquivar)."
license: MIT
metadata:
  department: processo
  role: tool
  argument-hint: "iniciar | status | atualizar <name> [request] | renomear <old> <new> | abandonar <name>"
  forja-version: "0.2.0"
---

# Change hub (mudanca)

The hub of the forja change workflow (propose, apply, archive). It owns the structure of the `forja/` folder, the artifact templates and the three housekeeping actions: set the project up (`iniciar`), see what is in flight (`status`), and keep a change's artifacts coherent when the plan moves (`atualizar`). It never edits project code and never needs a CLI: everything is read from and written to files.

## When to use
- The project has no `forja/` folder yet and a change is wanted (`iniciar`).
- "What is in progress?", "como estão as mudanças?" (`status`).
- The plan moved: a decision, a new constraint, feedback, something found while applying (`atualizar`).
- Another skill needs a template, the delta format, the config reference or the rigor rules: they live in `references/`.

**Not for:** writing the proposal and delta specs (`especificar`), the impact map (`impacto`), design and tasks (`planejar`), or all of them at once (`propor`); implementing (`aplicar`); merging into specs and docs (`arquivar`); thinking before a change (`explorar`); Betha BFC/Groovy work (the separate `betha` plugin).

## Core principles
1. **One change, one folder, one intent**: `forja/changes/<name>/`. Many changes in flight is normal.
2. **The file system is the truth**: status is computed by reading files, never remembered or invented.
3. **Dependencies enable, they do not gate**: any artifact may be revised at any time, in any direction (design may change the proposal).
4. **Planning boundary**: this skill writes only inside `forja/changes/<name>/` and, on `iniciar`, `forja/config.yaml` plus empty folders. Never code, branches, issues or PRs.
5. **Confirm before writing**: show the draft or diff, wait for yes, write one artifact at a time.

## Layout

```text
forja/
  config.yaml                  # language, context, rules per artifact, rigor defaults, departments
  specs/<capability>/spec.md   # CURRENT behavior; only arquivar writes here
  changes/<change-name>/       # kebab-case, verb first: add-lista-espera, fix-agenda-timezone
    .forja.yaml  proposal.md  impact.md  design.md  tasks.md
    specs/<capability>/spec.md # delta specs
  changes/arquivo/<AAAA-MM-DD>-<change-name>/   # archived changes, whole folder moved
docs/                          # system manual (owned by documentar); arquivar pushes parts here
```

`forja/specs/` is what the system DOES (testable contracts); `docs/` is how it is built and operated; `forja/changes/` is work in flight with its reasons. Templates: `references/formatos.md`.

## Workflow

### iniciar
1. If `forja/` exists, say so, show `status`, stop.
2. Send the `explorador` agent over the repository (stack, folders, CI, schema, tests, docs, any existing `openspec/` or `specs/`). Read README and contributing files.
3. Draft `config.yaml` following `references/config.md`; mark each inferred fact with its source file.
4. Show the full draft and the folders to create. Ask: "Criar assim? (sim / editar / cancelar)". Wait.
5. Write `forja/config.yaml`, `forja/specs/.gitkeep`, `forja/changes/.gitkeep`. If an `openspec/` folder exists, offer to reuse it instead of creating `forja/` (one line, user decides).
6. Report the files and suggest `propor`.

### status
Computed only from files. Procedure:
1. List directories in `forja/changes/` except `arquivo/`. None: say so and suggest `propor`.
2. For each change read `.forja.yaml` (rigor, skip_specs, state_notes; missing file: treat as `padrao` and warn).
3. Artifact state per id:
   - `done`: file(s) exist, not empty, no `<!-- TODO`. For `specs`: at least one `specs/*/spec.md`, all done.
   - `ready`: not done and every dependency done. `blocked`: otherwise.
   - `skipped`: specs when `skip_specs: true`; impact and design when rigor is `leve`; design when impact.md records "design dispensado".
   - Dependencies: proposal none; specs, impact need proposal; design needs proposal (+ impact); tasks need specs, impact, design (when not skipped).
4. Task progress: count lines matching `^\s*- \[[xX]\]` over lines matching `^\s*- \[.\]`; any other marker is not done. No `tasks.md`: "sem tarefas".
5. Last modified: newest file mtime in the change (`find forja/changes/<name> -type f -printf '%TY-%Tm-%Td %TH:%TM\n' | sort | tail -1`; on Windows use `Get-ChildItem -Recurse -File | Sort LastWriteTime | Select -Last 1`).
6. Order by last modified, newest first. Show the table and one recommended next step per change (next ready artifact; or "pronta para aplicar" when every non-skipped planning artifact is done and tasks are open; or "pronta para arquivar" when all tasks are done).

### atualizar `<name>` `[request]`
1. **Select the change** (rule 8 below) and announce "Usando a mudança: <name>".
2. **Understand the request.** With a request: it is the starting edit. Without one ("atualiza", "deixa coerente"): a coherence review of the artifacts against each other.
3. **Update or new?** Apply the decision table (Rules, 9). If a new change is the answer, stop and propose it; do not mix intents.
4. **Read all existing artifacts** of the change. Draft the edit in conversation only, then check every other artifact against it, in any direction: a design finding can change the proposal; a new scenario can add a task; a checked task whose behavior changed must be listed.
5. **Show the revisions**, one block per artifact: what changes and why, with the diff or the new text. Confirm each separately; a rejected one stays untouched.
6. Write only confirmed files, in place. Keep the template format. Missing artifacts are not created here: name them and point to `propor` / `especificar` / `impacto` / `planejar`.
7. If tasks were already applied, list which code tasks may need redoing; do not edit code.
8. Report: artifacts revised, rejected, still missing, where the change stands, recommended next skill.

### renomear / abandonar
- `renomear <old> <new>`: new name must be unused and kebab-case, verb first; show the move (`forja/changes/<old>` to `<new>`), wait for yes, rename the folder, fix references in the artifacts (not in code or git branches; mention `mudanca/<old>` branch if it exists and leave it to `github`).
- `abandonar <name>`: shows what would be lost (artifacts, open tasks, applied tasks). Applied code is not touched. Default is to move the folder to `forja/changes/arquivo/<AAAA-MM-DD>-abandonada-<name>/` after yes, without syncing specs. Deleting the folder is a separate, explicit confirmation.

## Rules
1. Every action takes a change name; when omitted, infer it from the conversation; if only one change is active, use it; otherwise list the active ones (name, rigor, task progress, last modified) and ask. Always announce "Usando a mudança: <name>".
2. Change names are kebab-case, verb first, at most 40 characters: `add-lista-espera`, `fix-agenda-timezone`. Never reuse a name that exists in `changes/` or `changes/arquivo/`.
3. Never create `forja/` as a side effect of another action. Only `iniciar` creates it, after the user saw the draft.
4. Never write outside `forja/changes/<name>/` and `forja/config.yaml`. `forja/specs/` and `docs/` belong to `arquivar`.
5. Status numbers come from the procedure above, never from memory. Show the date and the count (`3/7`), not percentages alone.
6. `done` means the file exists with no `<!-- TODO`. An artifact with TODO is `ready` or `blocked`, never `done`.
7. Confirm each edit separately. "Aplique tudo" from the user is a confirmation for the shown revisions only.
8. Select-the-change order: explicit name; the one named in the conversation; the only active one; else ask. With more than 4 changes, show the 4 most recently modified and offer the rest.
9. Update vs new decision table:

| Situation | Decision |
| --- | --- |
| same intent and problem, more than 50% scope overlap, the original cannot be done without the new work | update |
| scope narrowed or clarified, same goal | update |
| new decision from the design or from applying that refines a requirement | update, in the artifact where it belongs |
| the intent changed (different problem) | new change; finish or abandon the original |
| scope exploded (more than 2x the tasks, new capabilities unrelated to the first) | new change for the new part; keep the original small |
| the original can be completed and archived without the new work | complete the original; new change for the rest |
| unsure | ask: "mesma intenção ou outra?" with the recommendation |

10. Never silently drop, narrow or defer specified behavior: removing a requirement or scenario is shown as a diff and confirmed.
11. If the revision changes rigor (see `references/rigor.md`), update `.forja.yaml` and say so.
12. `state_notes` in `.forja.yaml` holds one line on where the change stands; update it when the state changes materially.
13. Artifact text in the config language; identifiers and delta keywords unchanged.
14. A change folder with a leftover `<!-- TODO` in an artifact is reported in status, not fixed silently.

## Example

```text
Usando a mudança: add-lista-espera  (outras: fix-agenda-timezone)

| Mudança              | Rigor    | proposal | specs | impact | design  | tasks | Progresso | Modificada       |
| -------------------- | -------- | -------- | ----- | ------ | ------- | ----- | --------- | ---------------- |
| add-lista-espera     | completo | done     | done  | done   | ready   | blocked | sem tarefas | 2026-12-08 14:10 |
| fix-agenda-timezone  | leve     | done     | skipped | skipped | skipped | done | 2/3       | 2026-12-07 09:42 |

Próximo passo: add-lista-espera -> `planejar` (design exigido: toca o modelo de dados).
             fix-agenda-timezone -> `aplicar` (falta 1 tarefa).
```

## Anti-patterns
- Reporting status from memory or from the conversation: recompute from the files.
- One giant change that grows by "atualizar" until it holds three intents: use the table, start a new change.
- Editing only the artifact the user mentioned and leaving the others contradicting it.
- Creating missing artifacts while updating: that is `propor`/`planejar` work; update revises what exists.
- Writing `forja/config.yaml` without showing it, or stuffing it with facts that the code already shows.
- Deleting an abandoned change instead of archiving it.
- Editing code "just to match" a revised plan: stop and hand to `aplicar`.

## Handoffs
- `propor`: new change, all planning artifacts. `especificar`, `impacto`, `planejar`: one artifact at a time.
- `explorar`: when the question is still a thought, not a change.
- `aplicar`: implement; revised plans go back to it. `arquivar`: finish a change and sync specs and docs.
- `verificar`: coherence check of a change after a large update. `documentar`: owner of `docs/`. `diretor`: triage and rigor proposal.
- `github`: branch `mudanca/<name>` renames or deletions, always after confirmation.
- `node "${CLAUDE_PLUGIN_ROOT}/scripts/forja-status.mjs"` computes the `status` table from the file system (same reader as the `session-start` hook); `schemas/forja-config.schema.json` validates `forja/config.yaml` in editors.

## Sources
- [OpenSpec concepts](https://github.com/Fission-AI/OpenSpec/blob/main/docs/concepts.md) — folder model, specs vs changes, delta idea (MIT, Fission AI)
- [OpenSpec update-change skill](https://github.com/Fission-AI/OpenSpec/blob/main/skills/openspec-update-change/SKILL.md) — coherent revision in any direction, confirm each edit, new-name rule (MIT, Fission AI)
- [OpenSpec spec-driven schema](https://github.com/Fission-AI/OpenSpec/blob/main/schemas/spec-driven/schema.yaml) — artifact dependencies, delta format, skip_specs (MIT, Fission AI)
- Local: /home/claude/novos/Fission-AI_OpenSpec/docs/opsx.md, docs/concepts.md, skills/openspec-update-change/SKILL.md, schemas/spec-driven/
