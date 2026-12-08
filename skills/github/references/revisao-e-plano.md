# GitHub Standard — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | `main` is protected by a ruleset or branch protection: PR required, checks required, no force push | `gh api repos/{o}/{r}/rulesets` and `.../branches/main/protection` | critical |
| 2 | Only squash merge is allowed; head branches auto-delete | `gh repo view --json squashMergeAllowed,mergeCommitAllowed,rebaseMergeAllowed,deleteBranchOnMerge` | medium |
| 3 | PR titles are validated against Conventional Commits | Look for the `pr-title` workflow and its required check | high |
| 4 | Releases come from release-please (or one documented alternative), with CHANGELOG and tags | Look for the workflow, config and manifest; compare tags with releases | medium |
| 5 | Release PR can run required checks (App token or PAT) | Open release PR: do checks run? | medium |
| 6 | Workflows set `permissions` at the top and per job | Grep `permissions:` in `.github/workflows/*.yml` | high |
| 7 | Third-party actions are pinned to full SHAs | Grep `uses:` lines without a 40-hex ref | high |
| 8 | No untrusted `${{ github.event.* }}` inside `run:` | Grep `run:` blocks for event expressions; run zizmor | critical |
| 9 | No `pull_request_target` that checks out PR code | Grep triggers and checkout refs | critical |
| 10 | `actionlint` and `zizmor` run on workflow changes | Look for `actions-security` workflow | medium |
| 11 | Issue forms exist and blank issues are disabled | List `.github/ISSUE_TEMPLATE/` and `config.yml` | low |
| 12 | PR template exists with the checklist and the "Mudança" section | Look for `pull_request_template.md` | low |
| 13 | Labels with prefixes exist and match the forms | `gh label list` | low |
| 14 | `dependabot.yml` covers npm, docker and github-actions | Read the file against the repo | medium |
| 15 | CodeQL (or equivalent SAST) runs on PR, main and weekly | Look for `codeql.yml`; check plan support | medium |
| 16 | Secret scanning with push protection is on, and a CI secret scan exists | Repo settings; secret-scan workflow | high |
| 17 | `CODEOWNERS` and `SECURITY.md` exist and are current | Read the files | medium |
| 18 | Every job has `timeout-minutes`; PR workflows use `concurrency` | Grep workflows | low |
| 19 | Production deploy uses a protected environment | Read the deploy workflow and environment settings | high |
| 20 | Stale merged branches are few | `git branch -r --merged origin/main` count | low |
| 21 | The default `GITHUB_TOKEN` permission in settings is read-only | `gh api repos/{o}/{r}/actions/permissions/workflow` | medium |
| 22 | PRs of a change use the branch `mudanca/<name>`, link `forja/changes/<name>/` and show verification evidence | Open the last change PR | low |

## Plan: what this department delivers
- **foundation:** `configurar` complete (settings, ruleset, labels, forms, PR template, CODEOWNERS, SECURITY.md, Dependabot); workflows `quality`, `unit`, `build`, `pr-title`, `actions-security`, `secret-scan`; the `ci-ok` aggregate as the required check.
- **mvp:** `migration-check`, `e2e` on critical flows, `dependency-review`, `codeql`, `release` with release-please, `docker-scan` and protected-environment deploy (with `lancar`), `docs-links` (with `documentar`).
- **growth:** `preview` environments, `scheduled` maintenance jobs, merge queue if PR volume needs it, workflow metrics (duration, flakiness), signed commits and releases, inactive-issue cleanup.

Decisions the user usually has to make: repository visibility and plan (rulesets and several security features depend on it); GitHub App or PAT for release-please (recommend App, short-lived tokens); whether PR templates and forms are in Portuguese (recommend yes); whether to require signed commits (recommend later); who the code owners are. Depends on `git-seguro` (local safety), `virar-issues` (issue format), `lancar` (deploy and environments), `documentar` (docs workflow), `segredos-config` (secrets handling), `atualizar-dependencias` (Dependabot policy).
