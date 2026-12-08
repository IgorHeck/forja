# Database Migrations — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | No rename/drop/type change is combined with the code release that stops using it | Read the migration and the PR diff together | critical for drop of live column, otherwise high |
| 2 | Prisma-generated renames were rewritten (no DROP COLUMN + ADD COLUMN for a rename) | grep `migration.sql` for DROP COLUMN next to ADD COLUMN | critical |
| 3 | Indexes on populated tables use CONCURRENTLY, in their own migration | grep `CREATE INDEX` without CONCURRENTLY on existing tables | high |
| 4 | NOT NULL is added through CHECK NOT VALID -> VALIDATE -> SET NOT NULL | Read SQL for `SET NOT NULL` on existing columns | high |
| 5 | FKs on populated tables use NOT VALID then VALIDATE; referencing column is indexed | Read SQL | high |
| 6 | `lock_timeout` is set for DDL; no unbounded waits | grep `lock_timeout` in migration or tool config | high |
| 7 | No volatile default or type rewrite on a large table | Read ADD COLUMN/ALTER TYPE statements and table sizes | high |
| 8 | Backfills are batched, resumable and outside the DDL transaction | Read backfill code/SQL | high |
| 9 | Every migration has a down script or roll-forward note | Look for notes in file/PR | medium |
| 10 | Destructive migrations are preceded by a recorded backup | Check PR description / runbook | critical |
| 11 | Production uses `migrate deploy` (or equivalent), never `migrate dev`/`db push` | Read pipeline and package scripts | critical |
| 12 | Migrations run once per deploy from one job, before app start | Read pipeline | medium |
| 13 | Migration role differs from the application role; app cannot run DDL | Check grants/connection strings | medium |
| 14 | Migrations go through a direct connection when a transaction-mode pooler is used | Check `directUrl`/migration connection | medium |
| 15 | CI builds a clean database from all migrations and checks drift | Read CI workflow | high |
| 16 | CI measures a new migration on realistic data volume | Read CI workflow/docs | medium |
| 17 | Applied migrations were never edited | `git log --follow` on old migration files | high |
| 18 | Seeds are idempotent; reference data is separate from dev data | Run seed twice | medium |
| 19 | No real personal data in seeds, fixtures or dumps used by developers | Inspect seed files and dumps | critical |
| 20 | A linter for unsafe migrations runs on pull requests | Check CI | low |
| 21 | Failed concurrent index builds are detected (no INVALID indexes) | `SELECT indexrelid::regclass FROM pg_index WHERE NOT indisvalid` | medium |
| 22 | Production runs require explicit approval for destructive/long migrations | Read pipeline environments | high |

## Plan: what this department delivers
- **foundation:** migration tool chosen and configured (Prisma Migrate by default); separate migration and app roles; `migrate deploy` step in the pipeline before app start; CI job that builds a clean database and checks drift; idempotent reference-data seed; written migration policy (this skill's rules in short form) in the contributing guide.
- **mvp:** unsafe-migration linter in CI; template for expand/contract PRs; batched backfill helper; migration rehearsal on an anonymized copy; runbook for a failed migration and for rollback.
- **growth:** migration duration budget in CI on production-sized data; automated detection of INVALID indexes and long locks; zero-downtime change calendar for the largest tables; partition-aware migrations.

Decisions the user usually has to make: whether migrations run automatically on deploy or after manual approval (recommend automatic for additive changes and manual approval for anything destructive or locking); maintenance window or zero-downtime for the first releases (recommend zero-downtime rules from day one, because the habit is cheaper than the retrofit); how to obtain a realistic-volume test database without real patient data (recommend synthetic generation). Depends on the CI pipeline (stages and approvals), `backup-recuperacao` (pre-migration backup), `modelar-banco` (the target schema), `multi-tenant` (migrations over many schemas or databases).
