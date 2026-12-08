---
paths:
  - "**/*.sql"
  - "**/migrations/**"
  - "**/db/migration/**"
  - "**/prisma/schema.prisma"
  - "**/alembic/versions/**"
  - "**/changelog/**/*.xml"
  - "**/changelog/**/*.yaml"
---
# SQL, schema and migrations

> Extends `../common/coding-style.md` and `../common/performance.md`. Skills: `modelar-banco`, `migracoes-banco`, `multi-tenant`, `busca`. Reviewer agent: `revisor-banco`.

## Schema
- Names: `snake_case`, tables in the plural or singular as the project already does (be consistent), primary key `id`, foreign keys `<entidade>_id`, timestamps `criado_em`/`atualizado_em` (or `created_at`/`updated_at`) as `timestamptz` in UTC.
- Every foreign key has an index; unique constraints for natural keys (e.g. `(clinica_id, cpf)`); `NOT NULL` by default; `CHECK` constraints for simple invariants; enums as lookup tables or check constraints.
- Money as `numeric(12,2)` or integer cents; never `float`/`real`. Identifiers that leave the system as UUID (v7 preferred for index locality) when ids must not be guessable.
- Multi-tenant tables carry `tenant_id`/`clinica_id`/`entidade_id` in every row, in the composite indexes and in every query (Row Level Security in PostgreSQL when the team adopts it).
- Personal and health data: separate columns/tables you can restrict, mask or delete (LGPD); no CPF or health data in logs or in free-text columns used for search without need.

## Queries
- Parameters only (`$1`, `:id`, `?`) — never string concatenation.
- Select the columns you need (no `SELECT *` in application code); paginate (keyset `WHERE id > $1 ORDER BY id LIMIT 50` for large tables, `LIMIT/OFFSET` for small pages).
- Check `EXPLAIN (ANALYZE, BUFFERS)` for new queries on big tables; avoid functions on indexed columns in `WHERE` (or create an expression index); `ILIKE '%x%'` needs `pg_trgm` or full-text search (skill `busca`).
- Short transactions; `SELECT ... FOR UPDATE` (or optimistic `version`) for reservations and counters; consistent lock order to avoid deadlocks.

## Migrations
- One migration per change, immutable once applied anywhere shared (Flyway `V<n>__descricao.sql`, Liquibase changesets, Prisma/Alembic/EF migrations); fix forward with a new migration.
- Zero-downtime by expand and contract: add nullable column → deploy code that writes both → backfill in batches → add constraint `NOT VALID` then `VALIDATE` → switch reads → drop the old column later.
- PostgreSQL: `CREATE INDEX CONCURRENTLY` (outside a transaction) on big tables; set `lock_timeout` in migrations; no `ALTER TABLE ... ADD COLUMN ... DEFAULT volatile` rewrites on large tables.
- Destructive steps (`DROP`, `TRUNCATE`, `DELETE` of data, type narrowing) only with a backup/restore plan and explicit confirmation (`⚠ confirmar` in the task).
- Every migration tested on a copy of production-sized data when the table is large.
