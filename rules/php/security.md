---
paths:
  - "**/*.php"
  - "**/.env.example"
---
# PHP security

> Extends `../common/security.md`. Skill: `seguranca`.

- PDO/Eloquent/Doctrine with bound parameters; `DB::raw`/`whereRaw` only with bindings; never interpolate input into SQL.
- Output escaped by the template engine (Blade `{{ }}`, Twig autoescape); `{!! !!}`/`|raw` only for content you sanitized (HTML Purifier).
- Mass assignment: `$fillable` (or explicit DTOs), never `$guarded = []` with request data.
- No `unserialize` on input (use JSON); no `eval`, `system`, `exec`, `shell_exec` with input (`escapeshellarg` if unavoidable).
- File uploads: validate MIME and extension, store outside the public folder, random names.
- Passwords with `password_hash(..., PASSWORD_ARGON2ID)` (or the framework hasher); CSRF middleware on; session cookies `secure`, `httponly`, `samesite`.
- `APP_DEBUG=false` in production; `.env` never committed; `composer audit` in CI.
