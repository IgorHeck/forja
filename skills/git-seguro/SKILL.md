---
name: git-seguro
description: "Safe git: never force-push, reset --hard, clean -f, delete branches, rewrite history or rm -rf without showing the exact command and getting explicit confirmation, even when the hook is off. The plugin ships an optional PreToolUse hook (off by default) that asks for confirmation on those commands. Also the everyday flow: branches, worktrees, Conventional Commits, finishing a branch with three choices, recovery with reflog. The argument is ligar or desligar to install or remove the hook. Triggers: git-seguro, git seguro, ligar guarda do git, proteger git, force push, reset hard, apagar branch, reescrever histórico, recuperar commit, mensagem de commit, git worktree, git guardrails, safe git, undo commit. Not for: CI workflows, PRs and issues (github), deploy (lancar)."
license: MIT
metadata:
  role: tool
  department: processo
  argument-hint: "[ligar|desligar]"
  forja-version: "0.2.0"
---

# Safe Git

Rules and an optional hook that make destructive git commands hard to run by accident. The outcome: no commit, branch or change in the working tree is lost without the user having read the exact command and said yes.

## When to use
- Any task where Claude runs git: committing, branching, merging, rebasing, pushing, cleaning up.
- The user says "turn on the git guard" or "block force push" (argument `ligar`; `desligar` removes it).
- Something was lost or overwritten and must be recovered (use the recovery section).
- Finishing a branch: deciding between merge, PR or keep.

**Not for:** GitHub CI, issues, PRs, labels and rulesets (`github`); production deploys (`lancar`); untangling a messy repo (`desembaracar`, which uses these rules).

## Core principles
1. Anything that discards uncommitted work or rewrites or deletes history needs the exact command shown and an explicit yes first, with or without the hook.
2. Work is safe only once committed: commit early on a branch, so a mistake costs one increment.
3. Published history belongs to everyone; local history is yours until pushed.
4. Prefer the reversible variant of every command.
5. The hook is a seat belt, not permission: the rules apply even where it is not installed.

## Workflow
1. **Inspect first.** Before any non-trivial git action run `git status`, `git branch --show-current`, `git log --oneline -5` and, before pushing, `git diff origin/<branch>...HEAD --stat`. State the branch and the state in one line.
2. **Branch.** Work on a short-lived branch named `type/short-description` (`feat/agenda-recorrente`, `fix/login-timeout`). Never commit straight to `main` unless the project does.
3. **Commit.** Small commits, one logical change each, in Conventional Commits form; stage by file or hunk (`git add <file>`, `git add -p`), never `git add -A` without reading `git status`.
4. **Before a risky step** (rebase, large reset, mass delete) create a save point: `git branch backup/<name>` or a tag. Cheap and removable later.
5. **Destructive request.** Show the exact command, say what it will destroy (which commits or files, how many), name the safer alternative, then wait for a yes. Never batch several destructive commands under one confirmation.
6. **Finish the branch.** Run `verificar`; with a green result offer exactly three choices: merge locally into the base branch, push and open a PR, or keep the branch as it is. Confirm the base branch before merging. Delete a branch only after the user asks and only if it is merged.
7. **`ligar`.** The hook already ships with the plugin (`hooks/git-guard.mjs`, off by default). Ask the scope (all projects, this project committed, this project only the user), show the change, then set `"env": { "FORJA_GIT_GUARD": "on" }` in the matching settings file without overwriting other keys, and run the test commands from `references/hook.md`, showing the output. **`desligar`:** remove that key; show the change first.

## Rules

### Always ask first (exact command shown, explicit yes)
1. `git push --force`, `-f`, `+ref`, `--delete` and any push that deletes a remote branch or tag.
2. `git reset --hard`, `git clean -f/-fd/-fx`, `git checkout .`, `git restore .`, `git checkout -- <path>` on files with uncommitted edits.
3. `git branch -d/-D`, `git tag -d`, `git stash drop/clear`, `git worktree remove --force`.
4. History rewrite: `git rebase` (also `-i`), `git commit --amend`, `git filter-branch`, `git filter-repo`, `git reflog expire`, `git gc --prune`.
5. `rm -rf`, `Remove-Item -Recurse -Force`, and any `--no-verify` that skips hooks.
6. Any push to the default branch, any merge into it, any release tag.

### Pushing and rewriting
7. If a forced update is truly needed (after rebasing your own unshared branch), use `git push --force-with-lease`, preferably the explicit form `--force-with-lease=<branch>:<expected-sha>`, because a background `git fetch` weakens the bare form. Never `--force` on a branch others use, and never on `main`/`master`.
8. Do not rebase or amend commits that were already pushed to a shared branch. Rewriting your private branch before a PR is fine once confirmed.
9. Prefer `git revert <sha>` over `reset` for undoing published commits, and `git restore --staged <file>` to unstage.
10. Prefer `git stash push -m "<why>"` over `reset --hard` when you only want a clean tree, and `git clean -n` (dry run) before any `git clean -f`.

### Commits
11. Use Conventional Commits: `<type>[(scope)][!]: <description>`; `feat` is a minor bump, `fix` a patch; breaking changes use `!` or a `BREAKING CHANGE:` footer. Other types in common use: `docs`, `refactor`, `test`, `chore`, `perf`, `ci`.
12. Subject in the imperative, about 50-72 characters, no trailing period; body explains why, not what; reference the issue.
13. One logical change per commit; refactoring and behaviour change are separate commits. Tests and the code they cover go together.
14. Never commit `.env`, keys, tokens, dumps with personal or patient data, or build output; check `git status` and `git diff --cached` first. If a secret was committed, it must be revoked: rewriting history does not undo the leak.
15. Append the attribution lines the session or project requires; never invent authorship.

### Worktrees
16. For parallel work use `git worktree add -b <branch> ../<dir>`; one branch per worktree. Remove with `git worktree remove ../<dir>` (without `--force`) when done, after checking `git status` there.
17. Verify that a worktree directory is ignored or outside the repo before creating it inside the project.

### Recovery
18. Local mistakes are usually recoverable: `git reflog` lists where `HEAD` was; `git branch recovered <sha>` saves a lost commit; `git reset --hard <sha>` moves back (ask first). Reflog entries expire (defaults: 90 days for reachable, 30 days for unreachable) and are local only, so act quickly and never run `reflog expire` or `gc --prune`.
19. Uncommitted deleted work is generally not recoverable by git; say so before running anything that discards it.
20. After a bad force-push, stop pushing, find the previous remote value (collaborators' clones, the hosting UI, `git reflog` on whoever pushed) and restore it with a confirmed push.

## Anti-patterns
- `git add -A && git commit -m "wip"` on `main`.
- `--force` "because the push was rejected"; fetch and integrate instead.
- `git reset --hard` to "clean up" with uncommitted work present.
- Deleting a branch to tidy the list before checking it is merged.
- Mega-commits mixing a refactor, a feature and formatting.
- Treating the hook as the only protection and running destructive commands through other shells.

## Handoffs
- To `github`: PRs, issues, rulesets, protected branches, CI.
- To `verificar`: before every merge or push.
- To `desembaracar`: branch and tag baselines for the refactor.
- To `lancar`: tags and releases that go to production.
- From `aplicar`, `tdd`: commit cadence after each green step.
- Hooks: `git-guard` (risky history commands, off by default, on with `FORJA_GIT_GUARD=on` or the `strict` profile) and `bash-guard` (always on: destructive shell commands ask; `git commit` with a secret in the staged diff is blocked; debug leftovers and non-Conventional subjects are flagged). Rule set `common/git-workflow.md` (skill `regras`).

## Sources
- [Git: git-push](https://git-scm.com/docs/git-push) — `--force` vs `--force-with-lease`, explicit expect form, background fetch caveat, `--force-if-includes`.
- [Git: git-reflog](https://git-scm.com/docs/git-reflog) — recovery after reset or rebase; expiry defaults 90 and 30 days; reflogs are local.
- [Claude Code hooks reference](https://code.claude.com/docs/en/hooks) — PreToolUse input (`tool_input.command`), `permissionDecision` output, settings locations, Windows shell behaviour. Open question: `ask` was checked only against the documented format.
- [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/) — message structure, `feat`/`fix`, `!` and `BREAKING CHANGE`.
- [mattpocock/skills: git-guardrails-claude-code](https://github.com/mattpocock/skills) (MIT; local clone) — hook idea and blocked-command list; rewritten as the Node script `hooks/git-guard.mjs`.
- [ECC: safety-guard](https://github.com/affaan-m/ECC) (MIT; local clone) — careful-mode watched patterns; advisory vs enforced distinction.
- [addyosmani/agent-skills: git-workflow-and-versioning](https://github.com/addyosmani/agent-skills) (MIT; local clone) — save points, atomic commits, worktrees.
- [Superpowers: finishing-a-development-branch](https://github.com/obra/superpowers) (MIT; local clone) — three-option finish and confirm-base-branch.
