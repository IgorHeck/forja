# git-seguro hook: the plugin's git-guard

Read when the user asks to turn the guard on (`ligar`) or off (`desligar`), change the watched list, or test it.

The hook ships with the plugin: `hooks/hooks.json` registers a `PreToolUse` hook on the `Bash` tool that runs `hooks/git-guard.mjs` (Node; no bash or jq needed, so it works on Windows). **It is off by default**: the script exits at once unless the environment variable `FORJA_GIT_GUARD` is `on`. When on, it never blocks outright: it answers `ask`, so Claude Code shows the permission prompt with the reason and the user decides.

## Turn on / off

Show the change, then merge this into the chosen settings file without overwriting other keys. `ligar` sets the value to `on`; `desligar` removes the key (or sets `off`).

```json
{
  "env": { "FORJA_GIT_GUARD": "on" }
}
```

Scopes: `~/.claude/settings.json` (all projects), `.claude/settings.json` (this project, committed), `.claude/settings.local.json` (this project, only the user). Restart the session after changing.

## What it asks about

Force push (`--force`, `--force-with-lease`, `-f`), deleting a remote branch, pushing straight to `main`/`master`, `reset --hard`, `clean -f`, `checkout .`, `restore .`, `branch -D`, `rebase`, `commit --amend`, `filter-branch`/`filter-repo`, `stash drop/clear`, `--no-verify`, `reflog expire`, `gc --prune=now`. Commands joined with `&&`, `||`, `;` or pipes are checked part by part. The list is in `hooks/git-guard.mjs`; edit the `rules` array to change it.

## Test (show the output to the user)

```bash
printf '{"tool_name":"Bash","tool_input":{"command":"git push --force origin main"}}' | FORJA_GIT_GUARD=on node hooks/git-guard.mjs   # prints an "ask" decision
printf '{"tool_name":"Bash","tool_input":{"command":"git status"}}' | FORJA_GIT_GUARD=on node hooks/git-guard.mjs                    # prints nothing, exit 0
printf '{"tool_name":"Bash","tool_input":{"command":"git push -f"}}' | node hooks/git-guard.mjs                                       # off: prints nothing
```

## Limits

- It only sees commands run through the Bash tool; other shells, IDE buttons and scripts are not covered.
- A hook that fails does not block by default. Treat it as a seat belt: the rules in SKILL.md apply even with the hook off.
- Open question: the exact `permissionDecision: "ask"` behaviour in every client (terminal, desktop app) was checked only with the documented output format; if a client ignores it, use a project hook that exits with code 2 to block instead.
- Windows: hook commands run through Git Bash when it is installed, otherwise PowerShell; `node` must be on the PATH.
