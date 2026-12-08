# Integration and contract tests — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | DB-specific SQL tested on the real engine | test config (H2/SQLite vs container) | high |
| 2 | Migrations applied in tests | harness setup | medium |
| 3 | Tests isolated (rollback/truncate/tenant) | fixtures | high |
| 4 | Tenant isolation proven by a test | search tests for cross-tenant cases | critical (multi-tenant) |
| 5 | Partner failure modes tested | stubs for timeout/4xx/5xx | high |
| 6 | No real partner calls in the default suite | network config, stubs | high |
| 7 | API tests cover 401/403/validation | endpoint tests | medium |
| 8 | Integration tests run in CI | workflow | high |
| 9 | Suite time acceptable (< ~5 min) | CI timings | low |
| 10 | Contracts verified when teams are separate | Pact/OpenAPI checks | medium |

## Plan: what this department delivers
- **Foundation:** harness per stack (containers, migrations, reset), partner fake library, CI job with Docker.
- **MVP:** integration tests for every repository with custom SQL, every endpoint's auth and validation paths, each partner's failure modes.
- **Growth:** contract tests between teams, broker tests, sandbox drift checks, sharding.
- **Decisions for the user:** Testcontainers vs shared test database; Pact vs schema-only contracts.
- **Depends on:** `dados-teste` (factories), `api-design` (schemas), `containers-ambientes` (Docker in CI), `integracoes-webhooks` (partner behaviour).
