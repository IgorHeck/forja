---
name: ajuda
description: "Help and index for the forja plugin: shows which /forja: commands exist grouped by situation (the change workflow explorar, propor, especificar, impacto, planejar, aplicar, verificar, arquivar, mudanca; start an idea; quality and review; security and release; Brazil; documents and process; extras), explains the \"forja ...\" prefix and automatic triage with their settings (FORJA_AUTO, FORJA_ROUTER, FORJA_GIT_GUARD), how the diretor skill runs departments (revisar, montar, continuar, encaminhar, equipe), which skills are ready or still planned (read from registry.md, never from memory), and picks the right command for what the user describes. Argument: optional topic or situation. Triggers: \"/forja:ajuda\", \"como desligo a triagem automática\", \"o que é uma mudança\", \"que comandos existem\", \"qual skill uso para isso\", \"como funciona o forja\", \"por onde começo\", \"o que o diretor faz\", \"forja help\", \"which command should I use\", \"list forja skills\". Not for: doing the work of a skill itself (call that skill)."
license: MIT
metadata:
  role: tool
  department: processo
  argument-hint: "[topic or situation, optional]"
  forja-version: "0.2.0"
---

# Forja help

The index of the forja plugin. It tells the user which command fits their situation and how the pieces work together, and it always reads the current roster from a file instead of guessing.

## When to use
- The user does not know which command to run, asks what forja can do, or asks how the director works.
- The user describes a situation ("I have a rough idea", "something is slow", "I am about to release") and needs the right entry point.
- Someone wants the list of ready versus not-yet-built skills.

**Not for:** doing the work (invoke the skill itself), questions about Claude Code in general, or editing the plugin (`escrever-skill`).

## Core principles
1. **The registry is the source of truth.** `skills/diretor/references/registry.md` lists every skill, its role, when it applies, its model and its status. Read it and the `skills/` folder each time; do not rely on a memorized list, and do not copy the table into your answer.
2. **Answer the situation, not the catalogue.** Recommend one command (two at most), say why, and show the exact line to type.
3. **Never present a `planned` skill as available.** Say it is not built yet and offer the nearest ready alternative.
4. **Short.** The user asked for directions, not a manual.

## Workflow
1. **Read the roster.** Open `../diretor/references/registry.md` (the Status column: `ready` or `planned`) and list the folders in `skills/`. Result: the current set of ready skills.
2. **Decide the intent.**
    - No argument, or "list" / "help": show the overview (Rule 2) and ask what the user is trying to do.
    - A situation: map it with the situation table (Rule 3), confirm the skill is ready, answer.
    - "How does it work" or "diretor": explain Rule 7.
    - "What is ready": print only the Status column grouped by department, from the file read in step 1.
    - "How do I turn off the automatic triage", "what is a change": explain Rule 5 and Rule 6.
3. **Answer** with the command line, one sentence of why, what it will produce, and the next step.
4. **Offer to run it.** Do not run it without a yes when it changes files.

## Rules

### What forja is
1. Forja is a plugin of skills that behave like departments of a company, coordinated by the `diretor`. Each department can be called directly (`/forja:<skill>`) or summoned by the director. A second kind, tools, are used while building and are never summoned as departments. Two agents support them: the `mentor` (Opus; hard decisions and consolidating reports) and the `explorador` (Haiku; read-only repository mapping). The Portuguese reading versions of every skill are in `pt-br/`.

### Overview to show (groups, not a full list)
2. Present the groups with one line each, naming two or three typical commands, and send the user to the registry for the rest:
    - **The change workflow (every new request or change):** `explorar` (think it through), `propor` (fast path: proposal, specs, impact, design, tasks), `especificar` (proposal and delta specs), `impacto` (where it touches, who is affected, which docs), `planejar` (design and tasks), `aplicar` (implement the tasks), `verificar` (check against the specs), `arquivar` (merge specs and docs into the system), `mudanca` (the hub: start `forja/`, list changes, status).
    - **Start an idea:** `interrogar` (sharpen a vague idea), `pesquisar-mercado`, `definir-mvp`, `priorizar`, `estimar`.
    - **Plan and decide:** `decidir`, `virar-issues`, `tdd`.
    - **Design and front end:** `design-ui`, `shadcn`, `react-boas-praticas`, `angular`, `logo`.
    - **Languages and frameworks:** `java-spring`, `node-typescript`, `python-backend`, `go-backend`, `dotnet`, `angular`; standards per language with `regras`.
    - **Data and backend:** `modelar-banco`, `migracoes-banco`, `multi-tenant`, `api-design`, `jobs-filas`, `upload-arquivos`, `integracoes-webhooks`, `auth`, `emails`.
    - **Quality and review:** `revisar`, `verificar`, `diagnosticar`, `corrigir-build`, `auditar-repo`, `desembaracar`, `tdd`, `testes-integracao`, `cobertura-testes`, `testar-webapp`, `performance`, `testes-carga`.
    - **Security and compliance:** `seguranca`, `lgpd`, `trilha-auditoria`, `documentos-legais`, `segredos-config`, `git-seguro`.
    - **Release and operations:** `lancar`, `github`, `containers-ambientes`, `observabilidade`, `backup-recuperacao`, `incidentes`, `custos-cloud`.
    - **Brazil:** `pagamentos-brasil`, `nota-fiscal`, `whatsapp`, `migracao-dados`.
    - **Process and memory:** `documentar`, `progresso-marcos`, `aprender`, `retrospectiva`, `sessao`, `resolver-feedback-pr`.
    - **Extras:** `video-lancamento`, `engenharia-reversa`, `saas-boilerplate`, `criar-mcp`, `escrever-skill`, `modelos`, `enxuto`, `compacto`.
   Some of these may be `planned`: check the registry before recommending one.
3. Situation to command (check the Status first):

| The user says | Suggest |
| --- | --- |
| "I have a rough idea" | `interrogar`, then `definir-mvp` |
| "Plan a whole system or a big feature" | `/forja:diretor montar <description>` |
| "Check my whole project" | `/forja:diretor revisar` |
| "I do not know which skill" | `/forja:diretor encaminhar <request>` |
| "New feature or change" | `propor` (or `forja <request>` and let the triage choose), then `aplicar`, `verificar`, `arquivar` |
| "I want to think it through first" | `explorar` |
| "Which changes are open, what is the status" | `mudanca` |
| "Apply the plan / finish and update the docs" | `aplicar`, then `arquivar` |
| "Weird bug" | `diagnosticar` |
| "Before commit or PR" | `revisar`; before saying done, `verificar` |
| "Something is slow" | `performance` (heavy load: `testes-carga`) |
| "Going to production" | `lancar` |
| "Hard choice" | `decidir` |
| "Pausing or resuming" | `sessao salvar` / `sessao retomar` |
| "Which model?" | `modelos recomendar <task>` |
| "Too long answers or tokens" | `compacto`, `enxuto` |
| "Make a skill" | `escrever-skill` |
| "Build is broken / does not compile" | `corrigir-build` |
| "Install coding standards / rules for my stack" | `regras instalar` |
| "How covered are we / weak tests" | `cobertura-testes` |
| "Test with a real database / partner fakes" | `testes-integracao` |
| "Is forja set up right?" | `node "${CLAUDE_PLUGIN_ROOT}/scripts/forja-doctor.mjs"` |

4. If the situation matches nothing, say so, and offer `diretor encaminhar` which routes by a table in the registry.

### The change workflow
5. A change is one folder `forja/changes/<name>/` with `proposal.md`, delta specs, `impact.md`, `design.md` and `tasks.md`, written before any code; `forja/specs/` holds the current behavior of the system and only `arquivar` updates it (together with the right parts of `docs/`). Rigor is `leve`, `padrao` or `completo` and decides how many artifacts are written. Planning skills write only inside the change folder and stop; applying needs a new explicit request. If `forja/` does not exist yet, `mudanca iniciar` creates it after the user confirms. The detailed rules are in the skills themselves; do not restate them.

### Automatic triage and settings
6. Without naming any skill, a request inside a project is triaged by the `diretor`, which calls the skills the work needs (also when the user picked the wrong one). Writing `forja ...` at the start of a message always starts it. Settings go in the `env` block of Claude Code's `settings.json`:
    - `FORJA_AUTO=off` (or `prefix`): no triage hint on ordinary messages; only messages starting with `forja` or a `/forja:` command are handled.
    - `FORJA_ROUTER=off`: turns the router hook off completely.
    - `FORJA_GIT_GUARD=on`: turns on `hooks/git-guard.mjs`, which asks for confirmation before risky git commands (off by default; also on with the `strict` profile).
    - `FORJA_HOOK_PROFILE=minimal|standard|strict` (default `standard`): how much the other hooks do. `minimal` keeps only the router, the session-start note and the safety blocks (secrets, destructive commands); `standard` adds config protection, debug-leftover warnings, commit-message checks, the pre-compact snapshot, compact reminders and the stop check; `strict` turns warnings into confirmations, turns on git-guard and the formatter.
    - `FORJA_DISABLED_HOOKS=id,id`: switches single hooks off (`router`, `git-guard`, `bash-guard`, `edit-guard`, `post-edit`, `session-start`, `pre-compact`, `suggest-compact`, `stop-check`); `FORJA_HOOKS=off` switches all off.
    - `FORJA_FORMAT=on` (run the project's formatter after edits), `FORJA_TYPECHECK=on` (tsc after TypeScript edits), `FORJA_COMPACT_AT` / `FORJA_COMPACT_EVERY` (compact reminder thresholds).
   The table of every hook, its event, profile and effect is `hooks/hooks.metadata.json`; the explanation is `docs/hooks.md`. Hooks only add notes, ask, or block secrets; they never rewrite the prompt. Read the hook files if the user asks for exact behavior.
   **Rules and setup.** Coding standards per language are installed with `/forja:regras` (script `scripts/forja-regras.mjs`); `node "${CLAUDE_PLUGIN_ROOT}/scripts/forja-doctor.mjs"` checks the whole setup (Node, git, hook settings, rules for the detected stack, `forja/`, `.gitignore`) and says how to fix each problem.

### The director
7. Explain it in five lines: `/forja:diretor revisar [path]` audits an existing system (each relevant department reports on its own area, the mentor settles conflicts, one consolidated report is saved under `docs/diretor/`); `montar <description>` plans a new system or large feature by phase; `continuar` executes an approved plan one item at a time; `encaminhar <request>` picks the one skill that owns a request; `equipe` shows the roster. It builds a project profile first (asking at most a couple of questions), shows the cost before starting (how many subagents, how many on Opus), changes nothing except `docs/diretor/` in `revisar` and `montar`, and asks for confirmation before touching production, money, legal documents, personal data or deletions. A department that is not built yet is reported as "no owner yet", never simulated. Its details are in `skills/diretor/SKILL.md` and its `references/`.

### Tone and limits
8. Reply in the user's language (Portuguese for this user), keep identifiers and commands as written, and never invent a command. If asked about something forja does not have, say so and point to the nearest skill or to `escrever-skill`.
9. The skills on legal and tax topics (`lgpd`, `documentos-legais`, `nota-fiscal`, `pagamentos-brasil`, `trilha-auditoria`) are engineering guidance, not legal or accounting advice; say so when recommending them. Betha systems and BFC code belong to the separate `betha` plugin.

## Anti-patterns
- Pasting the whole catalogue: the user asked what to do next.
- Answering from memory when the registry may have changed.
- Recommending a planned skill as if it worked.
- Running a skill (and changing files) just because the user asked what it does.
- Explaining forja's internals when the user wanted a command.

## Handoffs
- `mudanca`: structure, status and update of the change workflow. `propor` / `explorar`: entry points for a new change.
- `diretor`: `encaminhar` for single requests, `equipe` for the roster, `montar` and `revisar` for whole systems.
- `modelos`: model questions. `sessao`: pausing and resuming. `escrever-skill`: extending the plugin.
- Every other skill: ajuda only points to them, it does not duplicate their content.

## Sources
- `skills/diretor/references/registry.md` — roles, applicability, models, status and the routing table (read it every time).
- `skills/diretor/SKILL.md` and `skills/diretor/references/contract.md` — director subcommands and the report contract.
- `hooks/hooks.json`, `hooks/hooks.metadata.json` and the header comment of each `hooks/*.mjs` — triage, guards, profiles and switches.
- `docs/catalogo.md`, `docs/hooks.md`, `docs/regras.md`, `docs/guia.md` — the human documentation (Portuguese, with English twins `*.en.md`).
- `docs/AUTHORING.md` — the house standard that every skill follows.
- [Extend Claude with skills (Claude Code docs)](https://code.claude.com/docs/en/skills) — plugin skills are namespaced `/plugin-name:skill-name`.
- [Subagents (Claude Code docs)](https://code.claude.com/docs/en/sub-agents) — agents bundled with a plugin and their model field.
- [Claude Code plugins documentation](https://code.claude.com/docs/en/plugins) — how plugins and their skills are installed and discovered.
