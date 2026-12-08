---
name: lancar
description: "Release and deploy readiness - pre-launch checklist, migration order (expand, deploy, migrate, contract), rollback plan with triggers decided before deploying, smoke tests, rolling/canary/blue-green basics, post-deploy watch, release notes handoff to notas-cliente and maintenance-window communication for Brazilian public-sector and clinic customers. Always shows the plan and asks confirmation before anything touches production. Use before shipping to production or planning a launch. Triggers: lançar, subir para produção, deploy, checklist de lançamento, plano de rollback, janela de manutenção, smoke test, canary, blue-green, go-live, ship to production, release checklist, rollback plan, maintenance window. Not for: CI workflows (github), writing the migration itself (migracoes-banco), customer-facing release text (notas-cliente)."
license: MIT
metadata:
  department: infra-operacao
  argument-hint: "[review|plan] <release, diff, tag or environment>"
  forja-version: "0.2.0"
---

# Launch and Deploy Readiness

This department owns the gap between "merged" and "running safely for real users". The outcome it guarantees: every release has a written plan (order of steps, rollback trigger, smoke tests, who is told what and when), and nothing touches production until the user has seen that plan and said yes.

## When to use
- Before the first production launch of a product, or any release that carries risk (schema change, auth, billing, data migration, big UI change).
- Preparing a deploy that includes a database migration or removes/renames an endpoint, a queue job or a column.
- Planning a maintenance window or a staged rollout (rolling, canary, blue-green).
- Writing the rollback plan or the post-deploy watch list.

**Not for:** building CI/CD workflows, branch rules or release-please (`github`); writing or testing the migration SQL itself (`migracoes-banco`); the customer-facing "what's new" text (`notas-cliente`); handling a live outage (`incidentes`); flag implementation (`feature-flags`). Code or deploys of Betha/BFC systems belong to the separate `betha` plugin.

## Modes
- **build** — produces the release plan for one release: ordered steps, rollback plan, smoke test list, communication drafts; executes nothing in production without confirmation
- **review** — audits how an existing project ships (pipeline gates, rollback ability, migration habits, comms); output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of release for a new project; output follows the Department Plan in the same contract

## Core principles
1. Every release is reversible, observable and incremental. If you cannot say how to undo it, how you will notice it is broken and how little traffic sees it first, it is not ready.
2. Deploys are not atomic. During the rollout, old code runs against the new schema, old browsers talk to the new API and queues still hold jobs from the old version. Check the gap, not only the final state.
3. Decide the rollback trigger before deploying, with numbers, when nobody is tired or hopeful.
4. Separate deploy from release: ship code dark (flag off), then turn it on gradually.
5. Production is the user's decision. Show the exact plan and commands, wait for an explicit yes, then execute one step at a time.

## Workflow (build)
1. Read the Project Profile (hosting, database, who the customers are, their working hours, existing flags and pipeline). Do not ask what it already answers.
2. Classify the release with the risk table in `references/release-templates.md`: **routine** (copy, small fix), **standard** (feature, no schema change), **risky** (schema change, auth, billing, data migration, infra). The class decides how many steps below are mandatory.
3. List what changes: `git log <last-tag>..HEAD --oneline`, migrations added, env vars added, endpoints/queue jobs removed or renamed, dependencies, flags. Result: a change inventory.
4. Run the pre-launch checklist (Rules, "Pre-launch gates"). Every unmet gate is either fixed or recorded as an accepted risk by the user.
5. Order the migrations with the expand/contract rules. Result: a numbered sequence "migration → deploy → backfill → later cleanup", each step independently safe.
6. Write the rollback plan: what is reverted, how, how long it takes, the trigger numbers, who decides. Use the template.
7. Pick the rollout strategy (rolling, canary, blue-green, flag) and the watch metrics with thresholds.
8. Write the smoke test list (5–10 checks, each with a pass condition) and who runs it.
9. Draft communications: maintenance notice if there is downtime or risk, and the release-notes input for `notas-cliente`.
10. **Show the whole plan and ask for confirmation.** Only then execute step by step, stopping at each production-touching command to confirm again if it is destructive or irreversible.
11. After deploy: run smoke tests, watch the metrics for the agreed window, record the outcome (version, time, result, any rollback) and hand release notes to `notas-cliente`.

## Rules

### Confirmation and safety
1. Never run a production deploy, migration, data fix, DNS/certificate change, flag flip or rollback without first showing the exact command or pipeline run and receiving an explicit yes in the same conversation. Approval of the plan does not approve a different or later command.
2. Never run `prisma migrate dev`, `migrate reset`, `db push --accept-data-loss` or any drop/truncate against production. Production gets only `prisma migrate deploy` (or the equivalent applier), run by the pipeline.
3. Prefer deploys triggered from CI with a protected environment over deploys from a laptop. Prisma's own docs advise against pointing a local machine at the production `DATABASE_URL`.
4. If the plan cannot be executed as written (command fails, metric moves, step unclear), stop and ask; do not improvise a fix in production.
5. Keep secrets out of plans, logs and chat; reference them by name (`DATABASE_URL`), never by value.

### Pre-launch gates
6. Require a green pipeline on the exact commit being released: lint, types, tests, build, and the migration check (`github` owns the workflows). The release artifact (image tag or commit SHA) is the one that passed, not a rebuild.
7. Confirm production configuration exists before the code needs it: every new environment variable is set in production (names diffed against `.env.example`), third-party credentials are the production ones, and nothing points at sandbox/test services.
8. Confirm a recent, restorable backup exists before any risky release, and that the last restore test is known (`backup-recuperacao`). Note the backup time in the plan.
9. Confirm observability before launch: errors reach a tracker, a health endpoint answers, logs are searchable, and an alert exists for error rate and latency (`observabilidade`).
10. For the first production launch also confirm: HTTPS and certificate renewal, security headers, rate limit on login, no default/admin credentials, privacy policy and terms published (`documentos-legais`, `lgpd`), and a way for users to reach support.
11. Do not ship on a Friday afternoon, the day before a holiday or when the person who can roll back is unavailable, unless the user explicitly accepts the risk. For clinics, check the agenda days; for public customers, check closing dates (monthly payroll, fiscal closing, school year start).

### Migrations and release order
12. Use expand, migrate, contract for any change that old code cannot survive. Expand: add the new column/table/endpoint beside the old one (additive, nullable or defaulted). Migrate: deploy code that writes both or reads the new one, backfill in batches. Contract: remove the old thing in a later release, once nothing uses it.
13. Never put a destructive step (drop column or table, rename, type narrowing, NOT NULL on existing data) in the same release as the code change that depends on it. Dropping a table or column that running code still maps breaks the app at import or first query. Two releases, always.
14. Renames are two steps: add the new name and dual-write, then switch reads, then drop the old name later. The ORM's default drop-and-add is data loss; edit the generated migration.
15. Apply migrations before the new code starts serving, run them from the pipeline with `prisma migrate deploy`, and make them backward compatible so the old code keeps working while the new one rolls out and, after a rollback, the old code works against the new schema.
16. On PostgreSQL set a lock timeout for DDL (a few seconds, so a blocked migration fails fast instead of queueing every query behind it); build indexes on live tables with `CREATE INDEX CONCURRENTLY`, outside a transaction and with a longer timeout; add NOT NULL on large tables via a `CHECK ... NOT VALID` constraint, then `VALIDATE CONSTRAINT`, then set NOT NULL. Backfill in small batches with pauses, never one giant UPDATE.
17. Keep migration-only releases separate from feature code when the migration is risky. A reviewer must be able to judge each on its own.
18. Background jobs and queues: renaming a job type or changing its arguments strands jobs already enqueued. Add the new job, start enqueuing it, let the old queue drain, then remove the old one. New parameters get defaults.
19. Remember clients that outlive the deploy: cached browser bundles, installed PWAs, mobile apps, API consumers. Keep the previous API version working until they have upgraded or been forced to (`api-design`).

### Rollback
20. Write the rollback plan before deploying: what returns to the previous version (image tag, release, flag), the command, the expected duration, and who decides. A rollback you have never rehearsed is a guess; rehearse it in staging for risky releases.
21. Define the trigger with numbers. Defaults to adjust per project: roll back if the error rate exceeds 2x the baseline, p95 latency is more than 50% above baseline, a smoke test fails on a critical flow (login, scheduling, saving a record, payment), data integrity is in doubt, or a security issue is found. Hold and investigate between 10% and 100% above baseline.
22. Treat database migrations as roll-forward. Because migrations were expand-only (Rule 12), the rollback is a redeploy of the old code. Restoring a backup is a last resort that loses data written since; it needs the user's explicit decision.
23. A feature behind a flag rolls back by turning the flag off (`feature-flags`), which is faster than redeploying. Keep the flag until the feature is stable, then remove it.
24. After any rollback, freeze further releases until the cause is understood and a note is written (`incidentes` if users were affected).

### Rollout strategies
25. Pick the simplest strategy that fits the risk. **Rolling** (replace instances gradually) is the default; it needs backward-compatible changes because two versions run together. **Blue-green** (two identical environments, switch traffic) gives an instant switch-back but needs double capacity and care with database writes made after the switch. **Canary** (a small share of traffic or users first, e.g. 5%, then 25%, 50%, 100%) catches problems with real traffic but needs traffic splitting and metrics per version.
26. For a small team on a single server or a PaaS, the practical default is: deploy dark behind a flag, enable for the team, then for a few friendly clinics or a pilot unit of the customer, then everyone. Each step has a watch window (at least one full working day for step two).
27. Blue-green and canary do not remove the need for expand/contract: both versions share the same database.
28. Compare the new version against the baseline from the previous equivalent period, not against zero.

### Smoke tests and post-deploy watch
29. Define 5–10 smoke tests per product that exercise the critical path end to end on production with a dedicated test account or tenant: health endpoint, login, load the main screen, create and read back one core record (for a clinic: create an appointment and cancel it), a background job runs, email/notification test goes out, payment in test mode where available. Each has a pass condition.
30. Smoke tests must not create real customer data, send messages to real people or charge real money. Use a marked test tenant and clean it up.
31. Watch for the agreed window after deploy (default: 30 minutes active watching, then 24 hours with alerts) on error rate, p95 latency, queue depth, failed jobs, database CPU/connections and the business metric that matters (appointments created, logins).
32. Record each release: version, commit, time, who deployed, migrations applied, smoke result, watch result, rollback if any. This feeds the release notes and the next retrospective.

### Communication (Brazilian public-sector and clinic customers)
33. Announce planned downtime or risky changes in advance and in writing to the customer's named contact. Default lead time: 48–72 hours for downtime, 7 days for something that changes how staff work. These are conventions, not law; if a contract or SLA defines windows or notice, the contract wins (read it first).
34. Schedule maintenance outside the customer's working hours: for clinics, outside consultation hours and not on busy agenda days (early Sunday morning is a common default, confirm with the customer); for public bodies, outside office hours and away from closing dates. State the time in local time with the zone (America/Sao_Paulo) and the expected duration plus the worst case.
35. Use the template in `references/release-templates.md`: what happens, when, what the user will notice, what they should do (save work, finish consultations), who to call, and how they will be told it is over. Use plain Portuguese, no jargon, and one named contact.
36. Send a "finished" message (or update the status page) when the work ends, and a prompt correction if the window is extended. Silence during an overrun is what customers remember.
37. For public-sector customers, keep the written notice (e-mail or official letter) with date and recipient as evidence of compliance with the contract; ask the user whether the customer requires a formal channel.
38. If a release changes how personal or health data is handled, or an incident exposed data, stop and involve `lgpd`; whether and when the regulator and data subjects must be notified is a legal decision. Open question: confirm the notification deadline with counsel and the ANPD's current guidance.
39. Hand release notes to `notas-cliente` as input (the list of user-visible changes, grouped New / Improved / Fixed, plus anything staff must relearn). Do not write marketing copy here.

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

## Anti-patterns
- Deploying and migrating in one irreversible step; split into expand, deploy and contract releases.
- "We can always restore the backup" as the rollback plan; plan a redeploy and flags first.
- Smoke testing by clicking around with no list; write the list once and reuse it.
- Rolling back on a feeling, or never rolling back on a bad number; decide thresholds beforehand.
- Telling the customer nothing until it breaks; a one-paragraph notice in advance costs less than one angry call.
- Announcing downtime at the customer's busiest hour, or in English jargon ("zero-downtime migration"); use plain Portuguese and local time.
- Testing the release only on a developer machine; use a staging copy that matches production.
- Deploying from a laptop with the production `DATABASE_URL` in the shell; use the pipeline.

## Handoffs
- To `github`: the CI, environment-protection and release-please setup the plan relies on.
- To `migracoes-banco`: any migration that is not plainly additive; it owns how the SQL is written and tested.
- To `feature-flags`: dark launch, gradual rollout and the kill switch.
- To `notas-cliente`: the list of user-visible changes of the release.
- To `incidentes`: any failed release that affects users, and the rollback review.
- From `observabilidade` and `backup-recuperacao`: the metrics, alerts and restore evidence the gates need.
- To `lgpd`: releases that change personal-data handling.
- To `documentar`: runbook and decision updates caused by the release.

## Sources
- [Martin Fowler: BlueGreenDeployment](https://martinfowler.com/bliki/BlueGreenDeployment.html) — blue-green switch, rollback, and decoupling schema changes from application releases.
- [Martin Fowler: ParallelChange](https://martinfowler.com/bliki/ParallelChange.html) — expand, migrate, contract phases.
- [Prisma docs: deploy database changes with Prisma Migrate](https://www.prisma.io/docs/orm/prisma-client/deployment/deploy-database-changes-with-prisma-migrate) — `migrate deploy` in CI/CD, not from a local machine against production.
- [GitHub docs: managing environments for deployment](https://docs.github.com/en/actions/managing-workflow-runs-and-deployments/managing-deployments/managing-environments-for-deployment) — required reviewers, wait timer, deployment branches; plan limits for private repositories.
- Adapted with attribution (MIT): `shipping-and-launch` from addyosmani/agent-skills (pre-launch checklist structure, staged rollout, advance/hold/roll-back thresholds), `deployment-patterns` from affaan-m/ECC (rolling, blue-green, canary), `ship-safety` and ADR-0006 references from polarsource/polar (schema-ahead-of-code, blocking DDL, jobs in flight). All paraphrased and merged.
