# forja

> [🇧🇷 Português (main)](README.md) · 🇺🇸 English

A Claude Code plugin for building systems end to end. Skills work as **departments of a company**, coordinated by the `diretor` skill; **agents** do focused work (per-language reviewers, verifier, test writer); **hooks** guard and inform automatically; per-language **rules** tell Claude your project's coding standards; and dependency-free **scripts** do the parts that must be deterministic (verification loop, rules installer, diagnostics).

Every request becomes a documented **change** in a folder, planned with the departments, applied task by task, reviewed, verified with real commands and finally pushed into the right documentation.

| | Count | Where |
| --- | --- | --- |
| Skills (departments and tools) | 97 | [`skills/`](skills/) — Portuguese reading copies in [`pt-br/`](pt-br/) |
| Agents | 26 | [`agents/`](agents/) |
| Rule sets (languages) | 13 | [`rules/`](rules/) — Portuguese in [`pt-br/regras/`](pt-br/regras/) |
| Hooks | 9 | [`hooks/`](hooks/) |
| Scripts | 4 + validator | [`scripts/`](scripts/) |
| JSON schemas | 6 | [`schemas/`](schemas/) |

Stacks with their own department, rules and reviewer: **Java/Kotlin (Spring Boot, Quarkus, JPA, MyBatis)**, **Angular**, **TypeScript/JavaScript (Node, NestJS, Express)**, **React/Next.js**, **Python (FastAPI, Django)**, **Go**, **C#/.NET**; rules also for **Vue**, **PHP**, **SQL/migrations** and **web (HTML, CSS, accessibility)**.

## How the pieces fit

```mermaid
flowchart LR
    U([Your request]) --> R{{forja-router hook}}
    R --> D[diretor<br/>triage]
    D --> S[Skills<br/>departments and tools]
    S --> A[Agents<br/>reviewers, verifier, tester...]
    S --> SC[Scripts<br/>forja-check, forja-regras...]
    RG[(Installed rules<br/>.claude/rules/forja)] -. standards .-> S
    RG -. standards .-> A
    H{{Safety and quality hooks}} -. guard .-> T[Claude's tools<br/>Bash, Edit, Write]
    S --> T
    A --> T
```

- **Skills** say *how* to do each kind of work (model a database, review, test, release...).
- **Rules** say *which standard* to follow while doing it (Java style, Angular testing, SQL security...). They load by themselves: common ones always, language ones only when Claude touches that kind of file.
- **Agents** do focused work in a separate context and return a report.
- **Hooks** run on Claude Code events: they block secrets, ask before destructive commands, warn about leftover `console.log`, save state before compaction.
- **Scripts** are what must not depend on interpretation: running build/tests/lint, installing rules, measuring progress.

Details and more diagrams in [docs/arquitetura.en.md](docs/arquitetura.en.md).

## Quick start

```text
/plugin marketplace add IgorHeck/forja
/plugin install forja@forja
```

Then, inside your project:

```text
/forja:regras instalar          # detects the stack and installs the coding rules (asks first)
forja adiciona confirmação de consulta por WhatsApp
```

- **Start any request with `forja`** and the director classifies it, picks the skills and runs them.
- **Or just ask normally**: the `forja-router` hook tells Claude to go through the director.
- `/forja:ajuda` shows the right command for your situation; `node <plugin>/scripts/forja-doctor.mjs` checks the setup.

Full walkthrough, Java + Angular examples and troubleshooting: [docs/guia.en.md](docs/guia.en.md).

## The life of a change

```mermaid
flowchart LR
    E[explorar<br/>optional] --> P[propor]
    P --> SP[especificar<br/>proposal + delta specs]
    SP --> I[impacto<br/>departments consulted]
    I --> PL[planejar<br/>design + tasks]
    PL --> STOP{{you approve}}
    STOP --> AP[aplicar<br/>tdd per task]
    AP --> RV[revisar<br/>per-stack reviewers]
    RV --> V[verificar<br/>forja-check]
    V --> AR[arquivar<br/>specs + docs]
```

In the user's project forja creates:

```text
forja/
  config.yaml                 context, per-artifact rules, rigor signals
  specs/<capability>/spec.md  the current behaviour of the system
  changes/<change>/           one folder per change in flight
  changes/arquivo/            finished changes, with history
docs/                         the system manual (arc42, decisions, API, runbooks, guides)
.claude/rules/forja/          the installed coding rules (commit them)
.forja/                       session notes and compaction snapshots (git-ignored)
```

**Rigor** is progressive: `leve` (proposal and tasks), `padrao` (everything, with the relevant departments) and `completo` (auth, money, health data, tenants, public API: every department and the mentor).

## Hooks and profiles

| Profile (`FORJA_HOOK_PROFILE`) | What is on |
| --- | --- |
| `minimal` | router, session-start note, blocking secrets and destructive commands |
| `standard` (default) | + lint-config protection, leftover-debug warnings, commit checks, pre-compact snapshot, compact reminder, stop check |
| `strict` | + warnings become confirmations, `git-guard` on, automatic formatter |

Turn one hook off: `FORJA_DISABLED_HOOKS=post-edit,suggest-compact`. All off: `FORJA_HOOKS=off`. Everything goes in the `env` block of `settings.json`. Details: [docs/hooks.en.md](docs/hooks.en.md).

## Documentation

| Document | For |
| --- | --- |
| [docs/guia.en.md](docs/guia.en.md) | install, first use, examples, settings, common problems |
| [docs/arquitetura.en.md](docs/arquitetura.en.md) | how the pieces connect, with diagrams |
| [docs/catalogo.en.md](docs/catalogo.en.md) | every skill, agent, rule set, hook, script and schema |
| [docs/regras.en.md](docs/regras.en.md) | per-language coding rules: layers, install, customisation |
| [docs/hooks.en.md](docs/hooks.en.md) | each hook, profiles, variables, writing your own |
| [docs/testes.en.md](docs/testes.en.md) | testing strategy per stack and how forja itself is tested |
| [docs/comparativo-ecc.en.md](docs/comparativo-ecc.en.md) | what came from Everything Claude Code, what was left out and why |
| [docs/AUTHORING.md](docs/AUTHORING.md) | the standard for writing skills, rules, agents and hooks |
| [docs/SOURCES.md](docs/SOURCES.md) | sources of each skill |
| [CHANGELOG.en.md](CHANGELOG.en.md) | what changed in each version |

Portuguese is the main language of the human documentation; every document has its English twin (`*.en.md`). The skills, rules and agents Claude loads are written in English; Portuguese reading copies live in `pt-br/`.

## Developing forja

```text
npm run validate   # front matter, pt-br pairs, registry, catalog, hooks, links
npm test           # tests for hooks, scripts and libraries (node:test, no dependencies)
```

GitHub CI runs both on Linux and Windows. To add a skill, rule, agent or hook, follow [docs/AUTHORING.md](docs/AUTHORING.md).

## Notices

The `lgpd`, `trilha-auditoria`, `documentos-legais`, `nota-fiscal` and `pagamentos-brasil` skills are engineering guidance, not legal or accounting advice. Points that could not be confirmed in an official source are marked as open questions inside each skill.

The change workflow uses the same file names and spec syntax as [OpenSpec](https://github.com/Fission-AI/OpenSpec) (MIT), without its CLI. Layered rules, per-language reviewer agents and several hooks were inspired by [Everything Claude Code](https://github.com/affaan-m/ECC) (MIT), rewritten and integrated into forja's workflow. See [CREDITS.md](CREDITS.md).

License: MIT.
