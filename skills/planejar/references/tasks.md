# Template: tasks.md

Written to `forja/changes/<name>/tasks.md`, in the language of `forja/config.yaml`. `aplicar` parses the checkboxes to track progress and loads the `(skill: ...)` of each task before editing.

````markdown
# Tarefas

## 1. <grupo>
- [ ] 1.1 <tarefa pequena, uma sessão> — verificação: <teste, comando ou comportamento observável> (skill: <nome-da-skill-dona>)
- [ ] 1.2 <tarefa de risco> — verificação: <...> ⚠ confirmar (skill: <nome>)

## 2. <grupo>
- [ ] 2.1 ...

## Depois de aplicar
- Arquivar a mudança e sincronizar specs e documentação (arquivar).
- <notas ao cliente, lançamento, reversão: notas-cliente, lancar>
````

Rules:
- Only checkbox lines are tracked. Done: `- [x]` or `- [X]`. `- [~]`, `- [-]`, `- []` and plain bullets are not done. Never check a box before its verification ran with output shown.
- Groups are numbered and ordered by dependency; tasks are numbered `N.M` and sized for one session.
- Every task has `verificação:` in the same line and `(skill: <name>)`; the skill is the one whose rules govern the work (owner table in `SKILL.md`).
- `⚠ confirmar` marks anything touching production, money, legal documents or data deletion; `aplicar` stops for a yes.
- Each group lands its own tests and docs: no final "testes e documentação" group. A final group may hold integration checks only.
- Tasks that depend on an unresolved `design.md` question are not written until the user answers it.
- Update in place during apply: add tasks when the plan was wrong, never delete a checked task; reorder only unchecked ones.

Example (clinic, shortened): see the Example section of `SKILL.md`.
