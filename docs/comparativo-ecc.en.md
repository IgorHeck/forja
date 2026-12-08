# forja × Everything Claude Code (ECC)

> [🇧🇷 Português](comparativo-ecc.md) · 🇺🇸 English · [← README](../README.en.md)

forja 0.2.0 was built after a full read of [ECC](https://github.com/affaan-m/ECC) (MIT, version 2.2.3: 72 agents, 328 skills, 99 commands, rules for 21 languages, ~50 hook scripts, 17 schemas). This document records what ECC does well, what does not fit forja, what was brought over and how it was integrated.

## What ECC does well (and forja adopted)

| ECC strength | In forja |
| --- | --- |
| **Layered rules** — `common/` + one folder per language, with `paths:` to load only when needed; "specific beats general" | `rules/` with 13 sets; same layering, shorter, linked to forja's skills and agents |
| **Per-language reviewers** (java-reviewer, typescript-reviewer, ...) with CRITICAL → MEDIUM priorities and diagnostic commands | 8 `revisor-*` agents + `revisor-banco`, using the `revisar` skill's report format (numbered groups, concrete case, verdict) |
| **Build resolvers** with a minimal-diff policy | 1 multi-stack `resolvedor-build` agent + `corrigir-build` skill with a per-stack table |
| **Quality and safety hooks**: lint-config protection, commit checks, `console.log` warning, state before compaction, compact reminder | `edit-guard`, `bash-guard`, `post-edit`, `stop-check`, `pre-compact`, `suggest-compact`, `session-start` |
| **Hook profiles** (`minimal/standard/strict`) and per-id switches | `FORJA_HOOK_PROFILE` and `FORJA_DISABLED_HOOKS` |
| **Hook ids in a sidecar file** (`hooks.metadata.json`) because Claude Code rejects extra keys | same design, checked by the validator |
| **Verification loop** (build → types → lint → tests → security → diff) | `scripts/forja-check.mjs`, executable, per module, with honest NÃO VERIFICADO |
| **Schemas + CI validators** for skills, agents, hooks | `schemas/` + `scripts/ci/validate.mjs` + `tests/` + workflow |
| **Specialised agents**: silent-failure-hunter, pr-test-analyzer, e2e-runner, refactor-cleaner, architect, performance-optimizer, database-reviewer | `cacador-falhas-silenciosas`, `analista-testes`, `executor-e2e`, `simplificador`, `arquiteto`, `otimizador-performance`, `revisor-banco` |
| **Stack skills** (springboot-*, jpa, angular-developer, typescript-patterns, python/golang/csharp-testing) | 6 consolidated stack skills (`java-spring`, `angular`, `node-typescript`, `python-backend`, `go-backend`, `dotnet`) + 2 testing skills (`testes-integracao`, `cobertura-testes`) |

## Where ECC is not a model (and forja avoided it)

| Weakness | Why it hurts | What forja did |
| --- | --- | --- |
| **Size**: 328 skills and 72 agents, many outside software engineering (homelab, trading, logistics, crypto, marketing, video) | hard to find the right skill; descriptions compete and cost context | only what serves web/SaaS/public-sector systems; everything registered in `registry.md` with "applies when" |
| **Duplication**: several skills per topic (springboot-patterns + springboot-tdd + springboot-verification + springboot-security; 6 Django skills) | the same advice in different places, drifting apart | one skill per stack; testing, security and verification have their own cross-cutting skills |
| **Adapters for ~15 tools** (Cursor, Codex, Gemini, Kiro, OpenCode...) in the same tree | half the repository is not for Claude Code | Claude Code only |
| **Huge hooks** (one with 1,500 lines; `hooks.json` with unreadable `node -e` bootstraps) | hard to read, audit and maintain | 50–150 line hooks, one shared library, readable commands |
| **Dogmatic rules** ("ALWAYS immutability", "80% coverage MANDATORY", "TDD MANDATORY") | friction with idiomatic Java/Go and legacy code; encourages assertion-free tests | rules with reasons, explicit per-language exceptions, coverage as a signal with a gate on changed code |
| **Repeated boilerplate** in every agent ("Prompt Defense Baseline") | tokens spent on every call | security rules once, in the common rules |
| **Legacy commands** (99 shims) | duplicate the skills | skills already are commands (`/forja:<name>`) |
| **Manual rule installation** (copy folders, careful not to flatten) | easy to get wrong, overwrites edits, goes stale | `forja-regras.mjs` with stack detection, hash manifest and edit preservation |

## Deliberately left out

- **Continuous learning with "instincts"** and its own persistent memory: Claude Code already has auto memory; forja has `aprender` and `sessao`.
- **Multi-model orchestration, tmux, automated worktrees, dashboards**: out of scope and environment-dependent.
- **GateGuard** (deny the first edit of each file until a search happened): too much friction for daily use; forja prefers `pesquisar-antes` + review.
- **Hookify** (hook rules from markdown files in the project): good idea, but requires trusting versioned files; kept as a future possibility.
- **Unrelated domain skills** (finance, logistics, US healthcare/HIPAA, networking): forja already covers Brazil (LGPD, NFS-e, Pix) and healthcare in general.

## How everything was merged without a mess

```mermaid
flowchart LR
    subgraph ECC
        R1[rules/common + languages]
        A1[reviewers and resolvers]
        H1[quality hooks]
        S1[stack and testing skills]
        V1[verification-loop]
        C1[schemas + CI]
    end
    subgraph forja 0.2.0
        R2[rules/ + forja-regras.mjs]
        A2[revisor-* · resolvedor-build · analista-testes...]
        H2[bash-guard · edit-guard · post-edit · stop-check · pre-compact...]
        S2[java-spring · angular · node-typescript · testes-integracao · cobertura-testes...]
        V2[verificar + forja-check.mjs]
        C2[schemas/ + validate.mjs + tests/]
        D[diretor + registry]
    end
    R1 --> R2
    A1 --> A2
    H1 --> H2
    S1 --> S2
    V1 --> V2
    C1 --> C2
    R2 & A2 & S2 & V2 --> D
```

1. **Everything goes through the director.** Stack skills are departments in the registry; reviewers are in the agents table and the stack routing; `regras` and `corrigir-build` are tools.
2. **Rule ↔ skill ↔ agent point at each other.** Each language rule names the skill that goes deeper and the agent that reviews; the validator checks they exist.
3. **Hooks and scripts share code.** One `patterns.mjs` defines secrets and debug code for the hooks and for `forja-check`.
4. **Existing skills were connected, not duplicated.** `verificar` uses `forja-check`; `revisar` fans out to the reviewers; `tdd` got the per-stack table; `sessao` and `compacto` know the hooks; `ajuda` knows profiles and rules.
5. **Text rewritten.** Nothing was copied; ideas were paraphrased and credited (ECC is MIT; see [CREDITS.md](../CREDITS.md)).
