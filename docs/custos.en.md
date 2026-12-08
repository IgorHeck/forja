# Token cost

> [🇧🇷 Português](custos.md) · 🇺🇸 English · [← README](../README.en.md)

Saving tokens is a priority in forja. This document explains where forja spends, how it saves, how to choose the spending level and how to measure.

## 1. Where tokens go

```mermaid
flowchart LR
    subgraph Fixed["Fixed: every message"]
        D[visible skill descriptions]
        A[agent descriptions]
        C[common rules]
    end
    subgraph OnDemand["On demand"]
        S[body of a used skill<br/>stays for the session]
        L[language rules<br/>only for that file type]
        R[references/<br/>only when read]
    end
    subgraph Work["Work"]
        AG[subagents<br/>each with its own context]
        O[command output<br/>test and build logs]
        T[answers and reasoning<br/>output costs ~5x input]
    end
```

| Piece | 0.2.0 | 0.3.0 | How |
| --- | --- | --- | --- |
| Skill descriptions (fixed) | ~20k tokens | **~3.7k** | descriptions ≤ 300 characters; 15 rare skills command-only (cost 0) |
| Agent descriptions (fixed) | ~2k | **~0.8k** | one sentence on when to use |
| `common` rules (fixed) | ~4k | **~1.9k** | essentials only; details in skills |
| **Fixed total per message** | **~26k** | **~6.3k (−75%)** | `node scripts/forja-custo.mjs` |
| Body of a used skill | ~5–7k | ~3–5k | review checklist, plan and sources moved to `references/` |
| `diretor` (most used skill) | ~5.4k | ~3.3k | `revisar`/`montar`/`continuar` flows in `references/fluxos.md` |
| Test/build logs | whole | last 40/80/200 lines | `output-trim` hook |
| Subagents in a medium request | up to ~10, some Opus | up to 3, Sonnet/Haiku | spending level + right model per agent |

Numbers are estimates (~4 characters per token) from file sizes. Your session's real numbers are in `/context` and `/usage`.

## 2. Spending level

The level controls how much work forja triggers. It is stored in a file and applies to every conversation in the project.

| | 🟢 baixo | 🟡 medio (default) | 🔴 alto |
| --- | --- | --- | --- |
| Rigor when unsure | leve | leve | padrao |
| Departments in `impacto` | 0–1 | up to 3 | up to 6 |
| Subagents without asking | 1 | 3 | 6 |
| Review | general `revisor` only | 1 stack reviewer (several only in sensitive areas or > ~200 lines) | stack reviewers + `analista-testes` |
| Opus | asks first | rigor completo only | for expensive decisions |
| `output-trim` | 40 lines | 80 | 200 |
| e2e and coverage in `verificar` | on request | affected journeys | always |
| Answers | telegraphic | direct | complete |

**Safety floor:** at any level, changes to auth, money, personal/health data, tenants or production migrations get a security review. At `baixo`, forja warns and asks whether to raise the level for that task.

### How to change it

```text
/forja:nivel                     shows the level in force and its source
/forja:nivel baixo               writes forja/config.yaml (project, committed)
/forja:nivel alto --pessoal      just you, in this project (.forja/nivel, git-ignored)
/forja:nivel alto --sessao       only until the next new conversation or /clear
/forja:nivel limpar --sessao     back to the project level
forja alto: revisa a migração    this task only
"capricha nessa" / "faz no barato"   the router reads them as alto / baixo for this task
```

```mermaid
flowchart LR
    T[task] --> S[session] --> P[personal] --> PR[project] --> U[FORJA_NIVEL] --> D[medio]
```

The leftmost one that exists wins. The `session-start` hook announces the level at the start of every conversation and `forja-router` repeats it on every request, so nothing depends on memory.

## 3. The right model for each job

| Work | Model | Agents |
| --- | --- | --- |
| Reading, exploring, docs, running scripts and reading reports | **Haiku** (effort low) | `explorador`, `pesquisador-docs`, `documentador`, `verificador` |
| Code, tests, reviews, planning, builds | **Sonnet** (effort medium) | `revisor-*`, `testador`, `resolvedor-build`, `executor-e2e`, `planejador`, `simplificador`... |
| Expensive-to-get-wrong decisions: architecture, security, consolidation | **Opus** (effort medium/high) | `arquiteto`, `auditor-seguranca`, `mentor` |

- Every agent has `maxTurns` so it cannot run forever.
- Registry departments: `haiku` for checklists, `sonnet` by default, `sonnet+` = Opus only at level `alto`.
- Escalation rule: start with the cheapest; go up only when the attempt failed or the safety floor applies.
- **The main conversation** uses the model you choose (`/model`, `/effort`); forja does not switch it. Day to day: Sonnet; to plan something big: `opusplan` (Opus in plan mode, Sonnet executing).
- **Haiku Explore:** the built-in Explore agent runs on the session model (Opus on subscriptions). `node scripts/forja-doctor.mjs --instalar-explore` installs a Haiku Explore in `~/.claude/agents/`.

## 4. Habits that save (official Claude Code docs)

| Habit | Why |
| --- | --- |
| `/clear` when switching tasks (before it, `/forja:sessao salvar`) | `/clear` costs nothing; stale context is resent with every message |
| `/compact` only at boundaries, saying what to keep | compaction reads the whole conversation |
| Specific requests ("validate the CPF in `PacienteService`") | vague requests make Claude scan the project |
| Plan mode (Shift+Tab) for big tasks | avoids redoing work on the wrong path |
| `/effort low` for simple tasks | reasoning is billed as output |
| CLIs (`gh`, `aws`) instead of MCPs when possible | MCPs take context with their tools |
| CLAUDE.md under ~200 lines | it loads in every session |
| `/usage` now and then | shows what weighed and recommends actions (`f` applies them) |

## 5. Measuring

```text
node scripts/forja-custo.mjs        forja's fixed cost, heaviest skills, rules per language, agents per model
/context                            the session window right now
/usage                              tokens, cost, cache and recommendations
```

The validator (`npm run validate`) has **budgets** that stop forja from growing again: visible descriptions ≤ 18k characters, agent descriptions ≤ 4.5k, `common` ≤ 9k, skill body ≤ 24k and skill description ≤ 320 characters.

## Sources

- [Claude Code: Manage costs](https://code.claude.com/docs/en/costs) — `/usage`, models, effort, output-filtering hooks, subagents, `/clear` vs `/compact`.
- [Claude Code: Skills](https://code.claude.com/docs/en/skills) — descriptions always in context, `disable-model-invocation`, bodies that stay in the session, `context: fork`.
- [Claude Code: Subagents](https://code.claude.com/docs/en/sub-agents) — `model`, `effort`, `maxTurns`, the Explore override.
- [ECC](https://github.com/affaan-m/ECC) — model-per-task table, `context-budget`, install profiles.
- [Caveman](https://github.com/JuliusBrussee/caveman) and [SuperClaude token-efficiency](https://www.skills.sh/superclaude-org/superclaude_framework/token-efficiency) — compact answers (idea; forja uses a short rule instead of an always-loaded skill).
