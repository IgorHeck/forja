---
name: github
description: "One standard for everything that enters or happens on GitHub, plus repository setup that enforces it - Conventional Commits, squash merge, release-please releases and changelog, rulesets, auto-delete head branches, issue forms (bug, feature, task) with labels, PR template, milestones, Dependabot, actionlint and zizmor, CodeQL, SHA-pinned actions, minimal GITHUB_TOKEN permissions, CODEOWNERS, SECURITY.md, and a catalog of CI workflow templates. Change convention: branch mudanca/<name>, PR section linking forja/changes/<name>/. Subcommands: configurar, issue, branch, pr, release, ci [tipo], limpar, auditar. Nothing is published or changed on GitHub without showing it first. Triggers: github, configurar repositório, conventional commits, abrir PR, criar issue, release-please, changelog, workflow, github actions, ruleset, dependabot, codeowners, ci, repo setup. Not for: dangerous local git commands (git-seguro), deploy checklist (lancar)."
license: MIT
metadata:
  department: infra-operacao
  argument-hint: "[configurar|issue|branch|pr|release|ci <tipo>|limpar|auditar] [review|plan]"
  forja-version: "0.2.0"
---

# GitHub Standard

This department defines one standard for what enters and happens on GitHub (issues, branches, commits, pull requests, releases, CI) and configures the repository so GitHub enforces it without relying on memory. The outcome it guarantees: every change travels issue, short branch, Conventional Commit, PR with green checks, squash merge, automatic release PR, tagged release, and the workflows doing this are secure by default.

## When to use
- Setting up a new repository, or bringing an existing one to the standard (`configurar`, `auditar`).
- Writing an issue, branch name, PR title and description, or reviewing the next release (`issue`, `branch`, `pr`, `release`).
- Creating or hardening a GitHub Actions workflow from the catalog (`ci <tipo>`).
- Cleaning merged branches (`limpar`).

**Not for:** dangerous local git commands such as force-push, reset, clean (`git-seguro`); deciding how to split a plan into issues (`virar-issues`, which uses the issue format defined here); the pre-deploy checklist, rollback and maintenance windows (`lancar`); Betha/BFC repositories and conventions (the separate `betha` plugin).

## Modes
- **build** — runs a subcommand: creates the `.github/` files, labels, workflows, issue/PR text; settings changes are shown first and applied only after confirmation
- **review** — (`auditar`) compares an existing repository with this standard; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of repository and CI standards for a new project; output follows the Department Plan in the same contract

## Core principles
1. Enforce by machine, not by memory: a rule that GitHub, a workflow or a bot does not check will be forgotten.
2. The PR title is the commit: with squash merge, the title becomes the single commit on `main`, and release tooling reads it to compute the version and changelog.
3. Small and short-lived: small PRs, branches deleted after merge, one concern per issue.
4. Workflows are production code with production privileges: least privilege, pinned dependencies, untrusted input never in scripts.
5. Follow the repository's existing standard when it has one; report the differences instead of imposing this one.
6. Nothing is created, edited or published on GitHub without showing it and getting a yes.

## Workflow (build)
1. Read the Project Profile and inspect the repository: `.github/`, `git log --oneline -20`, default branch, existing templates, `gh auth status`, and whether the plan supports rulesets.
2. Pick the subcommand from the argument (see "Subcommands"). With no argument, run `auditar` and propose the next missing piece.
3. If the repository already has its own convention (commit style, branch names, labels), follow it and list differences only.
4. Generate files from `references/repo-files.md` and workflows from `references/workflow-catalog.md`, adapting names, paths, Node version and package manager to the project.
5. Resolve action SHAs at generation time (Rule 27) and run `actionlint` on every workflow written.
6. Show everything to the user: files to be created, `gh` commands for settings and labels. Apply only after a yes. Without `gh`, write the files and a step-by-step list for the user.
7. Report what was created, what needs a manual setting in the GitHub UI, and the checks to mark as required once they have run once.

## Subcommands
| Subcommand | What it does |
| --- | --- |
| `configurar` | One-time repository setup: `.github/` files, labels, milestones, and the settings in Rules 17-21 shown (or applied with `gh` after confirmation) |
| `issue` | Writes a good issue from a conversation, bug or plan using the issue forms; creates it after confirmation. No acceptance criteria, no issue |
| `branch` | Creates a branch named from the issue (`feat/123-online-scheduling`), or `mudanca/<name>` for a change of the forja workflow |
| `pr` | Writes the PR title and description from the diff and opens it as a draft after confirmation; for a change, fills the "Mudança" section from its proposal, impact and verification |
| `release` | Shows what enters the next version (the release-please PR) and reviews the generated changelog; the customer text comes from the proposals of the archived changes (`notas-cliente`) |
| `ci [type]` | Creates or adjusts a workflow from the catalog with the security rules applied |
| `limpar` | Lists merged local and remote branches and deletes them after confirmation; never a branch with commits not on `main` |
| `auditar` | Compares the repository with this standard and lists what is missing (review mode) |

## Rules

### Commits, branches and pull requests
1. Use Conventional Commits 1.0.0 for commit messages and PR titles: `type(scope): description`. Allowed types: `feat`, `fix`, `docs`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`. `fix` means a patch release, `feat` a minor release, and a breaking change (a `!` before the colon, or a `BREAKING CHANGE:` footer in capitals) a major release.
2. Write the description in lowercase imperative, no trailing period, under about 72 characters; put the why in the body. Scope is the area (`agenda`, `auth`, `api`). Example: `feat(agenda): allow rescheduling by WhatsApp`.
3. Name branches `type/issue-number-short-description` (`fix/87-duplicate-time`), lowercase with hyphens, short-lived (days, not weeks). Never commit directly to `main`.
4. Merge only with squash, with the PR title as the commit message and the PR body as the commit body. This keeps history linear and one entry per change.
5. Every PR links an issue (`Closes #123`), is small enough to review in one sitting, is opened as draft early, and fills the template (what, why, how to test, screenshots, checklist for tests, docs, no secrets).
6. A PR without a linked issue gets a warning, not a block; a PR title outside the convention is blocked by the `pr-title` workflow because releases depend on it.
7. Never put secrets, personal data of patients or customers, or production dumps in commits, issues, PR text or logs.

### Issues, labels and milestones
8. Use issue forms (`.github/ISSUE_TEMPLATE/*.yml`) for bug, feature and task, and disable blank issues in `config.yml` (`blank_issues_enabled: false`) with contact links for questions and security reports. `name`, `description` and `body` are required keys; labels listed in a form are applied only if they already exist, so create labels first.
9. Every issue has: the problem or goal, acceptance criteria (checkable sentences), what is out of scope, priority and area. `issue` refuses to create one without acceptance criteria.
10. Labels use prefixes: `tipo:bug|feature|tarefa|docs`, `prio:alta|media|baixa`, `area:<module>`, `status:bloqueado|precisa-info`. Keep the set small; create it with `gh label create`.
11. Milestones map to releases or delivery goals (`v1.0 MVP`, `Piloto clínica X`), with a due date; every open issue in a milestone is either in scope or moved out explicitly.
12. Title issues as the outcome ("Patient can reschedule online"), not the task ("Add endpoint").

### Releases
13. Use release-please for versions, changelog, tags and GitHub Releases: a workflow with `googleapis/release-please-action` (v4) plus `release-please-config.json` and `.release-please-manifest.json`. It keeps a release PR up to date; merging that PR updates the changelog and version files, tags the commit and creates the GitHub Release. `fix` and `feat` (and `deps`) commits are releasable; `chore` and `build` are not.
14. By default release-please opens its PR with the built-in `GITHUB_TOKEN`, and PRs created that way do not trigger other workflows, so required checks never run on it. Use a GitHub App token or a fine-grained PAT stored as a secret for the release-please step, or the release PR cannot satisfy the required checks. Decision for the user.
15. Release notes for customers are a separate product: the CHANGELOG is technical; hand the user-visible items to `notas-cliente`. For libraries with many packages, changesets is the alternative (better-auth uses changesets, not release-please); this standard keeps release-please for apps.
16. Deploy from a published release or a tag through a protected environment (`lancar` owns the plan), never from an unreviewed branch.

### Repository settings (`configurar`)
17. Turn on "Automatically delete head branches" (Settings, General, Pull Requests). Only admins can set it; for PRs from forks, GitHub checks the setting on the fork, so the branch there is not deleted automatically unless it is on in the fork.
18. Allow only squash merging (disable merge commits and rebase merging) and set the default commit message to the PR title and body.
19. Protect `main` with a ruleset: require a pull request, require status checks (the stable job names of `ci`, `pr-title`, `actions-security`), require linear history, block force pushes and deletions, optionally require signed commits. Add required checks only after they have run once, or no PR can merge.
20. Rulesets are available on public repositories in the free plan; private repositories need GitHub Pro, Team or Enterprise Cloud. If the plan has no rulesets, use classic branch protection with the same settings, and say so. Environment required reviewers are public-only on Free/Pro/Team; private repos need Enterprise (confirm before promising approval gates).
21. Enable Dependabot alerts and security updates, secret scanning and push protection where the plan allows it (free for public repos; private repos depend on the plan, open question to confirm in the repository's Settings, Advanced Security).

### Files in `.github/` and the repository root
22. `CODEOWNERS` assigns reviewers by path (`/prisma/ @owner`, `/.github/ @owner`); combine with a ruleset that requires code owner review for sensitive paths only when there is more than one maintainer.
23. `SECURITY.md` says how to report a vulnerability privately (e-mail or GitHub private reporting), the expected response time and supported versions. `CONTRIBUTING.md` links this standard in 10 lines.
24. `dependabot.yml` (version 2) covers each ecosystem in use (`npm`, `docker`, `github-actions`), weekly, with `groups` for minor and patch updates, a `cooldown` for new releases, and `commit-message.prefix` set to `chore(deps)` so the titles follow Conventional Commits.
25. Keep the PR template and issue forms in Portuguese when the team and customers work in Portuguese; keep commit types in English because the tooling reads them.

### Workflow security (apply to every workflow)
26. Set `permissions: {}` at the top of the file and grant each job only what it needs (`contents: read` as the usual minimum). Default token permissions in Settings should also be read-only.
27. Pin every third-party action to the full 40-character commit SHA with the version in a trailing comment (`uses: owner/action@<sha> # v4.1.0`); verify the SHA belongs to the action's own repository, not a fork. Let Dependabot update them. Resolve a tag to a SHA with `gh api repos/<owner>/<repo>/commits/<tag> --jq .sha` and re-check it. Never write a SHA from memory.
28. Never interpolate untrusted values (`github.event.pull_request.title`, `head_ref`, issue body, commit messages) into `run:` scripts; pass them through `env:` and use the variable (`"$PR_TITLE"`).
29. Do not use `pull_request_target` or `workflow_run` with a checkout of PR code; they run with write access and secrets. If a workflow only needs to read the PR title, use `pull_request`.
30. Use `actions/checkout` with `persist-credentials: false` unless the job pushes. Give every job `timeout-minutes` and use `concurrency` (cancel superseded PR runs, never cancel release or deploy runs).
31. Secrets only in the jobs and environments that need them; production deploy through a protected environment with required reviewers. Never run self-hosted runners on public repositories.
32. Lint every workflow change with `actionlint` and audit with `zizmor` (workflow `actions-security`). actionlint checks syntax, expression types and shellcheck on `run:` scripts; zizmor finds template injection, excessive permissions and unpinned references.
33. Cache dependencies with the setup action's built-in cache, cache keys from lockfile hashes; never cache secrets or `.env` files. Run PR jobs from forks without secrets.

### CI catalog
34. Offer the catalog in `references/workflow-catalog.md` instead of writing from scratch: `quality` (lint and types), `unit`, `build`, `e2e`, `migration-check`, `docker-scan`, `dependency-review`, `secret-scan`, `release`, `preview`, `scheduled`, `docs-links`, plus `pr-title`, `codeql`, `actions-security`. The front-end and back-end build jobs live in the project's own `ci.yml`; the catalog adds what is around it.
35. Required checks must have stable job names; renaming a job silently drops the requirement. Use one summary job (`ci-ok`) that `needs` the others as the single required check.
36. Some tools need a plan: dependency review on private repositories requires GitHub Advanced Security; CodeQL on private repositories needs code security to be enabled; gitleaks-action needs a free license key on organization repositories. Confirm before adding them to a private repo.

### Changes of the forja workflow (`forja/changes/<name>/`)
37. A change travels on a branch named `mudanca/<name>` (kebab-case, verb first, the folder name). It replaces the `type/number-description` pattern for that work; commits on it stay Conventional Commits, one per task group (made by `aplicar`).
38. The PR body carries the section "Mudança: forja/changes/<name>/" of the template: a link to `proposal.md` with the one-sentence why, a 2-4 line impact summary from `impact.md` (areas, highest severity, migrations), and the verification evidence (the `verificar` change-mode scorecard or the command output). The PR title is still `type(scope): description`, because squash merge turns it into the commit release-please reads.
39. Merge only after `verificar` in change mode reported no CRITICAL item (warnings listed in the PR) and the required checks are green. Archiving (`arquivar`) happens after the merge, or in the same PR when the user wants `forja/specs/` and the docs updated by it; never leave a merged change unarchived for long.
40. Issues for a change come from `virar-issues` (one per task group, labels from Rule 10, link back to the change folder); the PR closes them (`Closes #n`).
41. Release notes for customers start from the "Por quê / O que muda" of the proposals of the changes in the release (archived under `forja/changes/arquivo/`), written by `notas-cliente`; the technical CHANGELOG remains release-please's output.
42. `forja/changes/` files are committed with the code (they are the reasons behind it), never with secrets or real patient data; review them in the PR like code.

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

## Anti-patterns
- Merge commits and long-lived branches; squash and delete.
- Required status checks added before they exist; add after the first green run.
- `@v4` tags on third-party actions; pin the SHA, comment the version.
- `pull_request_target` "to make the token work on forks"; use `pull_request` and no secrets.
- Putting the PR title into a shell step (`echo ${{ github.event.pull_request.title }}`); pass it through `env:`.
- One 400-line `ci.yml` that does everything; split by concern and aggregate with `ci-ok`.
- Release by hand-edited tags and version bumps; let release-please own them.
- Issues like "fix the bug"; no acceptance criteria, no issue.
- Declaring a feature of GitHub available without checking the plan; check the docs and the settings page.

## Handoffs
- To `lancar`: the release and deploy workflow, protected environments, and the tagged release it ships.
- To `notas-cliente`: the user-visible items from the CHANGELOG.
- To `documentar`: the `docs-links` workflow and the rule "docs change in the same PR".
- To `virar-issues`: the issue form fields and labels.
- To and from `aplicar` and `arquivar`: the `mudanca/<name>` branch, commits per task group, the PR section, merge after `verificar`, then archive.
- To `git-seguro`: local safety (force-push, reset, clean).
- To `atualizar-dependencias`: Dependabot grouping and review policy.
- To `segredos-config` and `seguranca`: secrets in workflows, secret scanning, hardening decisions.
- To `testar-webapp`, `tdd` and `migracoes-banco`: the test and migration commands the workflows run.

## Sources
- [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/) — message format, fix/feat/breaking mapping to SemVer.
- [release-please](https://github.com/googleapis/release-please) and [release-please-action](https://github.com/googleapis/release-please-action) — release PR, releasable types, manifest files, permissions, the GITHUB_TOKEN caveat, squash merge recommendation.
- [GitHub docs: about rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets) and [available rules](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets) — plan availability (free for public, Pro/Team/Enterprise for private) and the rule names.
- [GitHub docs: automatic deletion of head branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-the-automatic-deletion-of-branches) — setting location, admin-only, fork behavior.
- [OpenSpec: docs/opsx.md](https://github.com/Fission-AI/OpenSpec/blob/main/docs/opsx.md) (MIT, Fission AI; read) — one folder per change, apply then archive; the branch and PR convention is forja's own.
- [GitHub docs: issue forms syntax](https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/syntax-for-issue-forms) — required keys, labels must exist, folder.
- [GitHub docs: security hardening for GitHub Actions](https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions) — script injection, SHA pinning, least privilege, pull_request_target.
- [Dependabot options reference](https://docs.github.com/en/code-security/dependabot/working-with-dependabot/dependabot-options-reference) — groups, cooldown, commit-message prefix, ecosystems.
- [zizmor](https://github.com/zizmorcore/zizmor), [actionlint](https://github.com/rhysd/actionlint), [dependency-review-action](https://github.com/actions/dependency-review-action), [Trivy action](https://github.com/aquasecurity/trivy-action), [lychee-action](https://github.com/lycheeverse/lychee-action), [gitleaks-action](https://github.com/gitleaks/gitleaks-action) — what each tool checks and its plan or licence requirement.
- [GitHub docs: customizing code scanning (CodeQL)](https://docs.github.com/en/code-security/code-scanning/creating-an-advanced-setup-for-code-scanning/customizing-your-advanced-setup-for-code-scanning) — language identifiers (`javascript-typescript`, `actions`) and weekly schedule.
- Real workflows read for patterns (MIT, paraphrased, not copied): morluto/rea (release-please config, PR template, actionlint config), better-auth/better-auth (zizmor and PR-title workflows; it uses changesets for releases), github/spec-kit (issue forms, `config.yml`, CodeQL, Dependabot). Also adapted: `git-workflow-and-versioning` and `ci-cd-and-automation` (addyosmani/agent-skills), `github-ops` and `git-workflow` (affaan-m/ECC), `triage` and `to-issues` (mattpocock/skills). Better-auth skills were not used (no licence); trailofbits skills not used.
