---
name: atualizar-dependencias
description: "Keeps dependencies and runtimes up to date safely: inventory and lockfiles, Dependabot or Renovate setup (grouping, schedules, cooldown), reading semver and changelogs before upgrading, one major upgrade at a time behind tests, framework migrations with codemods, Node.js LTS planning, unused packages, vulnerability triage (npm audit, OSV, reachability, KEV/EPSS), license checks, deprecations. Use when updating packages, configuring update bots, planning a major upgrade, reacting to a CVE, or auditing dependency health. Triggers: atualizar dependências, dependabot, renovate, npm audit, vulnerabilidade, CVE, major upgrade, migrar versão, node LTS, dependência obsoleta, remover dependência não usada, licença, lockfile, outdated. Not for: secrets and application security design (seguranca-conformidade), CI pipeline authoring (ci-cd skills), writing the tests that guard upgrades (testing skills)."
license: MIT
metadata:
  department: qualidade
  argument-hint: "[review|plan] <repo | package | upgrade target>"
  forja-version: "0.1.0"
---

# Dependency Updates

This department owns the health of everything the project imports but did not write: libraries, frameworks, runtimes, base images and GitHub Actions. The outcome it guarantees: versions are reproducible, updates arrive in small reviewable steps guarded by tests, known vulnerabilities are triaged within defined times, unused or unlicensed packages do not creep in, and the runtime never falls out of support unnoticed.

## When to use
- Updating packages, a framework or the Node.js version.
- Setting up or tuning Dependabot or Renovate.
- A vulnerability alert (npm audit, Dependabot, OSV) needs a decision.
- Auditing outdated, unused, deprecated or badly licensed dependencies.
- A major upgrade (React, Next.js, Prisma, TypeScript, ESLint) is planned.

**Not for:** application-level security design and secrets (`lgpd`, `segredos-config`); writing pipelines (CI/CD skills); writing the regression tests themselves (testing skills of this department); database engine upgrades (`containers-ambientes`, `backup-recuperacao`).

## Modes
- **build** — produces the update setup (config files, policy, runbook) or performs a specific upgrade step by step.
- **review** — audits dependency health in an existing repo; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of dependency health for a new project; output follows the Department Plan in the same contract

## Core principles
1. **Small and frequent beats big and rare.** A weekly patch/minor batch costs minutes; a three-year-old major jump costs weeks.
2. **Reproducible first.** A committed lockfile and `npm ci` in CI make an update a deliberate, reviewable diff.
3. **Tests are the safety net.** An upgrade you cannot verify is a gamble; add the missing test before the upgrade, not after the incident.
4. **One risky thing at a time.** One major version per PR, never mixed with refactors or other majors.
5. **Triage by exposure, not by score.** Severity numbers say how bad; reachability, exploitation signals and exposure say how urgent.
6. **Less code, fewer problems.** Every dependency is a liability: remove unused ones and prefer the platform's built-ins.

## Workflow (build)
1. Read the Project Profile. Identify ecosystems (npm/pnpm/yarn, pip, Docker, GitHub Actions), monorepo layout, hosting platform and test coverage.
2. **Inventory:** list direct dependencies with current, wanted and latest versions (`npm outdated`), runtime versions (`.nvmrc`, `engines`, Dockerfile `FROM`), and the lockfile used. Record in a table: package, type (prod/dev), current, latest, update type, last release, deprecated?
3. **Baseline:** run install from the lockfile (`npm ci`), build, lint, typecheck and the full tests on the untouched main branch. All green, otherwise fix the baseline first.
4. **Vulnerability pass:** run the audit (Rules, "Vulnerability triage"), produce a triaged list.
5. **Hygiene pass:** remove unused packages and duplicates; check licenses; flag deprecated and unmaintained ones.
6. **Automate:** add Dependabot or Renovate config with grouping, schedule and cooldown (templates in `references/update-bots.md`).
7. **Upgrade in order:** patch and minor batch first; then runtime/LTS; then majors one by one, each with its own branch, changelog reading, codemod (if any), full tests and manual smoke of affected areas.
8. For each upgrade PR: describe from-to versions, breaking changes read, risk, how it was verified, and rollback (revert the PR, lockfile restored).
9. Never merge a major upgrade automatically, and never push dependency changes to production-bound branches without the user's confirmation; show the diff of manifest and lockfile first.
10. Write down the policy (cadence, who reviews, SLA for vulnerabilities) in `docs/dependencies.md` or the contributing guide.

## Rules

### Inventory and lockfiles
1. Commit exactly one lockfile per project (`package-lock.json`, `pnpm-lock.yaml` or `yarn.lock`); never mix package managers.
2. Install in CI and in Docker builds from the lockfile: `npm ci` fails when the lockfile and `package.json` disagree and never rewrites them, which is what makes builds reproducible.
3. Treat lockfile diffs as code: review them, and reject unexpected registry URL changes or new install scripts.
4. Declare the runtime: `engines.node` in `package.json`, `.nvmrc` or `.node-version`, and the same major in the Dockerfile and CI.
5. Applications may pin direct dependencies to exact versions for predictability, since each upgrade then shows up as its own reviewable change; libraries keep semver ranges for runtime dependencies so consumers can deduplicate.
6. Use `npm outdated` to read the three versions: current (installed), wanted (highest allowed by your range) and latest (the registry tag). Wanted differs from latest when a new major lies outside your range.
7. Track non-npm dependencies too: Docker base images (pin a tag plus digest), GitHub Actions (pin to a full commit SHA), and system packages.

### Reading versions and changelogs
1. Read semver as: MAJOR = incompatible API change, MINOR = backward-compatible feature (or deprecation), PATCH = backward-compatible fix. Versions compare numerically (1.10.0 is newer than 1.9.0).
2. Treat `0.y.z` as unstable: anything may change in any release, so a minor bump of a `0.x` package can break you. Do not auto-merge those.
3. Pre-release tags (`-alpha`, `-rc`) rank below the release and are not for production.
4. Before upgrading read the release notes or CHANGELOG for every version crossed, and the official migration guide for majors. Search them for "breaking", "removed", "deprecated", "Node.js >=" and peer dependency changes.
5. Semver is a promise, not a guarantee: patch updates also break things. The test suite, not the version number, decides.
6. Check peer dependencies and engine requirements of the new version against the rest of the tree before starting (`npm install --dry-run`, `npm ls <pkg>`).

### Bots: Dependabot and Renovate
1. Enable one bot for version updates; do not run two on the same ecosystem.
2. Group to cut noise. Dependabot: `groups:` with `patterns`, `dependency-type` and `update-types` (a dependency joins the first group it matches). Renovate: `packageRules` with `groupName`; the shared presets `group:monorepos` and `group:recommended` come with `config:recommended`.
3. Typical grouping: one group for dev-dependency minor and patch; one per framework family (for example `react*`, `@types/*`, `eslint*`); production minor and patch in one weekly group; majors never grouped, each alone.
4. Schedule weekly outside working hours in the team's zone. Dependabot: `schedule.interval: weekly`, `day`, `time`, `timezone: America/Sao_Paulo` (without `time`, Dependabot picks one at random). Renovate: `schedule` cron-style with at least a 3 to 4 hour window and `timezone` as an IANA name.
5. Add a cooldown so brand-new releases get time to be yanked or patched. Dependabot: `cooldown` with `default-days` and `semver-major-days` (default is 3 days for version updates when unset; security updates ignore it). Renovate: `minimumReleaseAge` (for example `"3 days"`; needs a release timestamp from the datasource).
6. Limit parallel PRs: Dependabot `open-pull-requests-limit` (default 5); Renovate `prConcurrentLimit` (default 10, security PRs exempt). Start low (5).
7. Automerge only patch and minor of well-tested dev tooling when CI is required and green; never automerge majors, `0.x`, runtimes, ORMs or auth libraries. Renovate: `automerge` in a `packageRules` entry with `matchUpdateTypes`.
8. Enable the Renovate Dependency Dashboard (part of `config:recommended` since v26) or Dependabot's PR list as the single place to see pending updates.
9. Configure the lockfile refresh: Renovate `lockFileMaintenance` (off by default; when enabled its default schedule is before 4am on Monday), or a monthly "update transitive deps" PR.
10. Require CI checks to pass for bot PRs, with the same branch protection as human PRs; bot PRs show the changelog link, so read it.
11. Keep security updates on regardless of the version-update schedule, and review them within the SLA below.

### Upgrade procedure
1. Branch per upgrade; record versions before and after.
2. Order: (a) patch + minor batch, (b) tooling (TypeScript, ESLint, test runner), (c) runtime/LTS, (d) framework majors, (e) other majors by risk.
3. Upgrade one major at a time and step through versions of the framework (14 to 15 to 16), not 14 straight to 16, unless the vendor's guide says otherwise.
4. Run the codemod from the vendor first when one exists (for example `npx @next/codemod upgrade <patch|minor|major>`, which can also be run per transform with `--dry` or `--print` to preview). Start from a clean git tree, review every changed file, and finish items the codemod flags for manual work.
5. Run: install from scratch, typecheck, lint, unit, integration, build, e2e smoke. Add characterization tests for areas with no coverage before upgrading them.
6. Check bundle size, startup, and memory on the affected service after a major runtime or framework upgrade.
7. Deploy to staging first and watch errors and performance for at least one business day before production; keep the previous lockfile and image for instant rollback.
8. For libraries with a big diff, use the release's deprecation warnings: run the app with warnings visible (`node --trace-deprecation`) and fix them while still on the old major when possible.
9. Never combine a framework major with a database, ORM or auth major in one release.

### Runtime and LTS (Node.js)
1. Production runs only Active LTS or Maintenance LTS lines; Current and odd/alpha lines are for testing.
2. Check the official schedule at `github.com/nodejs/release` before choosing. At the time of writing: 22.x end of life 2027-04-30, 24.x 2028-04-30, 26.x 2029-04-30 (dates are subject to change; confirm before relying on them).
3. Node.js 27 onward changes the model: one major per year, each with about six months of alpha, six of Current, then LTS (about 30 months); the even/odd rule no longer applies.
4. Move to the next LTS within 6 months of it entering Active LTS, and never run a line past its end of life. Put the EOL date of your current runtime in the repo as a calendar reminder or a ticket.
5. Apply the same rule to Python, the JDK, PostgreSQL and base images: each has a published support window; record it in the inventory.
6. Test the app on the next LTS in CI as an extra matrix job before the switch.

### Vulnerability triage
1. Scan on every PR and on a schedule: `npm audit` (needs a lockfile; `--audit-level=high` sets the exit-code threshold without filtering the report; `--omit=dev` for production-only), plus OSV-Scanner (`osv-scanner scan source -r .`, or `--lockfile=package-lock.json`) as a second database.
2. Use `npm audit signatures` to verify registry signatures and provenance of installed packages when the registry supports it.
3. For each finding record: package and version, how it is reached (direct or transitive, via which parent), severity (CVSS), fixed version, dev-only or production, and exposure.
4. Check **reachability**: is the vulnerable function called by our code or only present in the tree? OSV-Scanner call analysis (Go by default, experimental for Rust) marks unexecuted vulnerabilities; for npm, read the advisory and search the code for the affected API. Unreachable is not "ignore forever": record the reason and a review date.
5. Add exploitation signals: listed in CISA's Known Exploited Vulnerabilities catalog (exploited in the wild: fix first) and a high EPSS probability (daily score of how likely exploitation is within 30 days). Combine with CVSS, never use any one alone.
6. Default response times, adjustable by the user: critical or known-exploited and reachable: 48 hours; high and reachable: 7 days; medium: next scheduled cycle (30 days); low or unreachable dev-only: with the next routine update.
7. Fix order: update the direct parent that pulls the fixed child; otherwise add an `overrides` (npm) or `resolutions` (yarn) entry with a comment and a removal ticket; otherwise replace the package; otherwise mitigate and document.
8. `npm audit fix` applies compatible updates; `--force` allows major bumps, so never use `--force` blindly: it is a major upgrade and follows the procedure above. Preview with `--dry-run`.
9. Dependabot security updates open PRs for alerts that have a patch; to control which alerts get PRs, use auto-triage rules.
10. Keep an exceptions file (package, advisory, reason, owner, expiry date); CI fails when an exception expires.

### Unused and duplicate dependencies
1. Run a dependency checker (Knip finds unused dependencies, exports and files in JS/TS; it is configured by plugins per tool) in CI in report mode first.
2. Verify each finding by hand before deleting: dynamic imports, config-only usage, CLI tools in scripts and peer requirements cause false positives.
3. Remove in a separate PR from upgrades; run the full test suite and a production build.
4. Replace tiny packages with platform features when trivial (`structuredClone`, `fetch`, `node:test`, `Intl`), after checking the minimum runtime.
5. Detect duplicates of the same package at different majors (`npm ls <pkg>`, `npm dedupe`) and align them.

### Licenses
1. Decide an allowlist of SPDX identifiers with the user (typically MIT, Apache-2.0, BSD-2-Clause, BSD-3-Clause, ISC), and a review list for others (LGPL, MPL, GPL, AGPL, SSPL, "unknown", "UNLICENSED").
2. Scan in CI: for example `osv-scanner --licenses="MIT,Apache-2.0,BSD-3-Clause,ISC" <path>` reports violations against the allowlist. Check transitive and production dependencies, not only direct ones.
3. Escalate copyleft or unknown licenses to a human with legal responsibility; this department does not give legal opinions.
4. Re-check on every new dependency and on upgrades, since licenses can change between versions.
5. Keep a generated third-party notices file when distributing software.

### Deprecation handling
1. Treat `npm deprecate` messages shown at install, runtime deprecation warnings and archived repositories as backlog items with an owner and a date.
2. For a deprecated dependency, find the official successor in its README or deprecation message; if none, decide: replace, fork (rare), or isolate behind an interface.
3. Use `npm view <pkg> deprecated time` to see deprecation and release dates; flag packages with no release in 24 months and a single maintainer.
4. Do not add a package that is already deprecated, archived or has unresolved critical advisories.
5. Vendor-supplied deprecations of your own APIs (framework features flagged for removal) are fixed during the previous major, not at the next upgrade.

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Exactly one lockfile is committed and used by CI | list lockfiles; read CI install step | high |
| 2 | CI and Docker install with `npm ci` (or equivalent frozen install) | grep workflows and Dockerfile | high |
| 3 | Runtime version declared (`engines`, `.nvmrc`, Dockerfile) and consistent | compare the three files | medium |
| 4 | Runtime is on a supported LTS line, with EOL date recorded | check version against nodejs/release schedule | critical if EOL, high if EOL < 6 months |
| 5 | A known-exploited or critical reachable vulnerability is open | `npm audit --omit=dev`, `osv-scanner`, check KEV | critical |
| 6 | Audit runs in CI on PRs and on schedule | read workflows | high |
| 7 | High advisories have owner and date; exceptions file with expiry exists | read exceptions file | medium |
| 8 | Dependabot or Renovate is configured, one bot only | read `.github/dependabot.yml` / `renovate.json` | high |
| 9 | Updates are grouped, scheduled and limited (PR cap) | read bot config | medium |
| 10 | Cooldown / minimumReleaseAge is set for version updates | read bot config | low |
| 11 | Majors are never automerged; automerge only for tested low-risk updates | read automerge rules | high |
| 12 | Bot PRs require green CI under branch protection | read branch rules | high |
| 13 | Dependencies behind by a major: count and age | `npm outdated`; compare majors | medium (high if framework is 2+ majors behind) |
| 14 | Test coverage or smoke tests exist for the main flows before upgrades | read test setup; coverage report | high |
| 15 | GitHub Actions and Docker base images are pinned (SHA / digest) | grep `uses:` and `FROM` | medium |
| 16 | Unused dependencies are checked and removed | run Knip in report mode | low |
| 17 | License allowlist is defined and enforced | read CI license step | medium (high for distributed software) |
| 18 | No deprecated or archived package in production dependencies | `npm ls`, `npm view` deprecated | medium |
| 19 | `overrides`/`resolutions` are commented with a removal ticket | read package.json | low |
| 20 | Policy document with cadence, reviewers and SLA exists | find `docs/dependencies.md` or similar | low |
| 21 | Install scripts of dependencies are reviewed or restricted | read `.npmrc` (`ignore-scripts`) and lockfile diffs | medium |

## Plan: what this department delivers
- **foundation:** committed lockfile and frozen installs in CI; declared runtime on a supported LTS; `npm audit` and OSV in CI; Dependabot or Renovate with grouping, schedule, cooldown and PR cap; security updates on; written policy with SLAs.
- **mvp:** baseline tests that make upgrades safe; license allowlist enforced; unused-dependency report; pinned Actions and base images; upgrade runbook; exceptions file.
- **growth:** scheduled major-upgrade windows (quarterly) with codemods; runtime LTS migration rehearsed in a CI matrix; SBOM generation; provenance verification (`npm audit signatures`); metrics (age of dependencies, time to fix criticals).
- **Decisions the user usually makes:** Dependabot (simplest on GitHub) vs Renovate (more control: recommend Renovate if several ecosystems or monorepo, else Dependabot); exact pinning vs ranges (recommend pinned direct dependencies for applications); vulnerability SLAs; automerge scope; license allowlist; upgrade cadence (recommend weekly minor/patch, quarterly majors).
- **Dependencies:** testing skills (the safety net), CI/CD skills (jobs, branch protection), `lgpd`, `segredos-config` (advisory handling, supply chain), `containers-ambientes`, `backup-recuperacao` (base images, rollback), `diretor` (profile).

## Anti-patterns
- `npm update` or `npm audit fix --force` on main without review: use bot PRs or branches with tests.
- Skipping several majors in one jump: step through each major.
- Ignoring all low-severity alerts forever: keep an exception with expiry.
- Treating a CVSS number as the priority: add reachability, KEV and EPSS.
- Letting the lockfile drift (`npm install` in CI): use `npm ci`.
- Floating `latest` tags for Docker images and Actions: pin tags with digest or commit SHA.
- Green automerge of `0.x` packages: they may break in any release.
- One giant "update everything" PR: group by risk and ecosystem.
- Copy-pasting an `overrides` entry and forgetting it: comment it and add a removal ticket.

## Handoffs
- Testing skills: regression suite and smoke tests required before major upgrades.
- CI/CD skills: audit, license and update jobs; required checks; runtime matrix.
- `lgpd`, `segredos-config`: advisory decisions, supply-chain controls, incident response for exploited CVEs.
- `containers-ambientes`, `backup-recuperacao`: base image and OS updates, staging rollout, rollback.
- `diretor`: receives the Review Report or Department Plan.

## Sources
- [Semantic Versioning 2.0.0](https://semver.org/) — meaning of MAJOR/MINOR/PATCH, `0.y.z`, pre-release precedence.
- [Node.js: previous releases](https://nodejs.org/en/about/previous-releases) — release phases, production on LTS only, annual cadence from Node.js 27.
- [nodejs/release schedule](https://github.com/nodejs/release#release-schedule) — LTS start, maintenance and end-of-life dates, 12 + 18 month phases.
- [npm audit](https://docs.npmjs.com/cli/v10/commands/npm-audit) — `--audit-level`, `--omit=dev`, `audit fix`, `--force`, `audit signatures`.
- [npm ci](https://docs.npmjs.com/cli/v10/commands/npm-ci) — frozen lockfile install behaviour.
- [npm outdated](https://docs.npmjs.com/cli/v10/commands/npm-outdated) — current, wanted, latest.
- [npm deprecate](https://docs.npmjs.com/cli/v10/commands/npm-deprecate) — deprecating versions and warnings at install.
- [Dependabot options reference](https://docs.github.com/en/code-security/dependabot/working-with-dependabot/dependabot-options-reference) — `groups`, `schedule`, `cooldown`, `open-pull-requests-limit`, `versioning-strategy`, `ignore`.
- [About Dependabot security updates](https://docs.github.com/en/code-security/dependabot/dependabot-security-updates/about-dependabot-security-updates) — alerts vs security vs version updates, auto-triage rules.
- [Renovate configuration options](https://docs.renovatebot.com/configuration-options/) — `schedule`, `timezone`, `groupName`, `matchUpdateTypes`, `minimumReleaseAge`, `prConcurrentLimit`, `lockFileMaintenance`, `automerge`, `rangeStrategy`.
- [Renovate preset configs](https://docs.renovatebot.com/presets-config/) — what `config:recommended` includes.
- [Renovate: dependency pinning](https://docs.renovatebot.com/dependency-pinning/) — pin apps, ranges for libraries, lockfile role.
- [OSV](https://google.github.io/osv.dev/) — database and API.
- [OSV-Scanner: scan source](https://google.github.io/osv-scanner/usage/scan-source/) — lockfile scanning, call analysis, ignores.
- [OSV-Scanner: license scanning](https://google.github.io/osv-scanner/usage/license-scanning/) — `--licenses` with an SPDX allowlist.
- [FIRST EPSS](https://www.first.org/epss/) — exploit prediction score.
- [Knip](https://knip.dev/) — unused dependencies, exports and files.
- [Next.js codemods](https://nextjs.org/docs/app/guides/upgrading/codemods) — `@next/codemod upgrade`, `--dry`, `--print`.
