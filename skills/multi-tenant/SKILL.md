---
name: multi-tenant
description: Designs and audits tenant isolation for SaaS - shared schema with tenant_id vs schema-per-tenant vs database-per-tenant, PostgreSQL Row Level Security, tenant scope enforced in ORM and middleware, tenant in every unique index and foreign key, tenant-aware cache, queues, files and logs, tests that prove isolation, noisy neighbors, tenant export and deletion. Motivating case - healthcare SaaS for clinics. Use when a system serves several customers from one deployment. Triggers - multi-tenant, multitenancy, multi-inquilino, tenant, clínica, isolamento de dados, vazamento entre clientes, row level security, RLS, tenant_id, schema por tenant, SaaS, noisy neighbor, exportar dados do cliente. Not for - user permissions inside one tenant (autenticacao-autorizacao), schema design in general (modelar-banco), LGPD obligations (lgpd).
license: MIT
metadata:
  department: arquitetura-dados
  argument-hint: "[review|plan] <product brief or repo path>"
  forja-version: "0.1.0"
---

# Multi-Tenancy

This department owns the guarantee that one customer (tenant, for example one clinic) can never read, change, infer or slow down another customer's data. The outcome: a chosen tenancy model with a stated reason, isolation enforced in more than one layer, and automated tests that fail the build if a cross-tenant leak appears.

## When to use
- Designing a SaaS where many clinics, companies or organizations share one product.
- Adding tenant scoping to an existing single-customer system.
- Auditing a system for cross-tenant leaks or noisy neighbors.
- Defining tenant onboarding, export and offboarding.

**Not for:** roles and permissions inside a tenant (`auth`); general schema design (`modelar-banco`); legal duties under LGPD (`lgpd`); public-sector single-entity systems with no shared tenancy (not applicable).

## Modes
- **build** — produces the tenancy decision, schema changes, RLS policies, request-scoping code, tests and the offboarding procedure
- **review** — audits tenant isolation in an existing system; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of tenancy for a new project; output follows the Department Plan in the same contract

## Core principles
1. Isolation is a security property, not a feature: assume the application code will eventually forget a filter, so add a second barrier below it.
2. The tenant comes from the authenticated session, never from a request parameter, header or body the client controls.
3. Every shared resource (table, cache key, queue message, file path, log line, search index) carries the tenant identity.
4. Choose the weakest isolation that meets the legal, contractual and noisy-neighbor needs; stronger isolation costs money and operations.
5. Prove isolation with tests that try to break it, not with code review alone.

## Workflow (build)
1. Read the Project Profile (number of expected tenants, data sensitivity, contracts, compliance, stack, hosting). Result: a one-line tenant definition ("a tenant is one clinic; users may belong to several").
2. Choose the tenancy model with the Rules (default: shared database and schema with `tenant_id` plus RLS) and write the decision with its trigger for moving to a stronger model.
3. Mark each table as tenant-scoped or global (plans, countries, specialties catalog) in a list; add `tenant_id uuid NOT NULL` with FK to `tenants` on every scoped table.
4. Rewrite unique constraints and indexes to start with `tenant_id`; use composite FKs so children cannot point to another tenant's parent.
5. Create the application database role (not owner, no BYPASSRLS), enable and FORCE RLS, write policies.
6. Implement the request pipeline: authenticate -> resolve tenant from the session -> open a transaction -> set the tenant setting -> run queries -> commit.
7. Add the ORM-level guard (default scope or client extension) as a second layer.
8. Make cache keys, queue jobs, file paths, search filters and log fields tenant-aware.
9. Write the isolation tests (see Rules) and run them in CI.
10. Document onboarding, export and offboarding procedures and implement them as tested jobs.

## Rules

### Choosing the model
1. Default to a shared database and shared schema with a `tenant_id` column on every scoped table (pool model): lowest cost, simplest migrations, best density. Use it when tenants are many, small and have similar contracts.
2. Use schema-per-tenant (one PostgreSQL schema per tenant in the same database) when tenants need per-tenant restore or light customization and you have fewer than roughly a few hundred tenants; the cost is migrations that must run in every schema and catalog bloat as schemas grow.
3. Use database-per-tenant (silo) for tenants that demand it by contract or law (data residency, dedicated encryption keys, independent backup/restore, very large or very noisy tenants); automate provisioning and migrations from day one.
4. Hybrid is normal: pool for most tenants, silo for premium or regulated ones. Design the tenant router (`tenant_id` -> connection) from the start so a tenant can be moved later.
5. Never create separate tables per tenant inside one schema (table-per-tenant) and never add columns for one tenant; model custom fields in a side table or typed JSONB.
6. Record the decision, the expected tenant count, and the trigger that changes it (for example "move a tenant to its own database above 20% of total load or on contract request").

### Data model
7. Add `tenant_id uuid NOT NULL REFERENCES tenants(id)` to every scoped table, including child tables, even if reachable through a parent; it makes RLS and indexing simple and prevents join-based leaks.
8. Make every unique constraint and index tenant-aware: `UNIQUE (tenant_id, cpf)`, `UNIQUE (tenant_id, slug)`, `INDEX (tenant_id, created_at)`. A global unique on a business key lets one tenant detect another's data by collision and blocks legitimate duplicates.
9. Use composite foreign keys so a child row cannot reference a parent from another tenant: parent `UNIQUE (tenant_id, id)`, child `FOREIGN KEY (tenant_id, patient_id) REFERENCES patients (tenant_id, id)`.
10. Put `tenant_id` first in composite indexes used by tenant-scoped queries; consider partitioning by tenant hash only after measuring.
11. Keep global reference tables (catalogs) free of tenant data; keep tenant-editable catalogs scoped.
12. Users who belong to several tenants (a doctor working at two clinics) are a global `users` row plus a scoped `memberships(tenant_id, user_id, role)` row; the active tenant is chosen per session.

### Row Level Security (PostgreSQL)
13. Enable RLS on every scoped table and also `FORCE ROW LEVEL SECURITY`, because table owners bypass policies by default; superusers and roles with BYPASSRLS always bypass.
14. Connect the application with a role that is neither superuser, nor table owner, nor BYPASSRLS; use a different owner role for migrations. Keep a separately audited role for support or back-office access.
15. Write one policy per table with both clauses: `USING (tenant_id = current_setting('app.tenant_id', true)::uuid) WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid)`. With `missing_ok = true` an unset setting yields NULL, so the policy matches nothing (fail closed) instead of erroring or leaking.
16. Set the tenant per transaction with `SELECT set_config('app.tenant_id', $1, true)` (third argument true = transaction-local), never with a session-level `SET` on a pooled connection: a reused connection could carry the previous tenant's value. This is mandatory behind PgBouncer in transaction mode.
17. Keep policies simple (a direct comparison on the row's own column); avoid sub-SELECTs on other tables in policies because of performance and concurrency anomalies. Index `tenant_id` so the policy predicate is cheap.
18. Remember RLS does not govern referential-integrity checks, TRUNCATE or REFERENCES, and blocked SELECT/UPDATE/DELETE return zero rows silently, while blocked INSERT raises an error; tests must expect that.
19. Views run with the view owner's rights by default; create tenant views with `security_invoker = true` (PostgreSQL 15+) or avoid them for scoped data.
20. RLS is the safety net, not the only layer: still filter by tenant in queries so plans use the indexes.

### Application layer
21. Resolve the tenant once, in middleware, from the verified session or token claim (or from a verified subdomain that is then matched to the session); store it in request-scoped context (AsyncLocalStorage in Node). Never accept `tenantId` from the body or query string for scoping; if the client sends one, compare it with the session and reject on mismatch with 403/404.
22. Wrap the data access in one function that opens a transaction, sets `app.tenant_id` and passes a transaction client; make the bare, unscoped client unavailable to feature code (not exported, or lint-banned).
23. Add an ORM guard as a second layer: a Prisma client extension that injects `where: { tenantId }` on reads and writes and sets `tenantId` on creates, throwing if no tenant is in context. Raw SQL (`$queryRaw`) bypasses it, so route raw SQL through the transaction wrapper too and review it.
24. Return 404, not 403, for another tenant's id to avoid confirming that it exists; use non-guessable ids (UUID).
25. Cross-tenant operations (platform admin, billing, migrations) use a distinct, audited code path and role, with each use logged.

### Surrounding systems
26. Cache keys start with the tenant: `t:{tenantId}:v{schemaVersion}:patient:{id}`; never cache a response shared between tenants unless it is truly global (see `cache`).
27. Queue messages and background jobs carry `tenantId`; the worker sets the tenant context before touching the database exactly as a request does. Dead-letter queues and retries keep the tenant.
28. Files go under a tenant prefix (`tenants/{tenantId}/...`) in object storage; serve through short-lived signed URLs issued after a tenant check; use per-tenant encryption keys where contracts require it.
29. Search indexes filter by tenant on the server side (tenant filter or a signed tenant token), never from client-supplied filters (see `busca`).
30. Logs, traces and metrics include `tenant_id` as a field (not personal data) for debugging and noisy-neighbor attribution; never log clinical content.
31. E-mail, webhooks and exports use tenant-specific sender/branding/secrets; never share a webhook signing secret between tenants.

### Noisy neighbors
32. Apply per-tenant rate limits and quotas at the API edge (for example requests per minute, concurrent exports, upload size) and per-tenant job concurrency in queues.
33. Set `statement_timeout` for the application role, cap pool usage per request type, and run heavy reports and exports on a read replica or a low-priority queue.
34. Track per-tenant usage (queries, rows, storage, jobs) so you can see who is heavy and move them to a silo when the trigger from rule 6 fires.

### Tests that prove isolation
35. Keep a fixture with at least two tenants with overlapping data (same CPF, same slug) and, for every endpoint and job, assert that tenant B's credentials cannot read, update or delete tenant A's records (expect 404 and unchanged data).
36. Add database-level tests that connect as the application role with tenant A set and assert `SELECT`, `UPDATE`, `DELETE` and `INSERT` on tenant B's rows return zero rows or fail; also assert that with no tenant set, every scoped table returns zero rows.
37. Add a schema test that fails when a table has no `tenant_id` and is not on the global allowlist, when RLS is not enabled and forced on a scoped table, or when a unique index lacks `tenant_id`.
38. Add tests for cache keys, queue jobs and file URLs of the two tenants. Run all of these in CI on every pull request.

### Export and deletion
39. Provide a tenant export job (all rows of all scoped tables plus files, in open formats such as JSON/CSV and original attachments) that runs under the tenant context, is rate limited and logged, and delivers through a signed, expiring link.
40. Offboarding is a documented, confirmed procedure: contract end -> read-only period -> export delivered -> retention check -> deletion or anonymization -> deletion certificate. Show the user what will be deleted and wait for explicit confirmation; backups age out on a stated schedule.
41. For clinical data check legal retention before deleting: Brazilian law sets at least 20 years from the last entry for patient records (Lei 13.787/2018 art. 6), and LGPD allows keeping data to comply with a legal obligation (art. 16). Confirm who is controller and who is operator for the clinic data with legal counsel, and put the decision in the contract.
42. Deleting one tenant in a shared database must be a tested job (batched, tenant-filtered, FK order) and must never rely on `ON DELETE CASCADE` from `tenants`.

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Tenancy model is documented with reason and escape trigger | Look for an ADR/doc | medium |
| 2 | Every scoped table has `tenant_id NOT NULL` with FK | Query `information_schema.columns` against table list | critical |
| 3 | RLS is enabled and forced on scoped tables | `SELECT relname, relrowsecurity, relforcerowsecurity FROM pg_class` | critical |
| 4 | The application role is not superuser, owner or BYPASSRLS | `SELECT rolsuper, rolbypassrls FROM pg_roles WHERE rolname = ...`; check table owners | critical |
| 5 | Policies have USING and WITH CHECK and fail closed when the tenant is unset | Read `pg_policies`; run a query without the setting | critical |
| 6 | Tenant setting is transaction-local (`set_config(..., true)`), safe with the pooler | Read the data-access wrapper; check pooler mode | critical |
| 7 | Tenant comes from the session, not from client input | Grep `tenantId` in controllers/handlers | critical |
| 8 | Unscoped DB client cannot be used by feature code | Check exports/lint rules | high |
| 9 | Raw SQL paths are scoped | Grep `$queryRaw`, `$executeRaw`, `query(` | high |
| 10 | All unique constraints and indexes include `tenant_id` | Inspect `pg_indexes` | high |
| 11 | Composite FKs prevent cross-tenant references | Inspect FK definitions on children | high |
| 12 | Cache keys include tenant and version | Grep cache key builders | high |
| 13 | Jobs and queue messages carry and restore tenant context | Read producers and workers | high |
| 14 | File paths and signed URLs are tenant-scoped and expiring | Read storage code | high |
| 15 | Search queries are tenant-filtered on the server | Read search client/gateway | critical |
| 16 | Logs and metrics carry `tenant_id`; no clinical data in logs | Inspect logger config and samples | medium |
| 17 | Per-tenant rate limits and quotas exist | Read gateway/middleware config | medium |
| 18 | Isolation tests exist (API, DB-role, schema) and run in CI | Look in test folders and CI | high |
| 19 | Cross-tenant admin path is separate, audited and rare | Read admin code and audit log | high |
| 20 | Tenant export is implemented and tested | Run it on a fixture tenant | medium |
| 21 | Tenant deletion procedure exists, respects retention and needs confirmation | Read runbook/job | high |
| 22 | Views, materialized views and functions do not bypass RLS | Check `security_invoker`, SECURITY DEFINER functions | high |
| 23 | Another tenant's id returns 404 and no data timing differences | Manual test with two tenants | low |

## Plan: what this department delivers
- **foundation:** tenancy ADR; tenants and memberships tables; `tenant_id` on all scoped tables with tenant-first unique indexes and composite FKs; application and migration roles; RLS enabled and forced; request middleware and data-access wrapper; two-tenant isolation tests in CI; tenant-aware cache key, job and file conventions.
- **mvp:** ORM guard; per-tenant rate limits; tenant export job; onboarding automation (create tenant, seed reference data, first admin); logs with `tenant_id`; schema test that blocks unscoped tables.
- **growth:** per-tenant usage metering and noisy-neighbor alerts; silo option for large or regulated tenants (tenant router); offboarding job with retention checks and deletion certificate; per-tenant encryption keys; periodic isolation audit and penetration test.

Decisions the user usually has to make: pool vs schema vs database per tenant (recommend pool with RLS, plus a router so a tenant can move to its own database); whether a user can belong to several clinics (recommend yes, via memberships); data residency and per-tenant keys (recommend deferring until a contract needs them); who is controller of the patient data. Depends on `modelar-banco` (columns and keys), `migracoes-banco` (rolling out `tenant_id`), `auth` (session carries tenant and role), `cache`, `busca`, `lgpd` (LGPD roles, retention) and `trilha-auditoria` (audit log).

## Anti-patterns
- Filtering by tenant only in controllers: add RLS and an ORM guard.
- `tenantId` read from a header or body for scoping: take it from the session.
- RLS enabled while the app connects as the table owner or a superuser: it silently does nothing.
- `SET app.tenant_id` on a pooled session connection: use a transaction-local `set_config`.
- Global unique index on CPF/e-mail/slug: scope by tenant (login e-mail uniqueness belongs to the global `users` table by design).
- Tenant-less cache keys or job payloads: include tenant and version.
- Schema-per-tenant chosen for 10,000 tiny tenants: catalogs and migrations become the bottleneck.
- Deleting a tenant with `ON DELETE CASCADE`: use an audited, confirmed offboarding job.

## Handoffs
- From `modelar-banco`: the scoped/global table list and key strategy.
- To `migracoes-banco`: adding `tenant_id` to populated tables (nullable, backfill, NOT NULL) and per-tenant migration fleets.
- To `cache` and `busca`: tenant-aware keys and filters.
- To `auth`: session must carry tenant and memberships.
- To `lgpd` and `trilha-auditoria`: LGPD controller/operator roles, retention, audit logging.
- To `observabilidade` and `backup-recuperacao`: per-tenant metrics, rate-limit alerts, backups and per-tenant restore.

## Sources
- [AWS: SaaS Tenant Isolation Strategies](https://docs.aws.amazon.com/whitepapers/latest/saas-tenant-isolation-strategies/saas-tenant-isolation-strategies.html) — silo, pool and bridge vocabulary and isolation layers (the fetched page was only the introduction; model definitions here also follow the whitepaper's well-known framing; see open questions).
- [Azure Architecture Center: Multitenant data approaches](https://learn.microsoft.com/en-us/azure/architecture/guide/multitenant/approaches/storage-data) — shared database, sharding, dedicated database trade-offs, table-per-tenant antipattern, tenant offboarding, noisy neighbors.
- [PostgreSQL docs: Row Security Policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) — default deny, USING/WITH CHECK, owner and BYPASSRLS bypass, FORCE, referential-integrity bypass, performance cautions.
- [PostgreSQL docs: System administration functions](https://www.postgresql.org/docs/current/functions-admin.html) — `set_config` transaction-local flag and `current_setting` with `missing_ok`.
- [AWS Database Blog: Multi-tenant data isolation with PostgreSQL Row Level Security](https://aws.amazon.com/blogs/database/multi-tenant-data-isolation-with-postgresql-row-level-security/) — session variable pattern, app role without owner/BYPASSRLS, pooler pitfalls, silent filtering behaviour.
- [Meilisearch docs: Tenant tokens](https://www.meilisearch.com/docs/learn/security/multitenancy_tenant_tokens) and [Typesense docs: Scoped search keys](https://typesense.org/docs/29.0/api/api-keys.html) — server-signed tenant scoping for search.
- [Lei 13.787/2018](https://planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13787.htm) — 20-year minimum retention from last entry for patient records.
- [Lei 13.709/2018 (LGPD)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) — deletion and permitted retention (art. 16), data-subject rights (art. 18).
