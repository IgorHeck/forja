# Security (all languages)

Forja rule, always loaded. Skills: `seguranca` (review and audit), `auth`, `segredos-config`, `multi-tenant`, `lgpd`. Agent: `auditor-seguranca`.

## Before every commit
- No secrets in code, config committed to git, logs, tests or docs: read them from environment or a secret manager and fail at startup if a required one is missing. The `edit-guard` and `bash-guard` hooks block high-confidence secrets.
- All external input validated at the boundary; queries parameterised (no string concatenation into SQL, JPQL, shell, LDAP, HTML).
- Output encoded for its context (HTML, attribute, URL, JSON); no raw HTML from user input without a sanitizer.
- Authorization checked on the server for every route and every record: who is calling, and does the record belong to their tenant/clinic/entity? Never trust ids or roles sent by the client.
- Errors and logs never include passwords, tokens, full documents (CPF), health data or stack traces sent to the client.

## Defaults
- Passwords: Argon2id (or bcrypt with cost ≥ 12) through a vetted library; never MD5/SHA-1/plain SHA-256.
- Sessions: `HttpOnly`, `Secure`, `SameSite=Lax` (or `Strict`) cookies; rotate the session id on login; CSRF protection for cookie-based auth.
- Rate limiting on login, password reset, OTP and any expensive or enumeration-prone endpoint.
- Security headers on web apps (CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy`, frame protection).
- Uploads: allow-list types, size limits, store outside the web root with random names, scan when the risk asks for it.
- Outbound calls to URLs from users: allow-list hosts (SSRF).
- Dependencies: lockfile committed, automated updates (Dependabot/Renovate), audit in CI (`npm audit`, OWASP Dependency-Check, `pip-audit`, `govulncheck`, `dotnet list package --vulnerable`).

## When a security problem is found
1. Stop feature work on that path and tell the user, with severity and evidence.
2. Fix critical issues before continuing; hand deep audits to the `seguranca` skill or the `auditor-seguranca` agent.
3. A secret that reached git or a log is compromised: rotate it, then remove it (history rewrite only with explicit confirmation, skill `git-seguro`).
4. Search the codebase for the same pattern elsewhere.

## Personal and sensitive data (Brazil)
- Personal data of people in Brazil falls under the LGPD (Lei 13.709/2018); health data is sensitive personal data. Collect the minimum, record the legal basis, restrict access by role and tenant, log access to sensitive records (skills `lgpd`, `trilha-auditoria`). This is engineering guidance, not legal advice.
