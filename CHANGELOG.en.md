# Changelog

> [🇧🇷 Português](CHANGELOG.md) · 🇺🇸 English

Format based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow [SemVer](https://semver.org/).

## 0.3.0 — 2026-12-08

Token savings as a priority and a per-project spending level. Fixed cost per message from ~26k to ~6.3k tokens (−75%). Details in [docs/custos.en.md](docs/custos.en.md).

### Added
- **Spending level** `baixo` | `medio` | `alto`: `nivel` skill (`/forja:nivel`), `forja-nivel.mjs` script, `nivel` field in `forja/config.yaml`, personal (`.forja/nivel`) and session (`.forja/nivel-sessao`) scopes, per task (`forja alto: ...`, "capricha", "faz no barato") and user default (`FORJA_NIVEL`). Announced by `session-start` in every conversation and repeated by `forja-router` on every request.
- **`output-trim` hook**: tests and builds return only the last 40/80/200 lines (by level), with the real exit code.
- **`forja-custo.mjs` script**: estimated context cost (fixed, on demand, agents per model).
- **Haiku Explore**: `templates/agents/Explore.md` + `forja-doctor --instalar-explore`.
- **Token budgets in the validator**: description ≤ 320, visible descriptions ≤ 18k, agents ≤ 4.5k, `common` ≤ 9k, skill body ≤ 24k characters.
- `docs/custos.md` (PT/EN), a `README.md` in every folder, `tests/nivel.test.mjs`.

### Changed
- **Descriptions** of every skill at most 300 characters (80k → 14.7k characters in context) and agents in one sentence (7.8k → 3k).
- **15 command-only skills** (`disable-model-invocation`): pesquisar-mercado, estimar, pagamentos-polar, feedback-clientes, notas-cliente, retrospectiva, regras, nivel, modelos, escrever-skill, criar-mcp, logo, video-lancamento, engenharia-reversa, saas-boilerplate.
- **Skill bodies** 23% smaller: review checklist and phase deliverables in `references/revisao-e-plano.md`, sources in `references/fontes.md`.
- **`diretor`** 21.8k → 13.3k characters: spending-level table, safety floor, model escalation rule, triage line with cost; revisar/montar/continuar/encaminhar flows in `references/fluxos.md`.
- **Agent models and limits**: all with `effort` and `maxTurns`; `verificador` on Haiku (the script does the work); `revisor-banco`, `cacador-falhas`, `otimizador-performance` from high to medium; `mentor` only at rigor completo.
- **Registry**: 8 departments from Opus to `sonnet+` (Opus only at level alto); `homologacao` and `analytics-produto` on Haiku; at level baixo departments run without subagents.
- `revisar`, `impacto` and `verificar` sized to the level.
- **`common` rules** from 15.7k to 7.6k characters, with a direct-answers rule.
- Shorter `forja-router` and `session-start` notes.
- `plugin.json` lists agents explicitly.
- Every skill at `forja-version: 0.3.0`.

## 0.2.0 — 2026-12-08

Full revision after a complete read of Everything Claude Code (ECC): forja goes from "skills + 2 hooks" to a plugin with rules, per-stack agents, profiled hooks, scripts, schemas, tests and CI — all connected to the director. Comparison in [docs/comparativo-ecc.en.md](docs/comparativo-ecc.en.md).

### Added
- **Coding rules** (`rules/`, 13 sets, 47 files): `common` always loaded; `java`, `kotlin`, `typescript`, `angular`, `react`, `vue`, `python`, `golang`, `csharp`, `php`, `sql`, `web` path-scoped. Portuguese reading copies in `pt-br/regras/`.
- **Rules installer** `scripts/forja-regras.mjs` (detect, list, install, update, remove, status) with monorepo detection and a hash manifest that preserves edits; `regras` skill.
- **6 stack skills**: `java-spring`, `angular`, `node-typescript`, `python-backend`, `go-backend`, `dotnet` (new `stacks` department).
- **3 quality skills**: `testes-integracao` (Testcontainers, WireMock/MSW, contracts), `cobertura-testes` (coverage per stack, gates, mutation), `corrigir-build` (red build with a minimal diff).
- **16 agents**: `revisor-java`, `revisor-typescript`, `revisor-angular`, `revisor-react`, `revisor-vue`, `revisor-python`, `revisor-go`, `revisor-csharp`, `revisor-banco`, `analista-testes`, `cacador-falhas-silenciosas`, `executor-e2e`, `resolvedor-build`, `simplificador`, `arquiteto` (Opus), `otimizador-performance`.
- **7 hooks**: `session-start`, `bash-guard`, `edit-guard`, `post-edit`, `suggest-compact`, `pre-compact`, `stop-check`; shared runtime with `minimal/standard/strict` profiles, `FORJA_DISABLED_HOOKS` and `FORJA_HOOKS=off`; `hooks.metadata.json` with stable ids.
- **Scripts**: `forja-check.mjs` (per-module verification loop), `forja-status.mjs`, `forja-doctor.mjs`; shared libraries in `scripts/lib/`.
- **JSON schemas** for skills, agents, rules, hook metadata, `forja/config.yaml` and the rules manifest.
- **Validator** `scripts/ci/validate.mjs`, **tests** in `tests/` (node:test, no dependencies) and **CI** on GitHub Actions (Ubuntu and Windows).
- **New documentation** in Portuguese (main) and English: guide, architecture with diagrams, catalog, hooks, rules, testing, ECC comparison, authoring; `README.en.md`.
- `skills/tdd/references/stacks.md`: TDD commands per stack.

### Changed
- `diretor`: "When to use" section, map of the pieces, per-stack reviewers in the change workflow, rule-install suggestion in triage, `corrigir-build` for red builds, Sources.
- Registry: Stacks department, new quality departments, agents table, stack routing, new routing rows; Portuguese copy fixed (it marked ready skills as `planned`).
- `revisar` fans the review out to per-stack agents; `verificar` uses `forja-check`; `tdd`, `sessao`, `compacto`, `git-seguro`, `mudanca`, `ajuda`, `escrever-skill` connected to the new pieces.
- `forja-router` and `git-guard` use the shared runtime; `git-guard` also covers PowerShell and turns on with the `strict` profile.
- `docs/AUTHORING.md` covers rules, agents and hooks; Portuguese version in `docs/autoria.md`.
- Every skill at `forja-version: 0.2.0`.

## 0.1.0

- First version: 87 skills as departments coordinated by the `diretor`, OpenSpec-inspired change workflow, 10 agents, `forja-router` and `git-guard` hooks, Portuguese reading copies in `pt-br/`.
