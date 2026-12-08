# Resolver feedback de PR — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Open PRs have no unanswered review comments older than 2 working days | `gh pr list --json number,reviewDecision,updatedAt` and read threads | medium |
| 2 | Every inline comment has a reply | compare `in_reply_to_id` from `gh api .../pulls/<n>/comments` | medium |
| 3 | Fixes are separate commits referencing the comment | `git log --oneline` on the PR | low |
| 4 | No giant "address review" commit mixed with features | `git show --stat` | low |
| 5 | PRs merged with "changes requested" still open | `gh pr list --state merged --json reviewDecision` | high |
| 6 | Branch protection requires review and checks | `gh api repos/{owner}/{repo}/branches/<b>/protection` | high |
| 7 | A PR template reminds authors to answer all threads and link follow-ups | read `.github/pull_request_template.md` | low |
| 8 | Out-of-scope feedback becomes issues | search issues linked from PRs | low |
| 9 | Bot comments are triaged, not ignored | look at bot threads on recent PRs | medium |
| 10 | Force-pushes during review are rare | check "force-pushed" events in the timeline | low |
| 11 | Threads resolved by the author without reviewer confirmation | inspect `resolvedBy` on threads (GraphQL) | low |
| 12 | Security-related comments are never declined without a note | read declined threads | high |
| 13 | CODEOWNERS routes reviews to the right people | read `CODEOWNERS` | low |
| 14 | Review turnaround is measured (time to first review) | `gh pr list --json createdAt,reviews` | low |
| 15 | Recurring comment themes are fed to lint rules or `aprender` | read the last 10 PRs | medium |

## Plan: what this department delivers
- **foundation:** PR template with an "addressed all feedback" checkbox, branch protection (required review and checks), CODEOWNERS, a documented resolve convention (reviewer resolves).
- **mvp:** this workflow used on every PR; classification table kept in the PR summary; follow-up issues label (`follow-up`).
- **growth:** turnaround metrics, lint rules for recurring nits, promote repeated comments into CLAUDE.md through `aprender`.
- **Decisions for the user:** who resolves threads (recommended: the reviewer), whether to squash on merge (recommended: yes, keeps review commits useful until then), how long to wait before pinging a reviewer (recommended: 2 working days).
- **Dependencies:** `qualidade` skills (reviews and CI), `aprender` (patterns), `progresso-marcos` (PR flow affects velocity), `seguranca-conformidade` skills for security feedback.
