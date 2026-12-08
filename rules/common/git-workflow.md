# Git workflow (all languages)

Forja rule, always loaded. Skills: `git-seguro`, `github`, `resolver-feedback-pr`. Hooks: `git-guard`, `bash-guard`.

## Commits
- Conventional Commits: `<type>(<scope>): <description>` — types `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`; `!` or a `BREAKING CHANGE:` footer for breaking changes. Subject ≤ 72 characters, imperative, no trailing period. Body explains why. Follow the project's language for the description if it already has a convention.
- One logical change per commit; tests and the code they prove go together.
- Stage by file or hunk after reading `git status`; never `git add -A` blindly (it picks up `.env`, dumps, build output).
- Never commit with `--no-verify`, never commit secrets, never commit generated artefacts the repo ignores.

## Branches and PRs
- Work on a branch, never directly on `main`/`master`: `feat/<short-name>`, `fix/<short-name>`, or `mudanca/<name>` for a forja change.
- Keep PRs small (≈ 400 changed lines or less); separate refactors from behaviour changes.
- PR description: what and why, how it was tested (commands and results), risks, rollback, link to the issue or `forja/changes/<name>/`.
- Before asking for review: CI green, branch up to date with the target, conflicts resolved, self-review of the full diff done.

## Dangerous operations (always show the command and get a yes first)
- `push --force` (prefer `--force-with-lease`, and never to shared branches), `reset --hard`, `clean -f`, `branch -D`, `rebase` or `commit --amend` of pushed commits, `filter-repo`, `stash drop/clear`.
- Pushing straight to the main branch.
- Recovery first: `git reflog` finds "lost" commits.
