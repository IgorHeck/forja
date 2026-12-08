---
name: nivel
description: "Shows or sets the project's token spending level (baixo, medio, alto) for forja: project, personal or session scope. Command-only. Triggers: /forja:nivel, nível de gasto, gastar menos tokens, modo econômico, spending level."
license: MIT
disable-model-invocation: true
metadata:
  department: processo
  role: tool
  argument-hint: "[baixo|medio|alto] [--pessoal|--sessao] | limpar [--pessoal|--sessao|--projeto]"
  forja-version: "0.3.0"
---

# Spending level (nivel)

Shows and sets how many tokens forja may spend in a project: `baixo`, `medio` (default) or `alto`. The level is stored in files, so it survives new conversations; the `session-start` hook announces it at every session and the `forja-router` hook repeats it on every request.

## When to use
- The user wants forja to spend less (or more) by default in this project.
- The user asks which level is active, or wants a different level only for this conversation.

**Not for:** choosing the model of the main conversation (`/model`, `/effort` — the user's choice; skill `modelos` advises).

## Workflow
The script is `${CLAUDE_PLUGIN_ROOT}/scripts/forja-nivel.mjs`.
1. **No argument:** run `node "${CLAUDE_PLUGIN_ROOT}/scripts/forja-nivel.mjs"` and show the level in force, its source and the three options.
2. **A level:** say what changes (table below) and where it will be saved, then run `... definir <nivel>` with `--pessoal` or `--sessao` when the user asked for that scope. Project scope writes `nivel:` to `forja/config.yaml` (committed, applies to the team).
3. **`limpar`:** remove the session (default), personal or project level.
4. Offer once, never write without a yes: set the main model for the project in `.claude/settings.json` (`"model": "sonnet"` for baixo/medio) and suggest `/effort low` for baixo. The plugin cannot change the main model by itself.
5. For level `baixo` or `medio`, offer once to install a Haiku `Explore` agent: `node "${CLAUDE_PLUGIN_ROOT}/scripts/forja-doctor.mjs" --instalar-explore` (the built-in Explore runs on Opus on subscriptions).

## Levels

| What | baixo | medio (default) | alto |
| --- | --- | --- | --- |
| Rigor when triage is unsure | leve | leve | padrao |
| Departments in `impacto` (type M) | 0–1 | up to 3 | up to 6 |
| Review | general `revisor` only | 1 stack reviewer; several only in sensitive areas | stack reviewers in parallel + `analista-testes` |
| Opus agents (`mentor`, `arquiteto`) | never (asks) | rigor completo only | when a decision is expensive |
| Agent models | Haiku where it works, Sonnet for code | registry table | registry table, effort one step higher |
| `output-trim` lines | 40 | 80 | 200 |
| Answers | telegraphic | direct | complete |
| e2e and coverage in `verificar` | only on request | affected journeys | always |

Precedence (most specific wins): task (`forja alto: ...`, "capricha", "no barato") > session (`.forja/nivel-sessao`, dropped on a new conversation) > personal (`.forja/nivel`) > project (`forja/config.yaml`) > `FORJA_NIVEL` in the user's settings > `medio`.

## Rules
1. **Safety floor at every level:** a change that touches authentication, money, personal or health data, tenant isolation or a production migration always gets a security review. At `baixo`, say what would be skipped and ask to raise the level for that task.
2. Never change the level silently; say the new level and its scope in one line.
3. A per-task level applies to that request only; say so in the triage line.

## Handoffs
- `diretor` — sizes every triage to the level; `revisar`, `impacto`, `verificar` — follow the table.
- `modelos` — which model and effort fit each task; `compacto` — extra-short answers.
- Script `forja-custo.mjs` — measures forja's fixed context cost.

## Sources
Listed in `references/fontes.md` (for maintainers).
