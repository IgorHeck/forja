# Dependency Updates — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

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
