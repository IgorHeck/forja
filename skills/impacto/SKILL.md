---
name: impacto
description: "Writes impact.md of a change: where it will touch, what is impacted, per-department contributions, data and migration, security and compliance, tests, affected documentation (the table that arquivar executes), rollout and open decisions. Sends the explorador agent to map touch points, picks the departments from the registry and config, dispatches them in plan mode scoped to the change (parallel batches of 5), has the mentor consolidate at completo rigor. Facts only with evidence. Argument: change name. Triggers: impacto, o que isso impacta, onde vai mexer, mapear impacto, quem é afetado, documentação afetada, análise de impacto, impact analysis, blast radius, what does this touch. Not for: the proposal and specs (especificar), design and tasks (planejar), auditing an existing system (diretor revisar)."
license: MIT
metadata:
  department: processo
  role: tool
  argument-hint: "<change-name>"
  forja-version: "0.2.0"
---

# Impact map (impacto)

Writes `forja/changes/<name>/impact.md`: the place where the departments contribute to a change. It answers four questions with evidence: where will it touch, what is affected, what does each specialty say, and which documentation must change when it is applied. Its last table, "Documentação afetada", is exactly what `arquivar` executes. This is forja's addition to the OpenSpec flow.

## When to use
- After the proposal (and specs, when they exist) of a `padrao` or `completo` change; called by `propor`.
- The scope of a change grew and the impact must be redone.
- "O que isso mexe?", "quem é afetado?", before deciding to go ahead.

**Not for:** `leve` changes (no impact file; one line in the proposal); writing proposal and specs (`especificar`); design and tasks (`planejar`); auditing the whole system (`diretor revisar`); implementing (`aplicar`).

## Core principles
1. **Evidence or "a confirmar".** Every row cites `file:line` or a command; without it the row says "a confirmar".
2. **Only the departments whose signals appear.** Specialists are summoned by the change's signals, not by habit.
3. **Departments contribute, they do not take over.** Their notes are condensed copies of what they returned; tasks keep their owner skill.
4. **Plan mode, scoped.** Departments read the change and the touched code; they never edit.
5. **Writes only `impact.md`** inside the change folder.

## Workflow
1. **Select the change** (`mudanca` rule: name, conversation, only active, else ask) and announce "Usando a mudança: <name>". Require `proposal.md` done; if not, hand to `especificar`. Read proposal, delta specs (if any), `.forja.yaml`, `forja/config.yaml`.
2. **Rigor gate.** `leve`: stop and say no impact file is needed. `padrao`: max 6 departments. `completo`: max 15, plan mode, `mentor` consolidates.
3. **Map touch points.** Send the `explorador` agent with the proposal and specs: callers, tests, config, migrations, jobs, docs, API routes, feature flags that relate to each capability. It returns facts with paths, under 120 lines. Without subagents, do it yourself with grep/glob and the same output shape.
4. **Choose the departments.** From `skills/diretor/references/registry.md` take every row with Status `ready` and Role `department` whose "Applies when" matches a signal in the proposal, the specs or the touch map. Add `config.departments.always`, remove `config.departments.never`. Show the list with, per department, the signal that selected it, the model and the cost (one subagent per department; N departments = N reads of the change plus the code they touch); ask once: "Consulto estes N setores? (sim / tirar X / adicionar Y)". Over the cap: drop the weakest signals and say which.
5. **Dispatch** in plan mode, scoped to the change, in parallel batches of 5, each with the "Change impact brief" in `skills/diretor/references/dispatch.md`. Each returns an Impact Note (format in `mudanca/references/formatos.md`, 40 lines max). Without subagents: run the departments one by one, reading each `SKILL.md` (and only the references it points to), writing the note yourself, 40 lines max each.
6. **Consolidate.** At `completo`: the `mentor` agent merges the notes, removes duplicates, finds conflicts between departments and turns unsettled ones into numbered user decisions. At `padrao`: do it yourself in a short pass.
7. **Assemble impact.md** in the exact format (`mudanca/references/formatos.md`): sections 1 to 9, header with rigor, departments consulted and date. Sections 1 and 2 come from the touch map and the notes; section 3 holds the condensed notes; sections 4 to 6 aggregate; section 8 names the order of deploy and rollback and hands to `lancar`.
8. **Fill "Documentação afetada"** applying the docs sync map (Rules, 6) to every artifact of the change plus the notes' "Docs afetados".
9. **Self-check**: every row has evidence or "a confirmar"; every NOT APPLICABLE note is listed with its reason in one line; section 7 has a row for each delta spec; no department named that was not consulted.
10. **Show** a summary (counts by status and severity, decisions, docs rows) and wait. Do not write tasks or design: that is `planejar`.

## Rules
1. Facts only with evidence. "Provavelmente afeta o relatório" is not a row; "a confirmar: relatório financeiro (src/relatorios/ não lido)" is.
2. Severity scale: crítico (data loss, legal, security, outage), alto (breaks a flow or customer), médio (rework or cost), baixo. Each impacted row has a mitigation.
3. A department note over 40 lines is cut to the 40 most relevant; a NOT APPLICABLE note is one line: reason and the signal that would make it apply.
4. Conflicts between departments are decisions for the user, never resolved silently.
5. Data and migration: for any schema change write the order (expand, backfill, contract), the rollback and the estimated rows affected; "nenhuma" only when really none.
6. Docs sync map for section 7:

| Source in the change | Destino | What to update |
| --- | --- | --- |
| delta specs | `forja/specs` | sync per capability |
| design decisions | `docs/decisoes` | one MADR per decision |
| data, architecture, security items | `docs/arquitetura` | arc42 section (context, building blocks, deployment, crosscutting) |
| new or changed endpoints | `docs/api` | endpoint reference |
| runbook, alert, rollback items | `docs/runbooks` | operational steps |
| user-visible behavior | `docs/guias` | how-to or reference (Diátaxis) |
| new terms | `docs/glossario` | term and definition |
| proposal Why/What | `changelog/notas-cliente` | draft for `notas-cliente`; do not hand-write the changelog when release-please is used |
| setup or usage change | `README` | the section |

7. Section 7 rows name the file when it exists (checked with a read), else "criar a partir de `documentar`" (needs the user's yes at archive).
8. Design not required: write "design dispensado: <reason>" in section 8 or 9.
9. The subagent prompt contains the change's artifacts and the touched paths, never the whole repo dump; never send secrets or `.env` contents.
10. Rerunning keeps user-written text in sections 9 (decisions answered) and replaces the rest after showing the diff.
11. If a department answers CRÍTICO, show it at the top of the summary and recommend answering it before `planejar`.

## Example (excerpt, clinic scheduling, change add-lista-espera)

```markdown
# Impacto: Lista de espera na agenda
> rigor: padrao · departamentos consultados: modelar-banco, jobs-filas, notificacoes, lgpd, multi-tenant · data: 2026-12-08

## 1. Onde vai mexer
| Área / arquivo | O que muda | Evidência |
| --- | --- | --- |
| src/agenda/cancelar.ts | após cancelar, chama a oferta da fila | src/agenda/cancelar.ts:31 |
| prisma/schema.prisma | nova tabela ListaEspera (clinicId, pacienteId, especialidadeId) | prisma/schema.prisma:88 |
| src/jobs/ | job que expira ofertas em 30 min | a confirmar (pasta jobs/ não lida) |

## 2. O que é impactado
| Quem/o quê | Como é afetado | Severidade | Mitigação |
| --- | --- | --- | --- |
| Pacientes | recebem ofertas por e-mail | médio | opt-out na oferta |
| Cache da agenda | horário liberado deve invalidar | médio | invalidar chave agenda:{clinicId} |

## 3. Contribuição por setor
### multi-tenant — status: ATENÇÃO
- Pontos de contato: queries da fila sem clinicId (src/agenda/fila.ts:12)
- Riscos: vazamento entre clínicas — alto — filtro por clinicId + teste
- Decisões que dependem do usuário: —
- Tarefas a incluir: teste de isolamento da fila (skill: multi-tenant)

## 7. Documentação afetada
| Destino | Seção / arquivo | O que atualizar | Fonte |
| --- | --- | --- | --- |
| forja/specs | agendamento-consulta, lista-espera | sync dos deltas | specs/ |
| docs/decisoes | 0007-lista-espera-por-especialidade.md | decisão D1 | design.md |
| docs/guias | como-gerenciar-lista-espera.md | passo a passo da recepção | specs/lista-espera |
```

## Anti-patterns
- Summoning every department "to be safe": cost and noise; use signals.
- Rows without evidence presented as facts.
- Copying whole department reports instead of the condensed Impact Note.
- Letting a department write code or tasks outside its note.
- Leaving "Documentação afetada" empty ("nenhuma" needs a one-line reason).
- Inventing departments that are not in the registry, or summoning `planned` ones.
- Resolving a conflict between `seguranca` and a product wish without asking.

## Handoffs
- `especificar`: proposal and delta specs before this. `planejar`: design and tasks after, reading impact.md.
- `diretor`: the registry, the "Change impact brief" in `dispatch.md`, the departments. `mentor` agent: consolidation. `explorador` agent: touch map.
- `propor`: calls this step. `mudanca`: formats, config, rigor. `verificar`: checks impact coverage by tasks.
- `documentar`: owner of the docs sync targets. `lancar`: section 8 rollout. `arquivar`: executes section 7.

## Sources
- [OpenSpec concepts](https://github.com/Fission-AI/OpenSpec/blob/main/docs/concepts.md) — artifacts and dependency graph the impact step plugs into (MIT, Fission AI)
- [OpenSpec spec-driven schema](https://github.com/Fission-AI/OpenSpec/blob/main/schemas/spec-driven/schema.yaml) — artifact instructions style (MIT, Fission AI)
- [OpenSpec opsx workflow](https://github.com/Fission-AI/OpenSpec/blob/main/docs/opsx.md) — flow where impact is added (MIT, Fission AI)
- Local: skills/diretor/references/registry.md, contract.md, dispatch.md (forja); impact.md itself is forja's own addition, not in OpenSpec
