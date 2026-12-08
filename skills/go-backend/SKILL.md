---
name: go-backend
description: "Go services and CLIs: project layout (cmd/, internal/), net/http routing (Go 1.22+ patterns) or chi/echo/gin, handlers-services-stores, context propagation, error wrapping, server and client timeouts, graceful shutdown, database/sql and pgx with sqlc, migrations, bounded concurrency with errgroup, slog logging, and testing with table tests, httptest, -race, fuzzing, benchmarks and Testcontainers. Builds, reviews and plans Go code. Triggers: go, golang, go mod, goroutine, channel, context, net/http, chi, gin, echo, sqlc, pgx, go test, race detector, golangci-lint, govulncheck. Not for: schema design (modelar-banco), API contract style (api-design), infrastructure as code (infra-como-codigo)."
license: MIT
metadata:
  department: stacks
  argument-hint: "[review|plan] <what to build, or path to review>"
  forja-version: "0.2.0"
---

# Go backends

This department owns Go code. The outcome it guarantees: idiomatic, simple Go where every error is handled with context, every goroutine has an owner and an exit, every server and client has timeouts, and the race detector runs in CI.

## When to use
- Building or changing a Go service, worker or CLI; reviewing or planning Go code.

**Not for:** schema design (`modelar-banco`); HTTP contract style (`api-design`); Terraform/Kubernetes manifests (`infra-como-codigo`).

## Modes
- **build** — implements idiomatically, test-first, with `go vet`, `go test -race` and the linter green
- **review** — audits Go code; output follows the Review Report in `../diretor/references/contract.md` (diff review: agent `revisor-go`)
- **plan** — as head of Go development for a new project; output follows the Department Plan in the same contract

## Core principles
1. **Clear is better than clever.** Plain structs and functions; abstractions only when two callers need them.
2. **Errors are part of the API.** Wrapped with context, inspected with `errors.Is/As`, never ignored silently.
3. **Concurrency has owners.** Who starts a goroutine decides how it stops.
4. **Context flows down.** Cancellation and deadlines reach every I/O call.
5. **The standard library first.** `net/http`, `database/sql`, `log/slog`, `testing` cover most needs.

## Workflow (build)
1. Read `go.mod` (Go version, router, DB library), `.golangci.*`, and one existing handler → service → store path; suggest `/forja:regras instalar` if `.claude/rules/forja/golang/` is missing.
2. Write the table test first (`tdd`): service tests with fakes; handler tests with `httptest`; store tests against a real database (Testcontainers or a test DB) behind a build tag.
3. Implement; run `gofmt`, `go vet ./...`, `go test -race ./...`, `golangci-lint run` (if configured), `govulncheck ./...`.
4. Review with `revisor-go`; `verificar`.

## Rules
1. Layout: `cmd/<app>/main.go` (wiring only), `internal/<feature>/{handler,service,store}.go`, `internal/platform/` for db, http, config; no `utils` packages.
2. Handlers: decode → validate → call service → encode; map domain errors to HTTP status in one helper; limit body size with `http.MaxBytesReader`.
3. Server: `ReadHeaderTimeout` (~5 s), `ReadTimeout`, `WriteTimeout`, `IdleTimeout` set; graceful `Shutdown` on SIGTERM with a deadline.
4. Clients: a configured `http.Client{Timeout: ...}` per partner; always close bodies; retries with backoff only for idempotent calls.
5. Errors: `fmt.Errorf("...: %w", err)`; sentinel or typed errors for cases callers branch on; no `panic` in request paths; recover middleware logs and returns 500.
6. Context: first parameter for I/O; `ctx` deadlines from the request; never `context.Background()` inside request handling.
7. Concurrency: `errgroup.WithContext` + `SetLimit` for fan-out; mutex for shared state; channels for ownership transfer; run tests with `-race`.
8. Database: `pgx`/`database/sql` with placeholders, `defer rows.Close()`, check `rows.Err()`, transactions with `defer tx.Rollback(ctx)`; sqlc for type-safe queries; migrations with goose/golang-migrate.
9. Config from env into a struct, validated at startup; `slog` JSON logs with request id; no secrets or personal data in attributes.
10. Tests: table-driven, `t.Parallel()` where safe, fakes over mocks, `httptest.Server` for partners, fuzz tests for parsers, benchmarks before performance changes, `go test -coverprofile` for coverage.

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

## Anti-patterns
- Interfaces declared next to the implementation "for mocking" — declare them where they are consumed.
- Fire-and-forget goroutines in handlers — they die with the process and lose errors; use a queue.
- `log.Fatal` outside `main`.

## Handoffs
- `api-design`, `auth`, `seguranca`; `jobs-filas` for background work.
- `tdd`, `testes-integracao`, `cobertura-testes`; agent `revisor-go`; `corrigir-build`; `verificar`.

## Sources
- [Effective Go](https://go.dev/doc/effective_go) and [Go Code Review Comments](https://go.dev/wiki/CodeReviewComments) — idioms, naming, errors, interfaces.
- [net/http package](https://pkg.go.dev/net/http) — routing patterns (Go 1.22), server timeouts, `MaxBytesReader`.
- [errgroup](https://pkg.go.dev/golang.org/x/sync/errgroup) — bounded concurrency with cancellation.
- [log/slog](https://pkg.go.dev/log/slog) — structured logging.
- [Go: Data race detector](https://go.dev/doc/articles/race_detector), [fuzzing](https://go.dev/doc/security/fuzz/) and [govulncheck](https://go.dev/doc/security/vuln/) — testing and security tooling.
- [sqlc documentation](https://docs.sqlc.dev/) — type-safe SQL.
- [ECC: golang-patterns, golang-testing, rules/golang](https://github.com/affaan-m/ECC) (MIT) — checklists; paraphrased.
