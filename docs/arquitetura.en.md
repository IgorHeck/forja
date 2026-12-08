# forja architecture

> [🇧🇷 Português](arquitetura.md) · 🇺🇸 English · [← README](../README.en.md)

How forja's pieces connect, why each exists and where each responsibility lives. For the full component list, see the [catalog](catalogo.en.md).

## 1. The five pieces

| Piece | Where | Loaded by | For | Context cost |
| --- | --- | --- | --- | --- |
| **Skills** | `skills/<name>/SKILL.md` (+ `references/`) | Claude, when the description matches the request or when called (`/forja:<name>`) | *how* to do a kind of work | only the description is always visible; the body loads on demand |
| **Rules** | `rules/<set>/*.md` → installed into `.claude/rules/forja/` | Claude Code, automatically | *which standard* to follow | `common/` always; languages only for files matching `paths:` |
| **Agents** | `agents/<name>.md` | Claude, when delegating (Agent tool) | focused work in a separate context | zero in the main conversation; only the report comes back |
| **Hooks** | `hooks/*.mjs` + `hooks/hooks.json` | Claude Code, on events | guard and inform without relying on memory | only when they have something to say |
| **Scripts** | `scripts/*.mjs` | hooks, skills and you | deterministic parts | zero (they run outside the model) |

Why split it this way? Each kind of knowledge has a right moment: a style standard must be present *while* writing (rule); a long procedure only when needed (skill); an independent review is better without the whole conversation in the way (agent); a secret check cannot depend on the model remembering (hook); and running `mvnw test` must give the same result every time (script).

## 1.1 Cost as a principle

Every piece is designed to spend little: short descriptions (rare skills do not even enter the context), lean bodies with details in `references/`, language rules only for their file type, hooks and scripts outside the model and a per-project **spending level** (`baixo`, `medio`, `alto`) that caps how many agents run and on which model. Details in [custos.en.md](custos.en.md).

## 2. Overview

```mermaid
flowchart TB
    subgraph User project
        CFG[forja/config.yaml]
        CH[forja/changes/*]
        SP[forja/specs/*]
        RL[.claude/rules/forja/*]
        ST[.forja/ notes and snapshots]
    end
    subgraph forja plugin
        direction TB
        HK[hooks/] --> LIB[scripts/lib<br/>patterns · stack · changes]
        SCR[scripts/<br/>forja-check · forja-regras · forja-status · forja-doctor] --> LIB
        SK[skills/] --> SCR
        SK --> AG[agents/]
        RS[rules/] -->|forja-regras.mjs| RL
        SCH[schemas/] --> VAL[scripts/ci/validate.mjs]
    end
    HK -->|session-start reads| CH
    HK -->|pre-compact writes| ST
    SK -->|propor/aplicar/arquivar| CH
    SK -->|arquivar| SP
    SK -->|mudanca iniciar| CFG
```

`scripts/lib/` is the meeting point: hooks and scripts use **the same** stack, secret and debug-leftover detectors. So `bash-guard` (on commit), `edit-guard` (on edit), `stop-check` (on stop) and `forja-check` (on verify) never disagree about what a secret is.

## 3. A request from start to finish

```mermaid
sequenceDiagram
    autonumber
    participant U as User
    participant RT as forja-router hook
    participant D as diretor
    participant SK as skills
    participant AG as agents
    participant HK as tool hooks
    participant SC as forja-check
    U->>RT: "forja reschedule appointment"
    RT-->>D: note: run the triage
    D->>U: triage line (type, rigor, skills)
    D->>SK: propor → especificar → impacto → planejar
    SK->>AG: departments in plan mode (parallel)
    AG-->>SK: impact notes
    SK->>U: plan ready — approve?
    U->>SK: apply
    SK->>HK: Edit/Write/Bash
    HK-->>SK: block secret / warn debug
    SK->>AG: per-stack reviewers (parallel)
    AG-->>SK: findings with file:line
    SK->>SC: verificar
    SC-->>SK: PASSOU/FALHOU report per phase
    SK->>U: done + next step (arquivar)
```

## 4. Session lifecycle (hooks)

```mermaid
flowchart LR
    SS[SessionStart<br/>session-start] --> UP[UserPromptSubmit<br/>forja-router]
    UP --> PRE[PreToolUse<br/>bash-guard · git-guard · edit-guard]
    PRE --> TOOL((tool runs))
    TOOL --> POST[PostToolUse<br/>post-edit · suggest-compact]
    POST --> UP
    POST --> STOP[Stop<br/>stop-check]
    UP -. context full .-> PC[PreCompact<br/>pre-compact]
    PC --> SS
```

| Event | Hook | Can block? | Typical output |
| --- | --- | --- | --- |
| SessionStart | `session-start` | no | note with the spending level, active changes, saved session note and missing rules |
| UserPromptSubmit | `forja-router` | no (note only) | "run the diretor in triage mode" |
| PreToolUse (Bash) | `git-guard`, `bash-guard` | yes (`deny`/`ask`) | asks before `rm -rf /`, denies a commit with a secret |
| PreToolUse (Edit/Write) | `edit-guard` | yes | denies a secret in content, asks before touching `.eslintrc` |
| PreToolUse (Bash) | `output-trim` | no (rewrites) | tests and builds return only the last N lines, with the real exit code |
| PostToolUse (Edit/Write) | `post-edit` | no | flags `console.log`; formats when `FORJA_FORMAT=on` |
| PostToolUse (all) | `suggest-compact` | no | reminds to compact at the next boundary |
| PreCompact | `pre-compact` | no (could, does not) | writes `.forja/compactacao.md` and instructs the summary |
| Stop | `stop-check` | in `strict`, once | message to the user about debug/secrets in the diff |

## 5. Layered rules

```mermaid
flowchart TB
    C[common/<br/>always loaded<br/>style · testing · security · git · review · workflow · performance]
    C --> TS[typescript/<br/>*.ts *.js]
    C --> JV[java/<br/>*.java pom.xml]
    C --> PY[python/] & GO[golang/] & CS[csharp/] & PHP[php/] & SQL[sql/] & WEB[web/]
    TS --> NG[angular/<br/>*.component.ts ...]
    TS --> RE[react/<br/>*.tsx *.jsx]
    TS --> VU[vue/<br/>*.vue]
    JV --> KT[kotlin/<br/>*.kt]
```

Specific beats general: a `golang/` rule may contradict `common/` (for example pointer receivers instead of immutability), and a project rule in `.claude/rules/projeto/` beats forja's. Details in [regras.en.md](regras.en.md).

## 6. Departments, tools and the director

- **Departments** implement the contract in `skills/diretor/references/contract.md`: `build`, `review` and `plan` modes with fixed report formats the director can merge. Examples: `modelar-banco`, `seguranca`, `java-spring`, `testes-integracao`.
- **Tools** are used during the work and never summoned as departments: `verificar`, `revisar`, `regras`, `corrigir-build`, `sessao`...
- The **registry** (`skills/diretor/references/registry.md`) is the source of truth: when each department applies, which model it uses, the agents table, stack routing and request routing. The validator ensures every skill is in the registry and in the catalog.

## 7. Repository layout

```text
.claude-plugin/        plugin.json and marketplace.json
skills/<name>/         SKILL.md (English, loaded) + references/
pt-br/                 Portuguese reading copies of skills; pt-br/regras/ for rules
agents/                26 agents (front matter: model, effort, maxTurns, tools)
rules/<set>/           13 rule sets (paths: front matter on languages)
hooks/                 hooks.json, hooks.metadata.json, *.mjs (10 hooks), lib/runtime.mjs
templates/agents/      Explore.md (optional Haiku Explore)
scripts/               forja-check, forja-regras, forja-nivel, forja-custo, forja-status, forja-doctor
scripts/lib/           frontmatter, schema, patterns, stack, changes, nivel (shared)
scripts/ci/validate.mjs  repository validator
schemas/               JSON Schemas (skill, agent, rule, hooks, config, rules manifest)
tests/                 node:test for hooks, scripts and libraries
docs/                  this documentation (pt + en)
.github/workflows/     CI (validate + test on Linux and Windows)
```

## 8. Design decisions

| Decision | Reason | Rejected alternative |
| --- | --- | --- |
| Skills, rules and agents in English; Portuguese reading copies beside them | the model follows English instructions with less ambiguity and the text is shorter; humans read Portuguese | everything in Portuguese (more tokens, mixed technical terms) |
| Rules installed by a script with a hash manifest | plugins cannot ship rules; hashes preserve the user's edits | manual copy instructions (go stale and overwrite edits) |
| Hooks in plain Node, no dependencies | run on Windows, macOS and Linux without `npm install` | shell scripts (break on Windows), npm packages (installation) |
| Hook profiles + per-id switches | each person picks the friction level | fixed hooks (too noisy or too weak) |
| `hooks.metadata.json` separate from `hooks.json` | Claude Code rejects unknown keys in `hooks.json`; the validator joins both | ids inside `hooks.json` (breaks loading) |
| Shared libraries between hooks and scripts | one notion of "secret" and "stack" | one regex per hook (they drift) |
| Few agents, each with a clear role | easy to choose and to maintain | one agent per framework and variant (confusing catalog) |
| Spending level stored in a file and announced by hooks | survives new conversations without relying on memory | a loose environment variable (forgotten) |
| Rare skills command-only | their description takes no context until called | all visible (~4k more tokens per message) |
