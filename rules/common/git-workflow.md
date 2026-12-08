# Git workflow (all languages)

Always loaded. Skills: `git-seguro`, `github`. Hooks: `git-guard`, `bash-guard`.

- Conventional Commits: `type(scope): description` (`feat`, `fix`, `docs`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`; `!` for breaking), subject ≤ 72 chars, no trailing period, body says why.
- One logical change per commit, tests with the code; stage by file after reading `git status`; never commit secrets, generated files or with `--no-verify`.
- Work on a branch (`feat/…`, `fix/…`, `mudanca/<name>`); small PRs (≈ 400 lines) with what, why, how tested, risks; CI green before review.
- Show the exact command and get a yes before `push --force` (prefer `--force-with-lease`), pushing to main, `reset --hard`, `clean -f`, `branch -D`, rewriting pushed history, `stash drop`. `git reflog` recovers lost commits.
