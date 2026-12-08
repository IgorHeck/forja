# Hooks

> [🇧🇷 Português](hooks.md) · 🇺🇸 English · [← README](../README.en.md)

Hooks are commands Claude Code runs by itself on events (session start, before/after a tool, before compaction, on stop). They exist for what **must not depend on the model remembering**: not writing an AWS key into code, not deleting the disk root, not forgetting a `console.log`.

All forja hooks are plain Node (they run on Windows, macOS and Linux without installing anything), read the event JSON from standard input and answer in Claude Code's official format. They **never rewrite** your request or commands: they only add a note, ask for confirmation or deny.

## Profiles

```mermaid
flowchart LR
    M[minimal<br/>essential safety] --> S[standard<br/>default: safety + quality] --> X[strict<br/>warnings become confirmations]
```

| Hook | minimal | standard | strict |
| --- | --- | --- | --- |
| `session-start` | ✔ | ✔ | ✔ |
| `router` | ✔ | ✔ | ✔ |
| `bash-guard` — destructive commands and secret in commit | ✔ | ✔ | ✔ |
| `bash-guard` — debug code and commit message | — | warns | asks |
| `edit-guard` — secrets and `.env` | ✔ | ✔ | ✔ |
| `edit-guard` — lint config, lockfile, specs, rules | — | asks/warns | asks |
| `git-guard` | — | — | ✔ |
| `output-trim` | — | ✔ (lines by spending level) | ✔ |
| `post-edit` — debug code | — | warns | warns |
| `post-edit` — formatter | — | with `FORJA_FORMAT=on` | ✔ |
| `suggest-compact` | — | ✔ | ✔ |
| `pre-compact` | — | ✔ | ✔ |
| `stop-check` | — | message to you | makes Claude clean up (once) |

Choose with `FORJA_HOOK_PROFILE` in the `env` block of `settings.json`. Turn one hook off with `FORJA_DISABLED_HOOKS=<id>,<id>` and all with `FORJA_HOOKS=off`.

## Each hook

### `session-start` — SessionStart (`startup`, `resume`, `clear`, `compact`)
Inside a project, adds a short note (up to ~1000 characters): the **spending level** in force and what it allows (always — this is how the level survives new conversations), active forja changes with progress (`3/7 tarefas`), whether `.forja/sessao.md` exists to resume and, only when missing, the stack's rule sets. On a new conversation (`startup`, `clear`) it deletes the session-only level (`.forja/nivel-sessao`). Silent outside projects.

### `router` (`forja-router.mjs`) — UserPromptSubmit
- Message starting with `forja` → run the `diretor` in triage mode.
- `/forja:<skill>` → "route check": does the skill fit? are others needed?
- Any other request inside a project → auto-triage note (turn off with `FORJA_AUTO=off`).
- Every note carries the spending level. `forja alto: ...`, `forja baixo ...`, "capricha" or "faz no barato" change the level **for that task only**.
- Notes are short (~25 words) because this hook runs on every request.

### `bash-guard` — PreToolUse (Bash, PowerShell)
| Situation | Answer |
| --- | --- |
| `rm -rf /`, `~` or `.`; `Remove-Item -Recurse` on a root | ask |
| `DROP DATABASE/SCHEMA`, `TRUNCATE TABLE`, `DELETE` without `WHERE` | ask |
| `terraform destroy`, `kubectl delete ns`, `docker system prune -a` | ask |
| `curl ... \| sh`, `chmod -R 777`, `mkfs`, `dd of=/dev/...` | ask |
| `npm publish`, `mvn deploy`, `gradle publish`, `twine upload` | ask |
| `git commit` with a private key or AWS/GitHub/Stripe/Anthropic/OpenAI token in the staged diff | **deny** |
| `git commit` with a generic credential, `console.log`/`System.out.println` in the diff, subject outside Conventional Commits | note (standard) · ask (strict) |

### `edit-guard` — PreToolUse (Write, Edit, MultiEdit)
| Situation | Answer |
| --- | --- |
| content with a high-confidence secret | **deny** |
| writing a real `.env` (not `.env.example`) | ask |
| editing an **existing** lint/format/analysis config (ESLint, Prettier, Biome, Checkstyle, PMD, SpotBugs, Ruff, golangci, detekt, PHPStan, `.editorconfig`...) | ask (standard) |
| generic credential, hand-edited lockfile, hand-edited `forja/specs/`, installed forja rule | note (standard) · ask (strict) |

Why protect lint configs? Because the most common way to "make lint pass" is to weaken the rule instead of fixing the code. Creating a new config is free; touching an existing one needs your "yes".

### `git-guard` — PreToolUse (Bash, PowerShell)
Asks before `push --force`, pushing straight to `main`, `reset --hard`, `clean -f`, `checkout .`, `branch -D`, `rebase`, `commit --amend`, `filter-repo`, `stash drop`, `--no-verify`, `reflog expire`. Off by default; turn on with `FORJA_GIT_GUARD=on` or the `strict` profile.

### `output-trim` — PreToolUse (Bash)
Test, build, lint and typecheck commands (`mvn`, `gradle`, `npm test/build/lint`, `ng test/build`, `npx vitest/jest/tsc`, `pytest`, `go test/build/vet`, `dotnet test/build`, `phpunit`...) print thousands of lines, all of which would enter the context. This hook rewrites the command to return only the **last N lines** — where failures and summaries are — keeping the **real exit code** (`set -o pipefail`). N follows the level: `baixo` 40, `medio` 80, `alto` 200 (or `FORJA_TRIM_LINES`). It leaves alone commands that already use `|` or `>`, watch/dev/serve modes and anything that is not a test/build runner. Need the full log? Ask to redirect it to a file and `grep` it, or `FORJA_DISABLED_HOOKS=output-trim`.

### `post-edit` — PostToolUse (Write, Edit, MultiEdit)
- Looks for debug leftovers **in the text just written** (not the whole file): `console.log`, `debugger`, `System.out.println`, `printStackTrace()`, `breakpoint()`, `var_dump`... Ignores tests, `scripts/`, `bin/`, `cli/`.
- `FORJA_FORMAT=on` (or strict): runs the formatter **the project already has configured** (Biome, Prettier, ruff/black, gofmt, google-java-format). Never installs anything.
- `FORJA_TYPECHECK=on`: runs `tsc --noEmit` and shows only the edited file's errors.

### `suggest-compact` — PostToolUse (all tools)
Counts tool calls per session. At the 80th and then every 40 (tune with `FORJA_COMPACT_AT` and `FORJA_COMPACT_EVERY`) it reminds Claude to suggest `/compact` **at the next natural boundary** — never in the middle of debugging. Counters live in `${CLAUDE_PLUGIN_DATA}`.

### `pre-compact` — PreCompact
Before compaction, writes `.forja/compactacao.md` (branch, recent commits, `git status`, active changes) and gives the summarizer the list of what must survive: goal, active change, failed commands with the exact error, decisions, next step.

### `stop-check` — Stop
When Claude finishes a reply, looks at the **added** lines in the diff (`git diff HEAD`) for debug code and secrets. In standard it tells you once per set of findings; in strict it blocks the stop once so Claude cleans up. Honours `stop_hook_active` (never loops).

## Variables

| Variable | Default | Effect |
| --- | --- | --- |
| `FORJA_HOOKS` | `on` | `off` turns all off |
| `FORJA_HOOK_PROFILE` | `standard` | `minimal` · `standard` · `strict` |
| `FORJA_DISABLED_HOOKS` | empty | comma-separated ids |
| `FORJA_ROUTER` | `on` | `off` turns the router off |
| `FORJA_AUTO` | `on` | `off`/`prefix`: only the `forja` prefix and `/forja:` |
| `FORJA_GIT_GUARD` | `off` | `on` turns it on in any profile; `off` keeps it off even in strict |
| `FORJA_FORMAT` | `off` | `on` turns the formatter on; `off` keeps it off even in strict |
| `FORJA_TYPECHECK` | `off` | `on` runs `tsc` on TypeScript edits |
| `FORJA_COMPACT_AT` | `80` | first compact reminder |
| `FORJA_COMPACT_EVERY` | `40` | interval of later reminders |
| `FORJA_NIVEL` | — | the user's default spending level (`baixo`, `medio`, `alto`); project, personal and session win ([custos.en.md](custos.en.md)) |
| `FORJA_TRIM_LINES` | by level | forces the number of lines `output-trim` keeps |

## How the files are organised

```text
hooks/
  hooks.json             what Claude Code loads (events → commands)
  hooks.metadata.json    id, event, profile and effect of each hook (the validator checks it against hooks.json)
  lib/runtime.mjs        event reading, profiles, per-id switches, answers
  *.mjs                  one file per hook
scripts/lib/patterns.mjs secret, debug, protected-config and Conventional Commits patterns
scripts/lib/stack.mjs    stack detection (also used by the scripts)
```

## Writing a new hook

1. Create `hooks/<id>.mjs` using `hooks/lib/runtime.mjs`: `if (!hookEnabled("<id>", "<profile>")) quit();`, `const input = await readInput();` and answer with `decide()`, `addContext()`, `tellUser()` or `emit()`.
2. Wire it in `hooks/hooks.json` with `node "${CLAUDE_PLUGIN_ROOT}/hooks/<id>.mjs"` and a `timeout`.
3. Register it in `hooks/hooks.metadata.json` (id, script, event, profile, effect, description).
4. Write tests in `tests/hooks.test.mjs` with `runHook()`.
5. `npm run validate && npm test`.
6. Document it here, in `hooks.md` and in the [catalog](catalogo.en.md).

Golden rules: exit fast when there is nothing to say (empty output), never echo the input JSON, prefer `ask` to `deny` when the user may have a good reason, and use the patterns in `scripts/lib/patterns.mjs` instead of new regexes.
