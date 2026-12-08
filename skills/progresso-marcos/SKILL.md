---
name: progresso-marcos
description: Tracks milestones and progress across Claude sessions in a single docs/progresso.md (or ROADMAP/STATE) with milestones, phases, status, blockers, next actions and decisions; updates it at the end of every session, measures progress by scope (burn-up or simple % done), detects slippage early and replans. Also reads forja/changes (active and arquivo) as a progress source (tasks done per change, archived changes). Use when starting or resuming work on a multi-session project, closing a session, asking "where are we", or when dates are slipping. Triggers - "onde paramos", "atualizar progresso", "marcos do projeto", "roadmap", "estado do projeto", "retomar sessão", "estamos atrasados?", "burn-up", "milestone tracking", "session handoff", "project status". Not for - retrospectives (retrospectiva), recording technical fixes (aprender), master plans for new products (diretor).
license: MIT
metadata:
  department: processo
  argument-hint: "[review|plan] <project or milestone>"
  forja-version: "0.2.0"
---

# Progresso e marcos

This department keeps the project's memory outside the chat. It guarantees that any new session can read one file and know the milestones, what is done, what is blocked, the next three actions and the decisions already taken, and that slippage is noticed while it is still cheap to fix.

## When to use
- Starting a project with more than one session or more than one milestone.
- Resuming work ("where did we stop?") or ending a session.
- Someone asks about status, percent done, or whether a date is at risk.
- Scope or dates changed and the plan needs to be rebuilt.

**Not for:** the retrospective itself (`retrospectiva`), documenting a bug fix (`aprender`), designing the whole product plan (`diretor`), backlog grooming in an external tracker (keep the tracker as source of truth and link to it).

## Modes
- **build** — creates or updates `docs/progresso.md`, computes progress, flags slippage and proposes a replan
- **review** — audits how an existing project tracks progress and whether its status is trustworthy; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of delivery tracking for a new project; output follows the Department Plan in the same contract

## Core principles
1. **One file, read first, written last.** Every session starts by reading it and ends by updating it; the chat is not a memory.
2. **Progress is measured in finished scope, not time spent.** "80% of the time elapsed" is not "80% done".
3. **Status is evidence-backed.** Done means merged and verified, with a link; "almost done" is not a status.
4. **Small and current beats big and stale.** Under ~150 lines; history moves to an archive.
5. **Slippage is a signal, not a failure.** Detect it early with a rule, then cut scope, move the date or add capacity, openly.

Persisting state in structured files that survive session boundaries, and working a phase at a time (discuss, plan, execute, verify, ship), is the pattern used by GSD (get-shit-done / GSD Core); BMAD likewise has a "learn and adjust" return loop after build and verify.

## Workflow (build)
1. **Locate or create the file.** Look for `docs/progresso.md`, `ROADMAP.md`, `STATE.md`. If none, create `docs/progresso.md` from the template in Rules 1. Result: file exists.
2. **Read forja/changes too** when the folder exists (Rules 6.4-6.6). **Read it fully** at session start and state in one line: current milestone, status, top blocker, next action.
3. **Work against the next actions**; record decisions the moment they are taken.
4. **Verify before ticking.** Mark an item done only with evidence: merged PR, passing check, deployed URL. Result: each done item has a link.
5. **At session end (always)** update: item statuses, `Next actions` (max 3, concrete), blockers, decisions, `Last updated` with date and short session summary.
6. **Recompute progress** (Rules 3) and the slippage signals (Rules 4); if a signal fires, write it under `Risks / slippage` and propose options to the user.
7. **Close a milestone** when exit criteria are met: freeze its section, move it to `docs/progresso-arquivo.md`, and suggest a `retrospectiva`.
8. **Report**: three lines to the user (where we are, what changed, what is next).

## Rules

### 1. File structure
1. Keep the file at `docs/progresso.md`; name the same file in CLAUDE.md so every session reads it first.
2. Use this layout:

```markdown
# Progress — <project>
Last updated: AAAA-MM-DD (session: <one line>)
## Now
Milestone: M2 <name> | Phase: <phase> | Status: on track | at risk | blocked
Next actions (max 3):
1. <verb-first, concrete, with path or link>
## Milestones
| ID | Milestone | Exit criteria (checkable) | Target date | Status | Done / Total | Links |
## Phases of the current milestone
| Phase | Items | Status | Evidence (PR/issue) |
## Blockers
| Blocker | Since | Owner | Needed to unblock |
## Decisions
| Date | Decision | Why | Alternatives rejected |
## Risks / slippage
## Scope changes (added / removed since baseline)
```

3. Write exit criteria that can be checked by a command or a link ("`pnpm test` green and staging deployed"), never "finished well".
4. Keep decisions append-only; if reversed, add a new row that references the old one.
5. Link every item to its issue or PR (`#123`, full URL) so status can be verified; do not duplicate the tracker's details.
6. Hold the file under ~150 lines; move closed milestones to `docs/progresso-arquivo.md`.

### 2. Status vocabulary
1. Use only: `todo`, `doing`, `blocked`, `done`, `dropped`. Each `blocked` needs a row in Blockers.
2. `done` requires evidence; `doing` for more than 3 sessions without change becomes `blocked` or gets split.
3. Milestone status: `on track` (forecast within baseline date), `at risk` (forecast later by up to 20% of the milestone length), `blocked`, `late` (more than 20% or past date).

### 3. Measuring progress
1. Measure by scope: `done / total` of items in the milestone, weighting items by size (S=1, M=3, L=5) when sizes differ a lot.
2. Keep a baseline (total scope at kickoff) and the current total; added scope is shown separately, so growth is visible instead of hidden inside the percentage.
3. For milestones longer than 2 weeks keep a burn-up table (date, scope total, done) updated at each session end; plot it as text or a chart when asked. Burn-up is preferred over burn-down because it shows scope change.
4. Compute velocity as items (or weighted points) done per week over the last 3 weeks; forecast = remaining / velocity.
5. Never report percentage without the denominator ("12 of 20 items, 3 added since kickoff").
6. For a solo developer, a count of done vs total is enough; skip points.

### 4. Detecting slippage early
1. Fire a signal when any is true: forecast date later than target; velocity dropped by more than 30% against the previous 3 weeks; an item `doing` for more than 3 sessions; a blocker older than 5 working days; scope added with no scope removed; no progress commit in 7 days.
2. When a signal fires, list options with cost: cut scope (name the items), move the date, add capacity or simplify; recommend one.
3. Never silently move a target date or silently drop an item; record the change in `Scope changes` and `Decisions` and tell the user.
4. Replan only from verified status: first reconcile the file with git and the tracker, then reforecast.

### 5. Session handoff
1. Open every session by reading the file and `git log --oneline -n 10`; if they disagree, fix the file first.
2. Close every session by updating the file, even if nothing moved (record "no progress, blocked by X").
3. Put in `Next actions` what a stranger could start in 5 minutes: exact file, command or issue.
4. Capture unfinished thoughts as a line under `Decisions pending`, not in chat only.

### 6. Links and sync
1. The issue tracker or PRs remain the source of truth for task detail; the file holds milestone-level state only.
2. Use `gh issue list --milestone "<name>" --state all --json number,title,state` and `gh pr list --state merged --search "milestone:<name>"` to reconcile counts.
3. When using GitHub milestones, mirror their title and due date in the file and note which is authoritative (recommended: GitHub for dates, file for narrative).
4. When the project has `forja/changes/`, count each active change as a progress item: task progress is `- [x]`/`- [X]` over all checkbox lines of its `tasks.md` (other markers are not done), with the change name and rigor from `.forja.yaml`; list it under the milestone it serves, or under "unassigned changes". Do not duplicate its tasks in the progress file; link `forja/changes/<name>/`.
5. Archived changes (`forja/changes/arquivo/<date>-<name>/`) are done work with evidence: their date is the completion date, useful for velocity and for the milestone's "done" count. A change with all tasks ticked but not archived is "applied, awaiting verificar/arquivar", not done.
6. Reconcile on every session start: a change whose task count disagrees with the progress file, or an active change with no commit in 7 days, fires a slippage signal (Rule 4.1). Report it; changes are edited only by their own skills.

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | A progress/roadmap/state file exists and is referenced in CLAUDE.md | `ls docs/progresso.md`; grep CLAUDE.md | medium |
| 2 | `Last updated` is within 7 days of the latest commit | compare to `git log -1 --format=%cs` | medium |
| 3 | Milestones have checkable exit criteria | read the table | medium |
| 4 | Every `done` item links to a PR, issue or deploy | spot-check 5 items | medium |
| 5 | Progress shows numerator and denominator | read the Now section | low |
| 6 | Baseline and scope changes are tracked | look for the Scope changes section | medium |
| 7 | At most 3 concrete next actions | count them | low |
| 8 | Blockers have owner and age | read the table | medium |
| 9 | Decisions are logged with reason | read the table | low |
| 10 | The file agrees with git and tracker (no item done in file but unmerged) | compare with `gh pr list` | high |
| 11 | Milestones past their date are marked `late` and have a replan | compare dates | high |
| 12 | Items `doing` for more than 3 sessions | check history in git (`git log -p docs/progresso.md`) | medium |
| 13 | A forecast exists for open milestones | look for velocity/forecast | low |
| 14 | File under ~150 lines; closed milestones archived | `wc -l` | low |
| 15 | Statuses use the fixed vocabulary | grep statuses | low |
| 16 | Milestone close triggers a retrospective | check `docs/retros/` | low |
| 17 | Where `forja/changes/` exists, active changes and archived ones are reflected in the file (counts match `tasks.md` and the archive) | compare with the folders | medium |

## Plan: what this department delivers
- **foundation:** `docs/progresso.md` from the template, baseline milestones with exit criteria, CLAUDE.md line "read docs/progresso.md at session start and update at end", slippage thresholds agreed.
- **mvp:** burn-up table per milestone, link items to issues/PRs, session handoff habit, milestone close ritual with `retrospectiva`.
- **growth:** velocity and forecast section, archive file, optional GitHub Project/milestone sync, release notes drawn from closed milestones.
- **Decisions for the user:** file name (`docs/progresso.md` recommended, matches the catalogue), points vs plain counts (recommended: counts, add S/M/L weights only if sizes differ a lot), source of truth for dates (recommended: GitHub milestones).
- **Dependencies:** `diretor` (the master plan feeds the milestones), `retrospectiva` (consumes planned vs delivered), `aprender` (decisions and lessons), `resolver-feedback-pr` (PR flow affects velocity).

## Anti-patterns
- Status kept only in chat; the next session starts blind. Write the file.
- "90% done" with no denominator; show counts.
- Silently moving dates; log and tell.
- A 600-line progress file; archive closed milestones.
- Ticking items by feel; require evidence links.
- Replanning without reconciling against git first.

## Handoffs
- `diretor`: provides the milestone breakdown; receives the status and risk summary.
- `retrospectiva`: receives planned vs delivered, slippage causes and the date of the milestone close.
- `aprender`: receives non-trivial decisions and fixes worth recording.
- `resolver-feedback-pr`: PR throughput shows up in velocity.
- `mudanca`, `aplicar`, `arquivar`: the change folders are a progress source (task counts per change, archived changes as done work); this skill reads them and never edits them.

## Sources
- [GSD Core (open-gsd/gsd-core)](https://github.com/open-gsd/gsd-core) — README says structured artifacts such as STATE.md and CONTEXT.md persist across sessions; phase loop discuss/plan/execute/verify/ship. File contents were not confirmed from the docs, so the layout here is this skill's own design.
- [OpenSpec: concepts.md](https://github.com/Fission-AI/OpenSpec/blob/main/docs/concepts.md) (MIT, Fission AI; read) — changes in flight versus archived changes; reading them as a progress source is forja's own use.
- [BMad Method docs](https://docs.bmad-method.org/) — landing page shows epics/initiatives, the ticket tree and a "learn and adjust" loop after build and verify; sprint-status and course-correction pages were not read.
- [GitHub CLI manual: gh pr view](https://cli.github.com/manual/gh_pr_view) — `--json` fields (milestone, state, mergedAt) used for reconciliation.
- Burn-up vs burn-down, velocity forecast — general agile practice; no single source fetched in this pass.
