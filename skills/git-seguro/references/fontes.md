# Safe Git — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [Git: git-push](https://git-scm.com/docs/git-push) — `--force` vs `--force-with-lease`, explicit expect form, background fetch caveat, `--force-if-includes`.
- [Git: git-reflog](https://git-scm.com/docs/git-reflog) — recovery after reset or rebase; expiry defaults 90 and 30 days; reflogs are local.
- [Claude Code hooks reference](https://code.claude.com/docs/en/hooks) — PreToolUse input (`tool_input.command`), `permissionDecision` output, settings locations, Windows shell behaviour. Open question: `ask` was checked only against the documented format.
- [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/) — message structure, `feat`/`fix`, `!` and `BREAKING CHANGE`.
- [mattpocock/skills: git-guardrails-claude-code](https://github.com/mattpocock/skills) (MIT; local clone) — hook idea and blocked-command list; rewritten as the Node script `hooks/git-guard.mjs`.
- [ECC: safety-guard](https://github.com/affaan-m/ECC) (MIT; local clone) — careful-mode watched patterns; advisory vs enforced distinction.
- [addyosmani/agent-skills: git-workflow-and-versioning](https://github.com/addyosmani/agent-skills) (MIT; local clone) — save points, atomic commits, worktrees.
- [Superpowers: finishing-a-development-branch](https://github.com/obra/superpowers) (MIT; local clone) — three-option finish and confirm-base-branch.
