---
paths:
  - "**/*.go"
---
# Go security

> Extends `../common/security.md`. Skill: `seguranca`.

- SQL with placeholders only; `html/template` (auto-escaping) for HTML, never `text/template` for web output.
- `exec.Command(name, args...)` with an argument list, never through `sh -c` with input.
- Paths: `filepath.Join(base, filepath.Clean("/"+name))` and verify the prefix, or `os.Root` (Go 1.24+) to confine file access.
- Crypto: `crypto/rand` for tokens; `golang.org/x/crypto/argon2` or `bcrypt` for passwords; TLS ≥ 1.2.
- Limit request bodies (`http.MaxBytesReader`) and set server timeouts (slowloris).
- `govulncheck ./...` and `gosec` (or golangci-lint's gosec) in CI; `go mod tidy` and `go mod verify`.
- Secrets from env/secret manager; never log tokens or personal data with `slog` attributes.
