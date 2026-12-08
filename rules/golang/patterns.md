---
paths:
  - "**/*.go"
---
# Go patterns

> Extends `../common/coding-style.md`. Skill: `go-backend`.

- Layout: `cmd/<app>/main.go` wires dependencies; `internal/<feature>/` holds handlers, services and stores; avoid `pkg/` unless the code is meant for import by other modules.
- HTTP: `net/http` with Go 1.22+ routing patterns (`mux.HandleFunc("GET /consultas/{id}", h)`) or the project's router (chi, echo, gin). Handlers decode + validate, call a service, encode; middleware for auth, logging, recovery, request id.
- Server timeouts always set (`ReadHeaderTimeout`, `ReadTimeout`, `WriteTimeout`, `IdleTimeout`); graceful shutdown with `srv.Shutdown(ctx)` on SIGTERM.
- Outbound `http.Client` with `Timeout` (never `http.DefaultClient` for production calls); close response bodies.
- Database: `database/sql`/`pgx` with context-aware calls, parameter placeholders (`$1`), transactions with `defer tx.Rollback()` then `Commit`; sqlc or a small repository layer instead of a heavy ORM unless the project already uses one; migrations with goose/migrate.
- Configuration from env parsed once into a struct and validated at startup.
- Workers: bounded worker pools (`errgroup.SetLimit`), idempotent jobs, context cancellation.
- Dependency injection by constructor parameters; interfaces at the consumer for test doubles.
