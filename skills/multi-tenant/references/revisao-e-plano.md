# Multi-Tenancy — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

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
