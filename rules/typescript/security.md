---
paths:
  - "**/*.ts"
  - "**/*.tsx"
  - "**/*.js"
  - "**/*.jsx"
  - "**/package.json"
  - "**/.env.example"
---
# TypeScript / JavaScript security

> Extends `../common/security.md`. Skills: `seguranca`, `auth`, `segredos-config`.

- Validate every request body, query, params and headers with a schema (Zod/Valibot/class-validator) and strip unknown keys; never spread `req.body` into a database call (mass assignment).
- SQL only with parameter binding; no `eval`, `new Function`, `vm` on user input; `child_process` with `execFile`/`spawn` and an argument array, never `exec` with a template string.
- Prototype pollution: never merge untrusted objects deeply into existing objects; reject `__proto__`, `constructor`, `prototype` keys; prefer `Object.create(null)`/`Map` for dictionaries keyed by input.
- Paths: `path.resolve(base, name)` and check it stays inside `base`.
- Secrets only in env (`.env` git-ignored, `.env.example` with names and no values); never in front-end bundles — anything with `NEXT_PUBLIC_`, `VITE_`, `NG_APP_` is public.
- Cookies `httpOnly`, `secure`, `sameSite`; tokens never in `localStorage` for sensitive apps.
- Express: `helmet`, body size limits, `express-rate-limit` (or equivalent) on auth routes, `app.disable('x-powered-by')`, CORS with explicit origins.
- SSRF: allow-list hosts before fetching URLs that came from users; block private IP ranges.
- Dependencies: lockfile committed; `npm audit --omit=dev` (or `pnpm audit`) in CI; review install scripts of new packages; pin GitHub Actions by SHA.
- JWT: verify signature with the expected algorithm (never accept `none`), issuer, audience, expiry.
