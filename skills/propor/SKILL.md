---
name: propor
description: "The fast path of the forja change workflow: from a request to every planning artifact at the right rigor in one go, then STOP. Confirms the change name and rigor (leve, padrao, completo; uses the diretor triage if present), checks forja/ exists, loads config context and rules, calls especificar (proposal + delta specs), impacto, planejar (design when required + tasks) in dependency order, runs verificar in change mode on the plan, and shows a summary table with the decisions for the user. Leve rigor writes only proposal.md and tasks.md. Never edits code. Argument: the request or a change name. Triggers: propor, nova mudança, quero fazer, planeja essa mudança, o que vai mudar, preciso de, vamos criar, propose, new change, plan this change, all artifacts. Not for: thinking before deciding (explorar), applying (aplicar), a single artifact (especificar, impacto, planejar)."
license: MIT
metadata:
  department: processo
  role: tool
  argument-hint: "<request or change-name> [leve|padrao|completo]"
  forja-version: "0.1.0"
---

# Propose a change (propor)

Takes a request and produces the whole planning folder `forja/changes/<name>/` at the right rigor: proposal, delta specs, impact, design when required, tasks. It then verifies the plan for coherence, shows a summary and stops. Applying needs a new, explicit request. It is the orchestrator: the content of each artifact is written by the skill that owns it.

## When to use
- "Quero adicionar lista de espera na agenda", "preciso corrigir o fuso horário", any request that will change the system and deserves a written plan.
- The `diretor` triaged a request as a change and passes a rigor.
- The user wants everything planned at once instead of artifact by artifact.

**Not for:** a doubt or a comparison with no decision yet (`explorar`); refining an idea with an interview (`interrogar`); implementing (`aplicar`); revising an existing change (`mudanca atualizar`); one artifact only (`especificar`, `impacto`, `planejar`); questions about the code with no change (just answer).

## Core principles
1. **Right-sized.** Rigor decides the artifacts; a copy fix does not get an impact study.
2. **Dependency order**: proposal, then specs and impact, then design, then tasks.
3. **Planning boundary.** Writes only inside `forja/changes/<name>/`. No code, branches, issues or PRs. After the summary: STOP.
4. **Ask only what changes the plan.** Reasonable defaults go to "Suposições" in the proposal; scope-changing doubts are asked first, one question at a time.
5. **Decisions belong to the user.** The summary lists them; nothing is silently decided.

## Workflow
1. **Understand the request.** If empty, ask: "Que mudança você quer fazer? Descreva o que quer construir ou corrigir." If an ambiguity would change scope, behavior, compatibility or acceptance, ask it now (one question, with a recommendation); otherwise assume and record.
2. **Name and rigor.** Derive a kebab-case verb-first name (`add-lista-espera`). Check it is unused in `forja/changes/` and `forja/changes/arquivo/`; if the name exists, ask: continue that change, or pick another. Rigor: the `diretor` triage if present, else `references/rigor.md` of `mudanca`; apply `config.rigor.always_completo`. Say it in one line and let the user override in one word: "Rigor: padrao (feature em uma área). Mude se quiser: leve / completo."
3. **Check `forja/`.** If missing, offer `mudanca iniciar` in one line and wait for yes; never create it silently. If the user declines, stop (there is nowhere to write).
4. **Load context.** `forja/config.yaml`: `context` and `rules` for each artifact; list of `forja/specs/` capabilities and of other active changes (warn on overlapping capabilities: possible conflict).
5. **Create the folder** `forja/changes/<name>/` and `.forja.yaml` (created date, rigor, skip_specs, departments empty yet).
6. **Leve fast path**: write `proposal.md` (5-10 lines: Por quê, O que muda, Impacto em uma linha) and `tasks.md` (small tasks with verification and `(skill: x)`). Skip steps 7-9; go to 10.
7. **Proposal and specs** (`especificar`): proposal.md, then one delta spec per listed capability; `skip_specs: true` only when no behavior changes.
8. **Impact** (`impacto`): impact.md with the departments summoned for this rigor (cost shown, asked once).
9. **Design and tasks** (`planejar`): design.md when required (`mudanca` rigor rules; at `completo` always), then tasks.md. At `completo`, show the open decisions from impact and design and wait for answers BEFORE writing tasks.
10. **Verify the plan.** Run `verificar` in change mode, coherence only (no code exists yet): proposal vs specs vs impact vs design vs tasks; every impact row has a task or a decision. Fix CRITICAL findings in the artifacts (confirm with the user if they change scope); show WARNINGs.
11. **Present and STOP**: summary table, decisions, next step. Do not start `aplicar`.

## Rules
1. Announce "Usando a mudança: <name>" and the rigor before writing.
2. Write each artifact as soon as drafted, one at a time, in the config language; say one line before each ("Escrevendo specs/agendamento-consulta/spec.md").
3. If the run is interrupted, a rerun reads the folder, keeps existing artifacts and continues with the first one that is not `done` (status rules in `mudanca`). Never rewrite a done artifact without being asked.
4. Rigor `leve`: at most 2 files plus `.forja.yaml`; if while writing you find behavior contract changes or more than 3 files, say so and offer `padrao`.
5. Never put "how" in the proposal and never put code names in specs; those rules live in `especificar` and `planejar`.
6. Questions at step 1 and 9 are the only stops before the summary; at most 3 questions in total, each with a recommended answer.
7. Tasks that touch production, money, legal documents or data deletion carry `⚠ confirmar`; none is run here.
8. The summary lists every file written with its path and line count, and the number of tasks.
9. If the request is large (more than 3 independent capabilities or more than 20 tasks), propose splitting into several changes before writing; one change = one intent.
10. If a hook or the `diretor` asked for the change, do not re-triage; use its rigor and departments list.
11. After STOP, only a new explicit request ("aplica", `/forja:aplicar`) moves on. "Parece bom" is not a request to apply.

## Example (summary presented at the end)

```text
Mudança: add-lista-espera   Rigor: padrao   Pasta: forja/changes/add-lista-espera/

| Artefato                                | Estado | Resumo                                           |
| --------------------------------------- | ------ | ------------------------------------------------ |
| proposal.md                             | done   | Oferecer horário liberado a quem espera          |
| specs/agendamento-consulta/spec.md      | done   | +1 requisito, 1 modificado (cancelamento 2 h)    |
| specs/lista-espera/spec.md              | done   | nova capacidade, 3 requisitos                    |
| impact.md                               | done   | 5 setores consultados; 2 ATENÇÃO, 0 CRÍTICO      |
| design.md                               | done   | exigido: novo modelo de dados (3 decisões)       |
| tasks.md                                | done   | 14 tarefas em 4 grupos, 1 com ⚠ confirmar        |

Verificação do plano: 0 críticos, 2 avisos (cenário sem tarefa de teste; impacto "jobs" sem decisão).

Decisões para você:
1. Janela de oferta ao paciente da fila: 30 min (recomendado) ou 2 h?
2. Notificar por WhatsApp além de e-mail? (recomendo só e-mail no MVP)

Próximo passo: responda as decisões; depois "aplica add-lista-espera" para implementar.
```

## Anti-patterns
- Writing code or creating a branch "to save time": the boundary is absolute.
- Running every department for a copy fix; or skipping impact for a payment change.
- Asking six questions before writing anything.
- Calling `aplicar` after the summary because the user said "ok".
- Creating `forja/` silently, or reusing a name from the archive.
- Treating verificar findings as noise: CRITICAL ones are fixed before presenting.
- Writing tasks before the user answered the `completo` decisions.

## Handoffs
- `mudanca`: `iniciar` when `forja/` is missing; templates, rigor rules, status, `atualizar`.
- `especificar`: proposal + delta specs. `impacto`: impact.md. `planejar`: design + tasks.
- `verificar`: change mode, coherence of the plan. `diretor`: triage and rigor; summons departments.
- `explorar`: when the request is still a thought. `interrogar`: when the idea needs an interview first.
- `aplicar`: next step, only after a new explicit request. `arquivar`: after applying.

## Sources
- [OpenSpec propose skill](https://github.com/Fission-AI/OpenSpec/blob/main/skills/openspec-propose/SKILL.md) — one-step artifact generation, planning boundary, ambiguity rule (MIT, Fission AI)
- [OpenSpec opsx workflow](https://github.com/Fission-AI/OpenSpec/blob/main/docs/opsx.md) — propose, apply, archive flow (MIT, Fission AI)
- [OpenSpec spec-driven schema](https://github.com/Fission-AI/OpenSpec/blob/main/schemas/spec-driven/schema.yaml) — artifact order and instructions (MIT, Fission AI)
- Local: /home/claude/novos/Fission-AI_OpenSpec/skills/openspec-propose/SKILL.md, docs/opsx.md
