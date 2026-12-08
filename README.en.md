# forja

> [🇧🇷 Português (main)](README.md) · 🇺🇸 English

A Claude Code plugin for building systems end to end **with low token cost**. You make the request; the **director** works out what it is, picks the skills (departments of a "company"), calls specialist agents with the right model for each job and stops when it needs your approval. Hooks guard and inform automatically, per-language rules keep the code standard and scripts do what must be exact.

| | Count | Folder |
| --- | --- | --- |
| Skills (departments and tools) | 98 (15 command-only) | [`skills/`](skills/) |
| Agents (Haiku, Sonnet, Opus) | 26 | [`agents/`](agents/) |
| Per-language rule sets | 13 | [`rules/`](rules/) |
| Hooks | 10 | [`hooks/`](hooks/) |
| Scripts (no dependencies) | 6 + validator | [`scripts/`](scripts/) |
| JSON schemas | 6 | [`schemas/`](schemas/) |

Stacks with their own department, rules and reviewer: **Java/Kotlin (Spring Boot, Quarkus, JPA, MyBatis)**, **Angular**, **TypeScript/JavaScript (Node, NestJS)**, **React/Next.js**, **Python**, **Go**, **C#/.NET**; rules also for Vue, PHP, SQL and web.

---

## Quick start

```text
/plugin marketplace add IgorHeck/forja
/plugin install forja@forja
```

Inside your project, once:

```text
/forja:regras instalar      detects the stack and installs the coding rules (asks first)
/forja:nivel medio          sets how much forja may spend in this project (baixo | medio | alto)
```

Then just ask:

```text
forja adiciona confirmação de consulta por WhatsApp
```

---

## The director: the front door

You do not need to memorise 98 skills. Start any request with **`forja`** (or just ask; the `forja-router` hook calls the director) and it:

1. **classifies** the request: question, trivial edit, bug, small change, feature, high risk, whole-system review, new system, docs, deploy or continue;
2. **sizes it to the spending level** (how many departments and agents, on which model);
3. **shows a triage line before doing anything**:

```text
forja ▸ tipo M · nível medio · rigor padrão · especificar → impacto (modelar-banco, seguranca) → planejar · ~2 agentes Sonnet · paro depois do plano.
Para mudar: "forja alto: ...", "leve", "sem forja".
```

4. runs the skills in the right order and **stops after the plan** until you say "aplica".

```mermaid
flowchart LR
    U([your request]) --> R{{forja-router hook<br/>+ spending level}}
    R --> D[diretor<br/>triage]
    D -->|question / trivial| X[answers or does it directly]
    D -->|bug| DG[diagnosticar]
    D -->|change| P[propor → aplicar → revisar → verificar → arquivar]
    D -->|whole system| RV[revisar / montar]
    P --> A[agents<br/>Haiku · Sonnet · Opus]
    P --> S[scripts<br/>forja-check...]
```

| Director command | For |
| --- | --- |
| `forja <request>` | any request (automatic triage) |
| `forja continua` | continue the plan or change in flight |
| `/forja:diretor revisar` | review the whole system, department by department |
| `/forja:diretor montar <description>` | plan a new system by phases |
| `/forja:diretor encaminhar <request>` | just find which skill solves it |
| `/forja:diretor equipe` | see the departments |

---

## Spending level: low, medium or high

forja treats token cost as a priority. You choose the level **once per project**; it is saved in `forja/config.yaml` and announced in every new conversation by the `session-start` hook.

| | 🟢 baixo | 🟡 medio (default) | 🔴 alto |
| --- | --- | --- | --- |
| Departments consulted on a feature | 0–1 | up to 3 | up to 6 |
| Agents without asking | 1 | 3 | 6 |
| Review | 1 general reviewer | 1 stack reviewer (several in sensitive areas) | stack reviewers in parallel |
| Opus | only if you accept | high risk only | expensive decisions |
| Test/build logs | last 40 lines | 80 | 200 |
| Answers | telegraphic | direct | complete |

```text
/forja:nivel                    shows the level and its source
/forja:nivel baixo              project (committed)
/forja:nivel alto --pessoal     just you, in this project
/forja:nivel alto --sessao      this conversation only
forja alto: revisa a migração   this task only  ("capricha" and "faz no barato" work too)
```

**Safety floor:** at any level, auth, money, personal/health data, tenants and production migrations get a security review. At `baixo` forja warns and asks.

Cost and how to measure it: [docs/custos.en.md](docs/custos.en.md) and `node scripts/forja-custo.mjs`. forja's fixed cost is **~6k tokens per message** (it was ~26k in 0.2.0).

---

## Most used commands

| Situation | Command |
| --- | --- |
| Not sure which skill | `/forja:ajuda` or `forja <request>` |
| New request | `forja <request>` |
| Changes in flight | `/forja:mudanca status` |
| Review before the PR | `/forja:revisar` |
| "Is it done?" | `/forja:verificar` (runs build, types, lint, tests, secrets) |
| Build is broken | `/forja:corrigir-build` |
| Strange bug | `/forja:diagnosticar` |
| Coverage / weak tests | `/forja:cobertura-testes` |
| Stop for today / resume | `/forja:sessao salvar` · `/forja:sessao retomar` |
| Change the spending level | `/forja:nivel <baixo\|medio\|alto>` |
| Install/update rules | `/forja:regras instalar` · `/forja:regras atualizar` |
| Check the setup | `node <forja>/scripts/forja-doctor.mjs` |

Full list: [docs/catalogo.en.md](docs/catalogo.en.md).

---

## The pieces and how they connect

| Piece | What it is | When it comes in | Cost |
| --- | --- | --- | --- |
| [**Skills**](skills/) | "how to" manuals for each kind of work | when the request matches or you call `/forja:<name>` | short description always; body only when used; 🔒 15 command-only |
| [**Agents**](agents/) | specialists working apart and returning a report | when a skill or the director delegates | each one's model (Haiku/Sonnet/Opus) |
| [**Rules**](rules/) | per-language coding standards | always (`common`) or when touching that file type | ~2k fixed tokens |
| [**Hooks**](hooks/) | automatic guards on events | by themselves | zero (outside the model) |
| [**Scripts**](scripts/) | what must be exact: verify, install rules, level, cost | hooks, skills and you | zero |
| [**Schemas**](schemas/) | required file formats | validator and editor | — |

```mermaid
flowchart TB
    H{{hooks}} -->|level + triage| D[diretor]
    D --> SK[skills]
    SK --> AG[agents]
    SK --> SC[scripts]
    RG[(installed rules)] -. standards .-> SK & AG
    H -. block secrets, trim logs .-> T[Claude's tools]
```

### The life of a change

```text
propor (especificar → impacto → planejar)  →  you approve  →  aplicar (tdd)  →  revisar  →  verificar  →  arquivar
```

Your project gets: `forja/config.yaml` (context, level), `forja/changes/<change>/` (proposal, specs, impact, tasks), `forja/specs/` (current behaviour), `.claude/rules/forja/` (rules) and `.forja/` (session notes, git-ignored).

### Hooks

| Hook | Does |
| --- | --- |
| `session-start` | announces the level, active changes and missing rules |
| `router` | calls the director and repeats the level on every request |
| `bash-guard` | asks before destructive commands; blocks commits with secrets |
| `edit-guard` | blocks secrets in code; asks before weakening lint configs |
| `output-trim` | tests and builds return only the end of the log (big saving) |
| `git-guard` | asks before rewriting history (optional) |
| `post-edit` · `stop-check` | flag leftover `console.log`/`System.out.println` |
| `suggest-compact` · `pre-compact` | compact at the right time without losing state |

Profiles: `FORJA_HOOK_PROFILE=minimal|standard|strict`. Turn one off: `FORJA_DISABLED_HOOKS=<id>`. Details: [docs/hooks.en.md](docs/hooks.en.md).

---

## Settings (`env` block of `settings.json`)

| Variable | Default | For |
| --- | --- | --- |
| `FORJA_NIVEL` | `medio` | your default level when the project sets none |
| `FORJA_HOOK_PROFILE` | `standard` | hook intensity |
| `FORJA_AUTO` | `on` | `off`: the director only starts with the `forja` prefix |
| `FORJA_DISABLED_HOOKS` | — | turn specific hooks off |
| `FORJA_GIT_GUARD` · `FORJA_FORMAT` · `FORJA_TYPECHECK` | `off` | git guard, formatter, tsc after edits |

---

## Documentation

| Document | For |
| --- | --- |
| [docs/guia.en.md](docs/guia.en.md) | install, first use, Java + Angular example, common problems |
| [docs/custos.en.md](docs/custos.en.md) | **token cost**, spending level, right model, measuring |
| [docs/arquitetura.en.md](docs/arquitetura.en.md) | how the pieces connect, with diagrams |
| [docs/catalogo.en.md](docs/catalogo.en.md) | every skill, agent, rule set, hook, script and schema |
| [docs/regras.en.md](docs/regras.en.md) | coding rules: layers, install, customisation |
| [docs/hooks.en.md](docs/hooks.en.md) | each hook, profiles, variables |
| [docs/testes.en.md](docs/testes.en.md) | testing strategy per stack and forja's own tests |
| [docs/comparativo-ecc.en.md](docs/comparativo-ecc.en.md) | what came from Everything Claude Code and what was left out |
| [docs/AUTHORING.md](docs/AUTHORING.md) | writing skills, rules, agents and hooks |
| [CHANGELOG.en.md](CHANGELOG.en.md) | what changed in each version |

Every folder has a `README.md` explaining what it holds. Portuguese is the main language of the human docs; every document has an English twin (`*.en.md`). The skills, rules and agents Claude reads are in English (shorter and more precise), with Portuguese reading copies in [`pt-br/`](pt-br/).

## Developing forja

```text
npm run validate   # schemas, pt-br pairs, registry, catalog, hooks, links and token budgets
npm test           # hooks, scripts, libraries and spending level (node:test, no dependencies)
node scripts/forja-custo.mjs   # context cost
```

CI runs everything on Linux and Windows. Standards in [docs/AUTHORING.md](docs/AUTHORING.md).

## Notices

The `lgpd`, `trilha-auditoria`, `documentos-legais`, `nota-fiscal` and `pagamentos-brasil` skills are engineering guidance, not legal or accounting advice. The change workflow follows the [OpenSpec](https://github.com/Fission-AI/OpenSpec) format (MIT); layered rules, per-language reviewers and several hooks were inspired by [Everything Claude Code](https://github.com/affaan-m/ECC) (MIT). Full credits in [CREDITS.md](CREDITS.md).

License: MIT.
