# Session hygiene — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [Manage sessions (Claude Code docs)](https://code.claude.com/docs/en/sessions) — `--continue`, `--resume`, `/resume`, `/rename`, `/clear`, `/compact [instructions]`, `/context`, `--fork-session`.
- [Run parallel sessions with worktrees (Claude Code docs)](https://code.claude.com/docs/en/worktrees) — `--worktree`, location and branch naming, cleanup prompt, `.worktreeinclude`.
- [save-session and resume-session commands (affaan-m/ECC, MIT)](https://github.com/affaan-m/ECC) — the idea of recording what worked with evidence, what failed and why, untried ideas, file states, and verifying before resuming; and the strategic-compact skill (compact at task boundaries, not arbitrarily).
- [handoff skill (mattpocock/skills, MIT)](https://github.com/mattpocock/skills/tree/main/skills/productivity/handoff) — do not duplicate other artifacts, reference them; redact sensitive data; suggested skills section.
- [using-git-worktrees (obra/superpowers, MIT)](https://github.com/obra/superpowers/tree/main/skills/using-git-worktrees) — detect existing isolation first, ignore the worktree folder, set up the project per worktree.
