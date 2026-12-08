# diretor — workflows revisar, montar, continuar, encaminhar and report templates

Read only when running one of these subcommands. The triage (default) and the spending-level table are in SKILL.md; every cap below follows that table.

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

Limits by spending level: `baixo` 3 departments, run one by one in the main conversation (no subagents); `medio` 6; `alto` 15. If more apply, keep the highest-severity signals and offer the rest as a second run. Checklist-style departments run on Haiku (registry Model column).

### 3. Dispatch the departments

1. Start one subagent per summoned department, using the brief in `references/dispatch.md`, the model from the registry, and the department's mode (`review` for `revisar`, `plan` for `montar`).
2. Run them in parallel batches of up to 5. Each subagent reads only its own SKILL.md plus the contract and profile, so the main conversation stays small.
3. Each subagent returns only its report, following the contract. Reject and re-request a report that has findings without evidence or that does work belonging to another department.
4. Save each report as `docs/diretor/<AAAA-MM-DD>-<modo>/<skill>.md`.

If subagents are not available in the current app, run the departments one by one in the main conversation, reading each SKILL.md in turn, and keep each report under 80 lines.

### 4. Consolidate with the mentor

1. At level `medio` or `alto`, send all reports to the `mentor` agent (Opus) with the consolidation brief in `references/dispatch.md`. At `baixo`, merge them yourself and list conflicts as decisions for the user.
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
