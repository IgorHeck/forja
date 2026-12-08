---
paths:
  - "**/*_test.go"
---
# Go testing

> Extends `../common/testing.md`. Skills: `tdd`, `testes-integracao`, `cobertura-testes`.

- Standard `testing` package; table-driven tests with `t.Run(tc.name, ...)`; `t.Parallel()` where safe; `t.Helper()` in helpers; `t.Cleanup` for teardown.
- Assertions: plain `if got != want { t.Errorf("...got %v, want %v", got, want) }` or the project's library (testify/`go-cmp` with `cmp.Diff`). Do not add testify to a project that does not use it.
- HTTP handlers with `httptest.NewRecorder`/`httptest.NewServer`; external APIs with `httptest.Server` fakes.
- Integration tests with Testcontainers for Go or a test database, behind a build tag (`//go:build integration`) or `testing.Short()` skip.
- Fakes over mocks: small hand-written structs implementing the consumer interface.
- Run: `go test ./...`, `go test -race ./...` in CI, `go test -cover -coverprofile=cover.out ./...` then `go tool cover -func=cover.out`.
- Fuzz tests (`func FuzzX(f *testing.F)`) for parsers and validators; benchmarks (`func BenchmarkX(b *testing.B)`, `b.Loop()` in Go 1.24+) before and after performance changes.
- Golden files in `testdata/` with an `-update` flag for large outputs you have read.
