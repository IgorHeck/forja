---
name: multi-tenant
description: "Tenant isolation (clinics, customers, public entities) in schema, queries, cache, storage, jobs and tests; RLS. Triggers: multi-tenant, várias clínicas, isolamento de dados, tenant, entidade."
license: MIT
metadata:
  department: arquitetura-dados
  argument-hint: "[review|plan] <product brief or repo path>"
  forja-version: "0.3.0"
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

## Review and plan modes
In **review** or **plan** mode, read `references/revisao-e-plano.md` (checklist with severities and the deliverables per phase). Do not load it for build work.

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
Listed in `references/fontes.md` (for maintainers).
