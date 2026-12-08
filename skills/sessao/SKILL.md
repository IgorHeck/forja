---
name: sessao
description: "Session hygiene for long work with Claude Code: save a handoff note when pausing, resume cleanly in a new session, decide when to /compact, /clear or start fresh, name and resume sessions (--continue, --resume, /rename), keep durable state in docs/progresso.md, and isolate parallel work in git worktrees. Writes .forja/sessao.md with what was done, what failed, decisions with reasons, files touched, exact commands to reproduce state and the next step, with secrets redacted. Argument: [salvar|retomar] (save is the default). Triggers: \"salvar a sessão\", \"retomar de onde parei\", \"vou parar por hoje\", \"handoff\", \"quando usar /compact\", \"contexto cheio\", \"save session\", \"resume session\", \"continue tomorrow\". Not for: milestone tracking (progresso-marcos), recording a solved bug (aprender)."
license: MIT
metadata:
  role: tool
  department: processo
  argument-hint: "[salvar|retomar]"
  forja-version: "0.2.0"
---

# Session hygiene

A chat is not a memory. This tool moves what matters out of the conversation into small files, so a fresh session (or another person) continues without re-explaining, and keeps the context window clean while working.

## When to use
- Stopping for the day, switching machines, or handing work to someone else: save.
- Starting a session on work that already began: resume.
- The conversation is long, answers are getting vague or slow, or one task ended and another starts: decide between `/compact`, `/clear` and a handoff.
- Running two lines of work in parallel: worktrees.

**Not for:** the project's milestone and status file (`progresso-marcos`), a write-up of a solved problem for future searches (`aprender`), a team retrospective (`retrospectiva`).

## Core principles
1. **Two layers of memory.** Durable project state (milestones, decisions, next actions) lives in `docs/progresso.md`; the volatile "where I was in this session" lives in `.forja/sessao.md`. Do not mix them.
2. **Write what the files cannot say.** Do not copy specs, plans, issues, ADRs, commits or diffs into the note; link them by path or URL.
3. **Failures are the valuable part.** What did not work and why prevents the next session from repeating it.
4. **Evidence or it is not "done".** A thing is listed as working only with proof (test, command output, URL).
5. **Redact.** A session note can leak; never include secrets, tokens or personal data.
6. **Compact at boundaries, not in the middle of a thought.**

## Workflow

### Save (`salvar`, default)
1. **Gather facts** from `git status`, `git diff --stat`, `git log --oneline -n 10`, the last test or build result and the conversation. Result: no claim without a source.
2. **Check the durable file.** If `docs/progresso.md` exists, update its `Now`, next actions and decisions first (see `progresso-marcos`); the session note then only adds what is session-specific. Result: no duplicated status.
3. **Write `.forja/sessao.md`** with the template in Rule 4. Result: the file exists and is under about 100 lines.
4. **Redact and show.** Scan for secrets (Rule 7), print the file to the user and ask whether anything is wrong or missing. Result: the user confirmed.
5. **Offer the next move:** `/rename` the session, then close; or `/clear` and start the next task with the note.

### Resume (`retomar`)
1. **Read** `docs/progresso.md` and `.forja/sessao.md` fully. If neither exists, say so and stop; do not reconstruct from memory.
2. **Verify the state** against the note: `git status`, current branch, last commit, run the listed reproduce command. Result: a one-line diff between what the note says and what is true.
3. **Say back** in four lines: goal, state, the first next action, anything that changed since the note was written. Wait for the user's go before editing.
4. **Continue** from the first next action; skip approaches listed under "Did not work" unless there is a new reason.

### Context decisions
Use Rule 10 to choose among `/compact`, `/clear`, `--continue` and a fresh session.

## Rules

### The note
1. Location: `.forja/sessao.md` in the repository root (create `.forja/` if needed). Keep one current file; older ones go to `.forja/arquivo/AAAA-MM-DD.md` or are deleted.
2. Add `.forja/` to `.gitignore` unless the user wants the note shared; the note holds work in progress and opinions.
3. For a handoff to another person or agent, name the file for the audience in the first line ("For: next Claude session / Maria").
4. Template (omit nothing; write "none" when empty):

```markdown
# Session note — AAAA-MM-DD HH:MM
Project: <name> | Branch: <branch> | Last commit: <short sha>
Goal of this stretch: <one sentence>

## Done (with evidence)
- <what> — proof: <test/command/URL>

## Did not work (and why)
- <approach> — failed because: <exact error or reason>

## Decisions (with the why)
- <decision> — because <reason>; alternative rejected: <x>

## Open / not tried yet
- <idea or question>

## Files touched
| File | State | Note |
| --- | --- | --- |
| path | done / in progress / broken | ... |

## Reproduce the state
<exact commands: install, env needed (names only, never values), migrate, start, the failing test>

## Next action (first thing to do)
1. <verb-first, concrete, with path>

## Suggested skills for the next session
- <forja skills to call first>
```

5. Reference artifacts, do not copy them: "plan: `specs/x/plano.md`", "issue: #123". The note is what the artifacts do not contain.
6. Decisions always carry the reason. A decision without a why gets re-litigated.
7. Redact before saving: API keys, tokens, passwords, connection strings, cookies, patient or customer names, CPF, e-mails. Write the variable name, never the value. Scan with `grep -nEi "(key|token|secret|senha|password|cpf|bearer)"` on the note and fix hits.
8. Never put the note in a place that is published (a public docs folder, a package).

### Context management (Claude Code)
9. `/context` shows what fills the window; `/compact [instructions]` replaces the history with a summary and can be told what to keep ("keep the failing test and the schema decisions"); `/clear` starts empty and keeps the previous session retrievable with `/resume`. `CLAUDE.md` and project rules are reloaded, so rules belong there, not in the chat.
10. Choose:
    - Same task, long conversation, still coherent: `/compact` with focus instructions, at a boundary (after exploration and before implementation, after a milestone passes its checks, before switching sub-problem).
    - New unrelated task: `/clear`, after saving a note if the old work is unfinished.
    - Context polluted by failed attempts or answers drifting: save, then `/clear` and resume from the note; a compacted summary can carry the confusion with it.
    - A next-day continuation: `claude --continue` (latest session in this directory) or `claude --resume <name>`; use a note anyway when the new session should not inherit the old transcript.
11. Do not compact in the middle of a multi-step operation (a migration, a refactor with a half-applied rename). Finish or checkpoint it first.
12. Name sessions when you will return: `claude -n <name>` at start or `/rename <name>`; resume with `claude --resume <name>` or `/resume <name>`. An unnamed session can only be found by its generated title or the picker.
13. Run heavy reading in a subagent (the `explorador`), so only the findings enter the main context.
14. Optional automation: hooks can remind you to compact at a context threshold; this is a setting the user installs, not something this tool changes silently.

### Parallel work
15. For two independent tasks at once, use a worktree per task: `claude --worktree <name>` creates `.claude/worktrees/<name>/` on a branch `worktree-<name>`; add `.claude/worktrees/` to `.gitignore`. Each worktree is a fresh checkout: install dependencies there and list needed untracked files (like `.env`) in a `.worktreeinclude` file.
16. Before leaving a worktree session, commit or copy out what you need. Exiting and choosing removal deletes the worktree directory and its branch with the work in them; show the user what would be lost and get confirmation first.
17. Never run two sessions on the same working directory editing the same files; resume the same session in two terminals only with `--fork-session`.
18. Each worktree needs its own session note; name it by the branch.

## Anti-patterns
- Saving a transcript summary: it repeats the chat and omits the failures.
- A note that says "fixed the bug" with no proof or commit.
- Keeping status in `.forja/sessao.md` instead of `docs/progresso.md`.
- Pasting `.env` contents "so the next session can run it".
- Auto-compacting mid-refactor and losing the list of files still to rename.
- Resuming by trusting the note without checking `git status`.

## Handoffs
- `progresso-marcos`: durable milestones, blockers and decisions; update it at every save.
- `aprender`: when the session solved something worth searching later.
- `git-seguro`: commits and pushes before leaving.
- `aplicar`, `verificar`: the next action is usually the next plan item, checked before ticking.
- `documentar`: when the note's decisions deserve an ADR.
- Hooks: `session-start` reminds the next session that `.forja/sessao.md` exists (and lists active changes); `pre-compact` writes `.forja/compactacao.md` with branch, commits, changed files and active changes before every compaction, and tells the summarizer what to keep. Both are in `hooks/` and can be switched off (`FORJA_DISABLED_HOOKS`).

## Sources
- [Manage sessions (Claude Code docs)](https://code.claude.com/docs/en/sessions) — `--continue`, `--resume`, `/resume`, `/rename`, `/clear`, `/compact [instructions]`, `/context`, `--fork-session`.
- [Run parallel sessions with worktrees (Claude Code docs)](https://code.claude.com/docs/en/worktrees) — `--worktree`, location and branch naming, cleanup prompt, `.worktreeinclude`.
- [save-session and resume-session commands (affaan-m/ECC, MIT)](https://github.com/affaan-m/ECC) — the idea of recording what worked with evidence, what failed and why, untried ideas, file states, and verifying before resuming; and the strategic-compact skill (compact at task boundaries, not arbitrarily).
- [handoff skill (mattpocock/skills, MIT)](https://github.com/mattpocock/skills/tree/main/skills/productivity/handoff) — do not duplicate other artifacts, reference them; redact sensitive data; suggested skills section.
- [using-git-worktrees (obra/superpowers, MIT)](https://github.com/obra/superpowers/tree/main/skills/using-git-worktrees) — detect existing isolation first, ignore the worktree folder, set up the project per worktree.
