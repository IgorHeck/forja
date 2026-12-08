---
paths:
  - "**/*.go"
  - "**/go.mod"
---
# Go coding style

> Extends `../common/coding-style.md` (Go idioms override the general immutability advice: pointer receivers for mutation are normal). Skill: `go-backend`. Reviewer agent: `revisor-go`.

- `gofmt`/`goimports` always; `go vet` and `golangci-lint` (if configured) clean. Follow Effective Go and the Go Code Review Comments.
- Names: short, clear, MixedCaps; package names lower-case single words, no `util`/`common` dumping grounds; acronyms keep case (`HTTPServer`, `userID`).
- Errors are values: return `error` last, check it immediately, wrap with context `fmt.Errorf("agendar consulta %d: %w", id, err)`; inspect with `errors.Is`/`errors.As`; sentinel errors (`var ErrNaoEncontrado = errors.New(...)`) or typed errors for callers that branch on them. Never ignore an error with `_` without a comment.
- No `panic` for expected failures; recover only at goroutine/server boundaries.
- Accept interfaces, return concrete types; define small interfaces where they are consumed, not where implemented.
- `context.Context` first parameter of functions that do I/O or can be cancelled; never stored in structs; honour cancellation and deadlines.
- Zero values useful; constructors (`NewServico(deps...)`) when invariants matter; functional options for many optional settings.
- Concurrency: goroutines must have an owner and an exit path (context, `errgroup`); protect shared state with a mutex or channels; run tests with `-race`.
- Slices and maps: preallocate when the size is known; copy before returning internal slices you will mutate.
- Structured logging with `log/slog`; no `fmt.Println` in services.
- Money in integer cents (`int64`) or a decimal package; times in `time.Time` UTC, location loaded with `time.LoadLocation("America/Sao_Paulo")` for display.
