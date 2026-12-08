# Database Migrations — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [strong_migrations README](https://raw.githubusercontent.com/ankane/strong_migrations/master/README.md) — catalogue of unsafe operations and their safe alternatives (concurrent indexes, NOT NULL via check constraint, NOT VALID foreign keys, batched backfills, timeouts).
- [PostgreSQL docs: CREATE INDEX](https://www.postgresql.org/docs/current/sql-createindex.html) — CONCURRENTLY behaviour, two scans, no transaction block, INVALID index on failure.
- [PostgreSQL docs: ALTER TABLE](https://www.postgresql.org/docs/current/sql-altertable.html) — NOT VALID/VALIDATE lock levels, SET NOT NULL scan skip, ADD COLUMN default rewrite rules, type change rewrite.
- [PostgreSQL docs: Explicit locking](https://www.postgresql.org/docs/current/explicit-locking.html) — ACCESS EXCLUSIVE conflicts and statements that take it.
- [PostgreSQL docs: Client connection defaults](https://www.postgresql.org/docs/current/runtime-config-client.html) — lock_timeout, statement_timeout, idle_in_transaction_session_timeout and the advice to set them per role or session.
- [Stripe: Online migrations at scale](https://stripe.com/blog/online-migrations) — four-step dual-write pattern and incremental change.
- [GitLab: Migration style guide](https://docs.gitlab.com/ee/development/migration_style_guide.html) — no-downtime rule, concurrent indexes, batched background migrations, lock retries, timing budgets, reversibility, one foreign key per transaction.
- [Prisma docs: Development and production workflows](https://www.prisma.io/docs/orm/prisma-migrate/workflows/development-and-production) — migrate dev vs deploy, shadow database, advisory lock.
- [Prisma docs: Customizing migrations](https://www.prisma.io/docs/orm/prisma-migrate/workflows/customizing-migrations) — `--create-only`, rename generates drop+add, expand and contract advice.
