---
name: arquivar
description: "Closes a finished change from forja/changes/<name>/: checks artifacts and tasks, assesses the delta-spec sync state per capability (blocked, needs sync, already synced), reads the Documentacao afetada table of impact.md, shows ONE combined summary (specs to sync, docs to update with diffs, ADRs, release-note draft) and waits for the choice, then merges deltas into forja/specs/, syncs the system docs through documentar, writes MADR decisions, drafts notas-cliente and moves the folder to forja/changes/arquivo/<date>-<name>/. Actions: default (assess, sync, docs, archive), so-sync (specs only, no archiving), bulk. Triggers: arquivar, arquiva a mudança, sincronizar specs, atualizar a documentação da mudança, fechar a mudança, archive the change, sync specs. Not for: applying (aplicar), checking (verificar), editing docs unrelated to a change (documentar)."
license: MIT
metadata:
  department: processo
  role: tool
  argument-hint: "[change-name | so-sync [change-name] | bulk]"
  forja-version: "0.2.0"
---

# Archive a change (arquivar)

The only writer of `forja/specs/` and, from a change, of the system manual in `docs/`. It turns a finished change into current truth: behavior contracts merged, docs updated, decisions recorded, release text drafted, folder moved to the archive. Everything is shown once and confirmed before any write.

## When to use
- All tasks of a change are done and `verificar` (change mode) has run; the user says "arquiva", "fecha a mudança", "atualiza a documentação".
- `so-sync`: the user wants `forja/specs/` updated now but the change continues (no docs, no move).
- `bulk`: several finished changes to close together.

**Not for:** implementing (`aplicar`); checking readiness (`verificar`); docs work with no change behind it (`documentar`); writing the plan (`planejar`); the PR and merge (`github`).

## Core principles
1. Syncing is an intelligent merge, never an overwrite: content the delta does not mention stays untouched.
2. One combined summary, one decision: nothing is written before the user picks.
3. Hand-written text is never overwritten: edit the right section and show the diff.
4. The archive is a record: the whole folder moves, nothing is deleted.
5. Warn, do not block: incomplete artifacts or tasks are reported and the user decides.

## Workflow (default action)
1. **Select the change.** Name given, or inferred, or the only active one, or list active changes (name, rigor, progress, modified) and ask. Announce `Usando a mudança: <name>`. Read `.forja.yaml`, `proposal.md`, delta specs, `impact.md`, `design.md`, `tasks.md` from disk.
2. **Artifact check.** List artifacts not `done` (a file missing, empty or with `<!-- TODO`); `skipped` ones (`skip_specs`, `leve` rigor) are fine. Incomplete: warn and ask whether to continue.
3. **Task check.** Count `- [x]`/`- [X]` over all checkbox lines; other markers are not done. Incomplete: show the count and the open tasks, warn, ask. Zero tasks: no warning.
4. **Archive target.** `<target>` = `<YYYY-MM-DD>-<name>`, without stacking a second date if the name already starts with one. If `forja/changes/arquivo/<target>/` exists, stop before writing anything, report it and suggest renaming. Check again right before the move.
5. **Assess sync state per capability** (rules in `references/sync-merge.md`): for each `specs/<capability>/spec.md` compare with `forja/specs/<capability>/spec.md` and classify as blocked, needs sync or already synced, naming adds, modifications, removals and renames.
6. **Build the docs plan.** Read `impact.md` section 7 "Documentação afetada" and the Impact Notes' "Docs afetados"; map each artifact to its destination with `references/docs-sync-map.md`; list ADR candidates from `design.md` decisions; draft the release note from the proposal.
7. **Show ONE combined summary** (format in the Example) and ask: 1) sincronizar specs + docs + arquivar (recommended unless blocked), 2) arquivar sem docs, 3) cancelar. Any sync-blocked capability: offer only "arquivar sem sincronizar" and "cancelar" until fixed. Anything else: ask again.
8. **Execute, in this order, stopping on the first failure:**
   1. Specs: intelligent merge into `forja/specs/` and structural verification (`references/sync-merge.md`).
   2. Docs: through `documentar` (subcommand `atualizar` in sync-from-change mode) and the `documentador` agent for mechanical edits; sections edited, diffs shown.
   3. ADRs: one MADR record per design decision in `docs/decisoes/`, next free number, index updated.
   4. Release note: draft by `notas-cliente`, shown, not published.
   5. Re-check the archive target, create `forja/changes/arquivo/` if needed, move the whole change folder (`.forja.yaml` included).
9. **Final summary:** change, archive path, specs synced (per capability), docs files edited, ADR numbers, release-note draft location or text, warnings accepted, next step (PR via `github`, release via `lancar`).

## Action `so-sync`
Steps 1, 5, the combined summary limited to specs, and execution step 8.1 only. Do not touch docs, do not move the folder, say that the change is still active. Safe to repeat: a second run finds everything already synced.

## Action `bulk`
1. List active changes with their completion; the user picks the set (or "todas as concluídas").
2. For each: artifact and task check, archive target check (a target that exists, or two changes resolving to the same target name, marks that change Blocked).
3. Detect conflicts: two or more selected changes with a delta for the same capability. For each conflict read both deltas, search the code for the behavior each claims, and decide: both implemented, apply in chronological order (older folder date first, newer overwrites); only one implemented, sync only that one; none, ask the user. Record the resolution.
4. Show one table (change, artifacts, tasks, capabilities, conflicts, status Ready/Ready*/Blocked) plus the docs plan merged per destination file, and ask once.
5. Execute each change in resolved order with the same steps as the default action (a change whose sync fails stays where it is, the batch continues with the others that do not depend on it), then show the batch summary: archived, skipped, failed with reason.

## Rules
1. Never write to `forja/specs/`, `docs/` or the archive before the combined summary was shown and answered with a choice in this conversation. Cancel writes nothing.
2. Never invent a requirement for a capability that has no main spec: a new capability accepts only ADDED. MODIFIED or RENAMED without a main spec means sync-blocked.
3. A MODIFIED requirement replaces the whole block in the main spec; it must have been copied whole from `forja/specs/`. A delta that looks partial (fewer scenarios than the main spec without saying so) is shown to the user as a warning before the merge.
4. After the merge verify structure: new main spec starts `# <capability> Specification`, then `## Purpose` (copied from the delta) and `## Requirements`; existing title and Purpose untouched; no `## ADDED/MODIFIED/REMOVED/RENAMED Requirements` header left; requirements `### Requirement:`, scenarios `#### Scenario:`. Then reassess every capability: each must read as already synced. Mismatch: report and do not archive.
5. Retire a capability (delete its main spec) only when `.forja.yaml` has `retire_capabilities: true`, the delta removes its last requirement and the path is inside `forja/specs/`; otherwise stop for that capability. Never leave an empty `## Requirements`.
6. Docs sync never overwrites hand-written prose: locate the section, edit only that section, show the diff, keep the page header (`Tipo`, `Dono`, `Revisado em`) updated. A destination that does not exist is created from `documentar`'s templates only after the user confirms that exact file.
7. Decisions become ADRs only for choices costly to reverse, cross-module or contested (the `documentar` criteria); never edit an accepted ADR, supersede it. Number = highest existing + 1, four digits, never reused.
8. The changelog is generated by release-please from commits: do not hand-write it when the project uses it. The release note is a draft for `notas-cliente`, built from "Por quê/O que muda", never from internals or unfixed security details.
9. Archive moves, never copies or deletes; check the target twice (before the plan and right before the move). On a failed move report which specs were already synced.
10. Never archive while a sync is half done; the move is the last step.
11. Never put secrets or real patient data in specs, docs, ADRs or the release note.
12. Warnings (incomplete tasks, unverified change) are accepted only by an explicit user answer, and are recorded in the final summary and in `.forja.yaml` `state_notes`.
13. Before touching production-facing text (customer release notes, legal pages) wait for the user's approval of that text; the draft is never published from here.
14. Betha/BFC specs and docs belong to the separate `betha` plugin; do not touch them.

## Example
```markdown
## Arquivar: add-reagendamento-whatsapp
Usando a mudança: add-reagendamento-whatsapp · tarefas 9/9 · artefatos completos · verificar: sem CRÍTICO
### Specs a sincronizar
| Capacidade | Estado | Mudanças |
| agendamento | precisa sincronizar | +1 requisito, ~1 modificado |
| notificacao-whatsapp | nova (spec principal será criada) | +2 requisitos |
### Docs a atualizar
| Destino | Seção | Diff resumido |
| docs/arquitetura/05-estrutura.md | Containers | + job de lembretes |
| docs/guias/reagendar-consulta.md | (novo, a confirmar) | criar do modelo how-to |
| docs/glossario.md | Reagendamento | + termo |
### ADRs: 0007-usar-fila-para-lembretes (do design.md)
### Rascunho das notas (notas-cliente): "Agora você pode reagendar a consulta pelo WhatsApp."
Escolha: 1) sincronizar + docs + arquivar  2) arquivar sem docs  3) cancelar
```

## Anti-patterns
- Replacing a main spec with the delta file (loses every requirement the delta did not mention).
- A MODIFIED block with only the new scenario: archive then drops the old ones.
- Updating docs before the specs verified, or archiving first and syncing "later".
- Rewriting a whole docs page to add one section.
- Creating missing docs pages silently.
- Hand-editing the changelog that release-please owns.
- Archiving with unreviewed warnings and not saying so.
- Bulk archiving changes that touch the same capability without reading both deltas.

## Handoffs
- `verificar` (change mode) — run before archiving; its CRITICAL items are surfaced here.
- `documentar` and the `documentador` agent — execute the docs sync and ADRs.
- `notas-cliente` — receives the release-note draft; `github` — PR, release-please; `lancar` — release.
- `mudanca` — status and `atualizar` when an artifact needs a fix before archiving.
- `especificar` — owner of delta format; `decidir` — decisions behind ADRs.
- `progresso-marcos` — a closed change is a progress datum.

## Sources
- [OpenSpec: openspec-archive-change](https://github.com/Fission-AI/OpenSpec/blob/main/skills/openspec-archive-change/SKILL.md) (MIT, Fission AI; read) — completion checks, sync assessment per capability, blocked rules, target collision checks, structural verification, move to archive.
- [OpenSpec: openspec-sync-specs](https://github.com/Fission-AI/OpenSpec/blob/main/skills/openspec-sync-specs/SKILL.md) (MIT, Fission AI; read) — agent-driven intelligent merge, new-capability rules, retirement conditions, main spec format.
- [OpenSpec: openspec-bulk-archive-change](https://github.com/Fission-AI/OpenSpec/blob/main/skills/openspec-bulk-archive-change/SKILL.md) (MIT, Fission AI; read) — conflict detection on the same capability, chronological resolution, status table.
- [OpenSpec: docs/concepts.md](https://github.com/Fission-AI/OpenSpec/blob/main/docs/concepts.md) (MIT, Fission AI; read) — delta semantics and the archive step. The docs sync, ADR step and release-note draft are forja's own addition.
- [MADR](https://adr.github.io/madr/) — decision record template used for ADRs.
