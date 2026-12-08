# Launch and Deploy Readiness — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Production deploy runs from CI with a protected environment, not from a laptop | Read deploy workflow/config; look for manual approval or required reviewers | high |
| 2 | Release artifact is the one that passed CI (same SHA or image tag) | Compare deploy step inputs with CI build outputs | high |
| 3 | Migrations are applied by the pipeline with `migrate deploy`, never `migrate dev`/`reset` | Grep pipeline and docs for prisma commands | critical |
| 4 | Destructive schema changes ship in a later release than the code change | Read recent migrations against the commits that use them | high |
| 5 | Backups exist, are recent, and a restore was tested | Ask for last backup time and last restore test | critical |
| 6 | A written rollback plan with numeric triggers exists for the last risky release | Look in release notes, runbooks or PR description | high |
| 7 | Rollback was rehearsed or is a single documented command | Run it in staging or read the runbook | medium |
| 8 | Health endpoint, error tracking and alerts exist for production | Check endpoint, tracker project and alert rules | high |
| 9 | Smoke test list exists and runs after each deploy (manual or automatic) | Look for the list and the last execution record | medium |
| 10 | New env vars and credentials are set in production before code needs them | Diff `.env.example` against production config names | high |
| 11 | Risky features ship behind a flag with an owner and removal date | Search flags (`feature-flags`) | medium |
| 12 | Background job renames/signature changes follow add-drain-remove | Read diffs touching job names | high |
| 13 | Maintenance notices follow the agreed lead time and channel, with local-time window | Look for the last notice sent to a customer | medium |
| 14 | Release records are kept (version, time, result, rollback) | Look for a release log or GitHub Releases | low |
| 15 | Releases avoid risky days and closing dates, or the user accepted the risk | Compare deploy timestamps with customer calendar | medium |
| 16 | Staging mirrors production (same DB engine, same migrations) | Compare environment definitions | medium |
| 17 | Release notes are handed to `notas-cliente` for each user-visible change | Look for the changelog-to-notes step | low |
| 18 | Old API clients (PWA, mobile, integrations) survive the deploy | Check API versioning and cache headers on the app shell | medium |

## Plan: what this department delivers
- **foundation:** environments (staging and production) with protected production deploy; release checklist and rollback template in `docs/`; backup plus restore test; health endpoint; error tracking; the smoke test list; maintenance-notice template in Portuguese.
- **mvp:** first launch runbook executed once in staging as a rehearsal; canary or flag-based rollout to a pilot clinic or unit; release log; post-deploy watch dashboard with the numeric thresholds; handoff to `notas-cliente`.
- **growth:** automated smoke tests after deploy; automatic rollback on threshold breach; blue-green or canary tooling; deployment frequency and failed-release rate tracked; a status page.

Decisions the user usually has to make: maintenance windows per customer (recommend Sunday early morning, confirmed in writing); rollout order (recommend the team, then one friendly pilot, then all); how much downtime is acceptable (recommend zero for routine, announced for risky); who may approve production deploys (recommend two people when the team allows). Depends on `github` (pipeline and protected environments), `containers-ambientes`, `migracoes-banco`, `feature-flags`, `observabilidade`, `backup-recuperacao`, `homologacao`.
