---
name: migracoes-banco
description: Plans and reviews safe, reversible, zero-downtime database migrations - expand/contract, never rename or drop in one step, batched backfills, lock_timeout and statement_timeout, CREATE INDEX CONCURRENTLY, adding NOT NULL and foreign keys safely, migration review checklist, seeds vs fixtures, migration tests in CI on a clean database, rollback plans and production confirmation. PostgreSQL first, Prisma Migrate examples, principles valid for any stack. Use before changing a schema that already holds data. Triggers - migração, migration, alterar tabela, renomear coluna, adicionar coluna, backfill, zero downtime, rollback, prisma migrate, índice concorrente, seed. Not for - designing the schema itself (modelar-banco), backups and restore (backup-recuperacao).
license: MIT
metadata:
  department: arquitetura-dados
  argument-hint: "[review|plan] <migration file, schema change or repo path>"
  forja-version: "0.1.0"
---

# Database Migrations

This department owns how a schema change reaches a database that already has data and users. The outcome it guarantees: every change is small, reviewed, tested on a clean database, compatible with the code version running before and after the deploy, holds locks only for milliseconds, and has a documented way back.

## When to use
- Adding, changing, renaming or dropping tables, columns, indexes or constraints.
- Backfilling or transforming existing data.
- Setting up migration tooling, CI checks or seed strategy.
- Reviewing a migration pull request.

**Not for:** deciding what the schema should look like (`modelar-banco`); the deploy pipeline itself; backup and restore drills (`backup-recuperacao`).

## Modes
- **build** — writes the migration(s) as a sequence of safe steps, the backfill script, the rollback notes and the CI check
- **review** — audits migrations and migration practice in an existing system; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of migrations for a new project; output follows the Department Plan in the same contract

## Core principles
1. Old code and new code run at the same time during a deploy, so every migration must work with both versions of the application.
2. Break risky changes into several small deploys (expand, migrate, contract) instead of one clever step.
3. A migration that waits for a lock is an outage: queued DDL blocks every later query on the table. Fail fast and retry.
4. Roll forward is the normal recovery; a rollback plan still has to exist and be written before running.
5. Production data is not a test fixture: anything that deletes, rewrites or locks real data is shown to the user and confirmed first.

## Workflow (build)
1. Read the Project Profile (engine and version, ORM, hosting, pooler, table sizes, deploy method). Ask only what is missing; table sizes matter, so ask for row counts of the affected tables.
2. Classify the change using the Rules (additive, destructive, rewriting, locking). Result: a list of steps, each tagged safe or risky.
3. Write the expand migration(s): additive and backward compatible.
4. Write the application change that dual-writes or reads both shapes, if data moves.
5. Write the backfill as a separate, resumable, batched job (not inside the schema migration).
6. Write the contract migration (drop old column/table, add final constraint) to ship in a later release.
7. For each migration add: lock/timeout settings, the down or roll-forward note, and how it was tested.
8. Run it on a clean database and on a copy with realistic volume; run the CI migration test.
9. Show the user the exact SQL, the affected tables with sizes, the expected lock level and the rollback plan; wait for explicit confirmation before touching production.
10. After running, verify (row counts, `\d`, invalid indexes, query plans, error rate) and record the result in the pull request.

## Rules

### Expand and contract
1. Never rename or drop a column, table or type in the same release that stops using it. Sequence: expand (add new) -> deploy code that writes both and reads old -> backfill -> deploy code that reads new -> stop writing old -> contract (drop old) in a later release.
2. Never change a column type in place on a large table (it rewrites the table under an ACCESS EXCLUSIVE lock). Add a new column, dual-write, backfill, switch reads, drop the old one.
3. Remove a column in two steps: first deploy code that no longer reads or writes it (and tells the ORM to ignore it), then drop it in a later migration.
4. Prisma generates DROP + ADD for a renamed field, which destroys data: always generate with `prisma migrate dev --create-only`, read the SQL, and replace it with the expand/contract steps (or at minimum `RENAME COLUMN` when the app is stopped or compatible).
5. New required fields: add nullable (or with a constant default), backfill, then enforce NOT NULL (see below). Never add a required column without a default to a table with rows.

### Locks and timeouts
6. Know the lock before running: most `ALTER TABLE` forms take ACCESS EXCLUSIVE, which blocks even SELECT; waiting for it also blocks every query queued behind it.
7. At the top of every DDL migration set `SET lock_timeout = '5s'` (2-10 s is typical; pick it below the app's own query timeout) and retry on failure at a quiet moment; never let DDL wait indefinitely.
8. Set `statement_timeout` high or off only for the migration role or session (`SET statement_timeout = 0` inside the migration), never globally in `postgresql.conf`; keep a low `statement_timeout` for the application role. Set `idle_in_transaction_session_timeout` for the application role so a forgotten transaction cannot hold up DDL.
9. Keep DDL transactions short and one risky statement per migration; do not mix a data backfill and a lock-taking DDL in the same transaction.
10. Create at most one foreign key per transaction so you do not lock several tables at once.

### Indexes
11. Create indexes on populated tables with `CREATE INDEX CONCURRENTLY` (it avoids blocking writes, takes two scans and cannot run inside a transaction block); drop with `DROP INDEX CONCURRENTLY`.
12. In Prisma, edit the generated `migration.sql` (or use a hand-written migration) to add `CONCURRENTLY`, and keep that statement alone in its file, because the migration runs in a transaction block unless your tool disables it.
13. After a concurrent build, check for failure: an `INVALID` index remains (`\d table` shows INVALID, or `pg_index.indisvalid = false`). Drop it and rebuild; an invalid index still costs write overhead.
14. For unique indexes, check duplicates first (`SELECT col, count(*) ... HAVING count(*) > 1`); a failed concurrent unique build can leave an invalid index that still enforces uniqueness.
15. On partitioned tables, build per partition concurrently and then the parent index non-concurrently.

### Constraints
16. NOT NULL on an existing column: add `CHECK (col IS NOT NULL) NOT VALID`, run `VALIDATE CONSTRAINT` (lighter lock, no blocking of writes), then `ALTER COLUMN SET NOT NULL` (PostgreSQL skips the scan because a valid CHECK proves it), then drop the CHECK.
17. Foreign key on a populated table: `ADD CONSTRAINT ... FOREIGN KEY ... NOT VALID`, then `VALIDATE CONSTRAINT` in a separate migration; index the referencing column first (concurrently).
18. CHECK and UNIQUE on a populated table follow the same NOT VALID/VALIDATE or build-index-first pattern (`ADD CONSTRAINT ... UNIQUE USING INDEX`).
19. Adding a column with a constant (non-volatile) DEFAULT is fast on modern PostgreSQL (11+); a volatile default (`clock_timestamp()`, `gen_random_uuid()` as a default on an existing column), a stored generated column or an identity column rewrites the whole table: avoid them on big tables and backfill instead.

### Backfills
20. Run backfills as a separate resumable job, outside the schema transaction, in batches (start with 1,000-10,000 rows by primary key range, each batch its own short transaction, 50-500 ms pause, tunable), and keep each query under about 1 second.
21. Make the backfill idempotent (`WHERE new_col IS NULL`), log progress, allow pause/resume, and watch replication lag, CPU and lock waits while it runs; stop on alert.
22. Never run one `UPDATE table SET ...` over millions of rows: it creates one huge transaction, bloats the table and may stall replicas.
23. Verify the backfill with a count query (rows still NULL = 0) before the contract step, and keep the dual-write until verified.

### Reversibility and recovery
24. Every migration has a documented reverse: either a `down` script or a "roll forward" note stating the corrective migration. Destructive steps (drop column/table) are irreversible, so take a backup/snapshot first and ship them separately, after the code stopped using the object.
25. Prefer roll-forward in production (a new migration that fixes the problem) over running `down`; test the `down` only in development and CI.
26. Before any destructive production migration confirm that a recent restorable backup exists (see `backup-recuperacao`) and record its timestamp in the pull request.
27. Never edit a migration that already ran in any shared environment; add a new one. Prisma warns when applied migrations were modified.

### Tooling and environments
28. In production apply migrations with a non-interactive command in the pipeline (`prisma migrate deploy`, not `migrate dev`, which can reset data and needs a shadow database). Run it once per deploy, before the new application version starts, from a single job to avoid concurrent runners (Prisma takes an advisory lock with a 10 s timeout).
29. Use a separate database role for migrations (owner of objects) and a restricted role for the application (no DDL, no BYPASSRLS).
30. If a pooler (PgBouncer) is in transaction mode, run migrations over a direct connection; session-level settings and advisory locks do not survive pooling.
31. Keep migration files in version control, ordered, one concern per file, with a descriptive name (`20260301_add_appointments_status_check`).

### Seeds, fixtures and tests
32. Separate three things: reference data required in every environment (specialties, roles, plans) goes in an idempotent seed that runs with the migrations (`INSERT ... ON CONFLICT DO NOTHING`); development sample data goes in a dev-only seed; test data goes in fixtures/factories created by the test itself.
33. Never put personal or real patient data in seeds or fixtures; generate fake data (valid-format fake CPFs).
34. CI must build a clean database from zero by applying all migrations in order and then fail if the resulting schema differs from the ORM schema (`prisma migrate diff --from-migrations ... --to-schema-datamodel ... --exit-code`, or your tool's drift check).
35. CI should also apply the new migration on a database loaded with realistic volume (anonymized snapshot or generated rows) and report duration and lock waits; fail above a budget (for example 3 minutes for a regular migration).
36. Add a static linter for unsafe operations (`squawk` for PostgreSQL SQL, or `strong_migrations` in Rails) to the pull-request checks.

### Production confirmation
37. Before running on production show: the exact SQL, tables and row counts, lock level, expected duration, rollback plan, backup timestamp. Then ask for an explicit "go". Never run a destructive or long-locking migration automatically on merge without that approval step (use a protected environment or manual approval in the pipeline).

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

## Anti-patterns
- `prisma migrate dev` or `db push` against production; use `migrate deploy`.
- One big migration that renames, backfills and adds constraints; split into expand, backfill and contract.
- `UPDATE` of the whole table inside the migration; use a batched job.
- Adding an index without CONCURRENTLY "because the table is small today"; the habit is what matters.
- Editing an old migration to "fix" it; add a new one.
- Testing only on an empty database; also test on realistic volume.
- Relying on `down` migrations in production; plan roll-forward and backups.
- Letting the ORM auto-sync schema at application start.

## Handoffs
- From `modelar-banco`: the target schema and constraints.
- To the CI pipeline (`github`, if the catalog has it): migration job, clean-database test, approval gate for destructive changes.
- To `backup-recuperacao`: snapshot before destructive migrations.
- To `multi-tenant`: running a migration across schema-per-tenant or database-per-tenant fleets.
- To `dados-teste`: seeds and fixtures without real data.

## Sources
- [strong_migrations README](https://raw.githubusercontent.com/ankane/strong_migrations/master/README.md) — catalogue of unsafe operations and their safe alternatives (concurrent indexes, NOT NULL via check constraint, NOT VALID foreign keys, batched backfills, timeouts).
- [PostgreSQL docs: CREATE INDEX](https://www.postgresql.org/docs/current/sql-createindex.html) — CONCURRENTLY behaviour, two scans, no transaction block, INVALID index on failure.
- [PostgreSQL docs: ALTER TABLE](https://www.postgresql.org/docs/current/sql-altertable.html) — NOT VALID/VALIDATE lock levels, SET NOT NULL scan skip, ADD COLUMN default rewrite rules, type change rewrite.
- [PostgreSQL docs: Explicit locking](https://www.postgresql.org/docs/current/explicit-locking.html) — ACCESS EXCLUSIVE conflicts and statements that take it.
- [PostgreSQL docs: Client connection defaults](https://www.postgresql.org/docs/current/runtime-config-client.html) — lock_timeout, statement_timeout, idle_in_transaction_session_timeout and the advice to set them per role or session.
- [Stripe: Online migrations at scale](https://stripe.com/blog/online-migrations) — four-step dual-write pattern and incremental change.
- [GitLab: Migration style guide](https://docs.gitlab.com/ee/development/migration_style_guide.html) — no-downtime rule, concurrent indexes, batched background migrations, lock retries, timing budgets, reversibility, one foreign key per transaction.
- [Prisma docs: Development and production workflows](https://www.prisma.io/docs/orm/prisma-migrate/workflows/development-and-production) — migrate dev vs deploy, shadow database, advisory lock.
- [Prisma docs: Customizing migrations](https://www.prisma.io/docs/orm/prisma-migrate/workflows/customizing-migrations) — `--create-only`, rename generates drop+add, expand and contract advice.
