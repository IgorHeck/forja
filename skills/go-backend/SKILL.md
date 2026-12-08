---
name: go-backend
description: "Go services and CLIs: net/http, context, error wrapping, goroutines with owners, timeouts, sqlc, table tests with -race. Triggers: go, golang, goroutine, net/http, go test."
license: MIT
metadata:
  department: stacks
  argument-hint: "[review|plan] <what to build, or path to review>"
  forja-version: "0.3.0"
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

## Review and plan modes
In **review** or **plan** mode, read `references/revisao-e-plano.md` (checklist with severities and the deliverables per phase). Do not load it for build work.

## Anti-patterns
- Interfaces declared next to the implementation "for mocking" — declare them where they are consumed.
- Fire-and-forget goroutines in handlers — they die with the process and lose errors; use a queue.
- `log.Fatal` outside `main`.

## Handoffs
- `api-design`, `auth`, `seguranca`; `jobs-filas` for background work.
- `tdd`, `testes-integracao`, `cobertura-testes`; agent `revisor-go`; `corrigir-build`; `verificar`.

## Sources
Listed in `references/fontes.md` (for maintainers).
