# Go backends — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | No SQL built with `Sprintf`; `html/template` for HTML | grep | critical |
| 2 | Authorization and tenant checks in handlers/services | read | critical |
| 3 | No ignored errors | `go vet`, grep `_ =` | high |
| 4 | Server and client timeouts | server and client constructors | high |
| 5 | Goroutines have exit paths; `-race` clean | read + `go test -race` | high |
| 6 | Context propagated to I/O | signatures | medium |
| 7 | Rows closed, `rows.Err()` checked, tx rollback deferred | store code | high |
| 8 | `govulncheck` in CI | CI workflow | medium |
| 9 | Structured logging without PII | logger setup | medium |

## Plan: what this department delivers
- **Foundation:** Go version, layout, router, config, logging, DB + migrations, test setup (race, integration tag), CI with vet/lint/vulncheck, Dockerfile (distroless or scratch).
- **MVP:** first endpoints and workers with tests. **Growth:** profiling with pprof, caching, more workers.
- **Decisions for the user:** stdlib router vs chi/echo/gin, sqlc vs an ORM, pgx vs database/sql.
- **Depends on:** `api-design`, `modelar-banco`, `observabilidade`, `containers-ambientes`.
