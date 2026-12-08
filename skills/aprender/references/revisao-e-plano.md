# Aprender (compounding knowledge) — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | A `docs/solucoes/` folder (or equivalent) exists | `ls docs/solucoes` | medium |
| 2 | Entries have valid frontmatter (title, area, tags, dates) | `grep -L "^last_verified" docs/solucoes/**/*.md` | low |
| 3 | Entries contain exact error strings in Symptoms | read 5 entries | low |
| 4 | No secrets or real personal data in entries | `grep -riE "(password|token|secret|cpf)" docs/solucoes` and read hits | critical |
| 5 | No entry above ~120 lines or pasted diffs | `wc -l docs/solucoes/**/*.md` | low |
| 6 | Duplicates: two entries with the same root cause | compare titles/tags per area | low |
| 7 | Entries older than 6 months without `last_verified` bump | compare dates | medium |
| 8 | Entries reference files, versions or services that no longer exist | grep paths in repo | medium |
| 9 | Recent incident-fix commits (`git log --grep=fix`) have a matching entry | spot-check last 10 fixes | medium |
| 10 | CLAUDE.md exists and is under ~200 lines | `wc -l CLAUDE.md` | medium |
| 11 | CLAUDE.md rules are imperative, checkable, not duplicated by lint | read it | low |
| 12 | CLAUDE.md has no stale rule (references removed tooling) | grep each tool/path | medium |
| 13 | Entries link commits or PRs | check `commits:` | low |
| 14 | Prevention exists for repeated bug classes (test, lint, CI) | search tests named in entries | medium |
| 15 | Repeated "root cause" categories across entries without a guardrail | group by tags | high |
| 16 | Search step is documented for agents (CLAUDE.md mentions `docs/solucoes/`) | grep CLAUDE.md | low |

## Plan: what this department delivers
- **foundation:** create `docs/solucoes/` with a README holding the template and the search command; add a CLAUDE.md line telling agents to search it first and to propose entries after non-trivial fixes.
- **mvp:** record the first entries as they happen; add a "compound" checklist item to the PR template ("non-trivial fix? entry added or skipped with reason").
- **growth:** quarterly refresh; promote recurring lessons into skills; track count of entries per area to spot weak spots.
- **Decisions for the user:** folder name (`docs/solucoes` recommended, consistent with the Portuguese catalogue) and whether entries are written automatically at the end of a fix session (recommended: propose, user confirms).
- **Dependencies:** `retrospectiva` (feeds repeated causes), `progresso-marcos` (decision log), `qualidade` skills (tests that implement prevention), `diretor`.
