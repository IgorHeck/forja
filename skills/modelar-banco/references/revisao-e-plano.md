# Database Modeling — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Every relationship is a declared FK | Compare `*_id` columns with constraints in schema/DDL (`\d table`) | high |
| 2 | Every FK column has an index | Query `pg_constraint` vs `pg_index`, or scan Prisma models for `@@index` on relation scalars | high |
| 3 | ON DELETE is explicit and justified; no unintended CASCADE on regulated data | Read FK definitions; list cascades from tenant/patient parents | critical if cascade can delete clinical or financial records, otherwise medium |
| 4 | Money is not `float`/`double`/`money` | Grep types of columns named price, amount, total, fee | high |
| 5 | All instants use `timestamptz` | Grep `timestamp without time zone`, Prisma `DateTime` without `@db.Timestamptz` | medium |
| 6 | Primary key strategy is consistent and sized for growth (no `serial`/int4 on large tables) | List PK types per table | medium |
| 7 | Business identifiers (CPF, e-mail, invoice no.) are UNIQUE where required | Check unique constraints against the rules | high |
| 8 | NOT NULL is the default; nullable columns are justified | Count nullable columns per table, sample reasons | low |
| 9 | CHECK constraints encode obvious domain rules (non-negative amounts, date order) | Grep CHECK constraints; read business rules | medium |
| 10 | Unique rules with soft delete use partial unique indexes | If `deleted_at` exists, inspect unique indexes | high |
| 11 | Soft delete is justified and filtered by default | Inspect data layer for default scope | medium |
| 12 | Enums vs lookup tables fit how often values change | List enums; check whether business users edit the values | low |
| 13 | JSONB columns hold only schemaless data; none filtered routinely | Grep queries on `->`/`->>` and JSONB columns | medium |
| 14 | `created_at`/`updated_at` exist and `updated_at` is maintained | Inspect DDL; test a raw UPDATE | low |
| 15 | Audit trail exists for sensitive entities and the app role cannot rewrite it | Check audit table grants | high |
| 16 | Naming is consistent (snake_case, plural, `_id`, `_at`) and constraints are named | Read schema | low |
| 17 | Composite indexes follow equality-then-range order and no redundant prefixes | Read index definitions against query patterns | low |
| 18 | No unused or duplicate indexes | `pg_stat_user_indexes` (idx_scan = 0), duplicate definitions | low |
| 19 | Cross-scope links are impossible (composite FK when tenant/clinic scope applies) | Read FKs on child tables of scoped parents | high |
| 20 | Retention rules for regulated data are respected by delete paths | Search delete/purge code and jobs on clinical tables | critical |
| 21 | Schema is documented (decision log or ER diagram) | Look for docs next to the schema | low |

## Plan: what this department delivers
- **foundation:** entity list and ER diagram; key strategy decision; naming convention; DDL/Prisma schema for core entities with FKs, constraints and FK indexes; audit columns; delete policy table (one row per FK).
- **mvp:** indexes for the first real query patterns validated with `EXPLAIN`; lookup tables seeded; audit table for sensitive entities; a CHECK/UNIQUE review before launch.
- **growth:** index usage review, partitioning or archival decision for the largest tables, materialized views for reports, JSONB-to-column promotions.

Decisions the user usually has to make: UUIDv7 vs bigint keys (recommend UUIDv7 on PostgreSQL 18+, otherwise bigint identity plus a public UUID column); money representation (recommend integer cents plus currency); soft delete vs history table; native enum vs lookup. Depends on `multi-tenant` (scope columns and composite FKs), `migracoes-banco` (how the schema reaches production), `lgpd` (retention and deletion) and `trilha-auditoria` (audit tables).
