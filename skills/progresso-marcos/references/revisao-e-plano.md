# Progresso e marcos — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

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
