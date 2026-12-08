# User guide

> [🇧🇷 Português](guia.md) · 🇺🇸 English · [← README](../README.en.md)

From zero to the first shipped change, with examples for a **Java (Spring Boot) + Angular** project, the most common case here. The same steps apply to Node, Python, Go and .NET.

## 1. Prerequisites

| What | Why |
| --- | --- |
| Up-to-date Claude Code | plugins, hooks, skills and `.claude/rules/` with `paths:` |
| Node.js ≥ 18 on PATH | forja's hooks and scripts are plain Node, no dependencies |
| git | commit hooks, stop check, `forja-check` |
| Docker (optional) | integration tests with Testcontainers |

## 2. Install

```text
/plugin marketplace add IgorHeck/forja
/plugin install forja@forja
```

Restart the session. Check with `/plugin` (installed plugins tab) and run the doctor inside the project:

```text
node ~/.claude/plugins/<forja-path>/scripts/forja-doctor.mjs
```

Tip: ask Claude "run the forja doctor" — the `ajuda` skill knows the path (`${CLAUDE_PLUGIN_ROOT}`).

## 3. First session in a project

```mermaid
sequenceDiagram
    participant Y as You
    participant H as session-start hook
    participant C as Claude
    participant S as forja-regras.mjs
    Y->>C: opens Claude Code in the project
    H-->>C: "stack: java, typescript (angular, spring-boot)<br/>rules not installed"
    Y->>C: /forja:regras instalar
    C->>S: detectar
    S-->>C: common, java, sql, typescript, angular, web
    C->>Y: confirm sets and target?
    Y->>C: yes
    C->>S: instalar
    S-->>C: 24 files in .claude/rules/forja/
    C->>Y: active from the next session (or /clear)
```

1. Open Claude Code at the project root. The `session-start` hook detects the stack (also monorepos like `backend/` + `frontend/`) and says when rules are missing.
2. Run `/forja:regras instalar` and confirm the sets. Commit `.claude/rules/forja/` so the team shares the standards.
3. Add `.forja/` to `.gitignore` (session notes and compaction snapshots).
4. Choose the project's **spending level**: `/forja:nivel baixo`, `medio` (default) or `alto`. It is saved in `forja/config.yaml` and applies to every conversation ([custos.en.md](custos.en.md)).
5. Optional, to save more: `node <forja>/scripts/forja-doctor.mjs --instalar-explore` (Haiku Explore).
6. `/clear` so the rules take effect.

## 4. Making a request

### Way 1 — the `forja` prefix

```text
forja adiciona confirmação de consulta por WhatsApp
```

The director answers with a triage line before any work:

```text
forja ▸ tipo M · nível medio · rigor padrão · especificar → impacto (whatsapp, jobs-filas, lgpd) → planejar · ~3 agentes Sonnet · paro depois do plano.
Para mudar: "forja alto: ...", "leve" ou "sem forja".
```

For more or less effort **on this task only**: `forja alto: revisa a migração de pagamentos` or `forja baixo: troca o texto do botão`.

### Way 2 — just ask

With `FORJA_AUTO` on (default), any build/change/fix request inside a project goes through triage. Questions and trivial edits are answered directly.

### Way 3 — call the skill

`/forja:java-spring cria endpoint de reagendamento` — the router runs a "route check" and adds the missing skills (for example `modelar-banco` before, `revisar` after).

## 5. Full example: Spring Boot + Angular

Request: *"forja allow the front desk to reschedule an appointment"*.

| Step | Who | What happens |
| --- | --- | --- |
| Triage | `diretor` | type M, rigor `padrao`, stacks java + angular |
| Proposal and specs | `especificar` | `forja/changes/reagendar-consulta/proposal.md` and `specs/agenda/spec.md` (ADDED/MODIFIED) |
| Impact | `impacto` + departments | `java-spring`, `angular`, `modelar-banco`, `seguranca`, `trilha-auditoria` return notes |
| Plan | `planejar` / `planejador` agent | `tasks.md` with a verification and an owner per task |
| **You approve** | — | no code changed so far |
| Apply | `aplicar` + `tdd` | red `@WebMvcTest` → implementation → green; Angular spec with `HttpTestingController` |
| Review | `revisar` | `revisor-java`, `revisor-angular`, `revisor-banco`, `analista-testes` agents in parallel |
| Verify | `verificar` | `forja-check.mjs`: `mvnw compile`, `mvnw test`, `npm run build`, `ng test --watch=false`, secrets, debug, diff |
| Archive | `arquivar` | specs consolidated, docs and release notes updated |

Meanwhile the hooks work quietly: `edit-guard` stops a password being written into `application.yml`, `post-edit` flags a `System.out.println`, `bash-guard` checks the commit.

## 6. Commands you will use all the time

| Situation | Command |
| --- | --- |
| Not sure which skill | `/forja:ajuda` or `forja <request>` |
| New request | `forja <request>` |
| Continue the plan | `forja continua` |
| Changes in flight | `/forja:mudanca status` |
| Review before the PR | `/forja:revisar` |
| "Is it done?" | `/forja:verificar` |
| Build is broken | `/forja:corrigir-build` |
| Coverage / weak tests | `/forja:cobertura-testes` |
| Stopping for today | `/forja:sessao salvar` (tomorrow: `/forja:sessao retomar`) |
| Review the whole system | `/forja:diretor revisar` |
| Update rules after updating forja | `/forja:regras atualizar` |
| See or change the spending level | `/forja:nivel` · `/forja:nivel baixo` · `/forja:nivel alto --sessao` |
| More effort on one task | `forja alto: <request>` |
| How much context forja uses | `node <forja>/scripts/forja-custo.mjs`, `/context`, `/usage` |

## 7. Settings

Everything goes in the `env` block of `settings.json` (user `~/.claude/settings.json` or project `.claude/settings.json`):

```json
{
  "env": {
    "FORJA_HOOK_PROFILE": "standard",
    "FORJA_AUTO": "on",
    "FORJA_DISABLED_HOOKS": "",
    "FORJA_FORMAT": "off",
    "FORJA_TYPECHECK": "off",
    "FORJA_GIT_GUARD": "off"
  }
}
```

| Variable | Values | Effect |
| --- | --- | --- |
| `FORJA_NIVEL` | `baixo` · `medio` · `alto` | your default spending level when the project sets none ([custos.en.md](custos.en.md)) |
| `FORJA_HOOK_PROFILE` | `minimal` · `standard` · `strict` | how much the hooks do ([details](hooks.en.md)) |
| `FORJA_AUTO` | `on` · `off` · `prefix` | automatic triage of ordinary requests |
| `FORJA_ROUTER` | `on` · `off` | the whole router |
| `FORJA_HOOKS` | `on` · `off` | every forja hook |
| `FORJA_DISABLED_HOOKS` | list of ids | turns specific hooks off |
| `FORJA_GIT_GUARD` | `on` · `off` | confirmation for history-rewriting git commands |
| `FORJA_FORMAT` | `on` · `off` | the project's formatter after each edit |
| `FORJA_TYPECHECK` | `on` · `off` | `tsc` after editing TypeScript |
| `FORJA_COMPACT_AT` / `FORJA_COMPACT_EVERY` | numbers | compact reminder (default 80 / 40 calls) |

## 8. Common problems

| Symptom | Likely cause | What to do |
| --- | --- | --- |
| Hooks do nothing | Node not on Claude Code's PATH | `node --version` in the same terminal; reinstall Node or fix PATH |
| "forja rules not installed" every session | rules installed in the wrong place | `/forja:regras status`; reinstall in the project |
| Rules do not seem to apply | session started before the install | `/clear` or a new session |
| Claude asks before editing `.eslintrc` | `edit-guard` (config protection) | intentional; confirm if you asked for the change |
| Commit blocked for a "secret" | `bash-guard` found a key in the diff | remove the value, use an env var; if it was real, rotate it |
| `console.log` warning in a legitimate script | file outside `scripts/`, `bin/`, `cli/` | move it there or ignore the warning (it never blocks) |
| Compact reminder is annoying | threshold too low for your style | `FORJA_COMPACT_AT=150` or `FORJA_DISABLED_HOOKS=suggest-compact` |
| `forja-check` says NÃO VERIFICADO | the project has no script for the phase | normal; run the right command by hand or add the script |
| Spending too many tokens | level alto, long session, Opus as main model | `/forja:nivel baixo`, `/clear` between tasks, `/model sonnet`, check `/usage` |
| Test output trimmed and I need the full log | `output-trim` hook | ask to redirect it to a file (`> build.log`) and grep it |

Still stuck? `/forja:ajuda <your question>` or open an issue in the repository.
