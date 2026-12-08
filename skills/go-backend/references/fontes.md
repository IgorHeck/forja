# Go backends — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [Effective Go](https://go.dev/doc/effective_go) and [Go Code Review Comments](https://go.dev/wiki/CodeReviewComments) — idioms, naming, errors, interfaces.
- [net/http package](https://pkg.go.dev/net/http) — routing patterns (Go 1.22), server timeouts, `MaxBytesReader`.
- [errgroup](https://pkg.go.dev/golang.org/x/sync/errgroup) — bounded concurrency with cancellation.
- [log/slog](https://pkg.go.dev/log/slog) — structured logging.
- [Go: Data race detector](https://go.dev/doc/articles/race_detector), [fuzzing](https://go.dev/doc/security/fuzz/) and [govulncheck](https://go.dev/doc/security/vuln/) — testing and security tooling.
- [sqlc documentation](https://docs.sqlc.dev/) — type-safe SQL.
- [ECC: golang-patterns, golang-testing, rules/golang](https://github.com/affaan-m/ECC) (MIT) — checklists; paraphrased.
