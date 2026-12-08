# Security (all languages)

Always loaded. Skills: `seguranca`, `auth`, `segredos-config`, `multi-tenant`, `lgpd`. Agent: `auditor-seguranca`.

- No secrets in code, committed config, logs, tests or docs; read them from env or a vault and fail at startup if missing (hooks `edit-guard` and `bash-guard` block high-confidence secrets).
- Parameterized queries only (SQL, JPQL, shell, LDAP); output encoded for its context; no raw HTML from users without a sanitizer.
- Authorization on the server for every route and record: the record must belong to the caller's tenant/clinic/entity.
- Errors and logs never carry passwords, tokens, CPF, health data or stack traces to clients.
- Defaults: Argon2id or bcrypt ≥ 12; `HttpOnly`/`Secure`/`SameSite` cookies, session rotation, CSRF for cookie auth; rate limits on login/reset/OTP; security headers; upload allow-lists and size limits; host allow-lists for user-supplied URLs (SSRF); lockfiles and dependency audits in CI.
- A found vulnerability stops feature work on that path: tell the user with severity and evidence; a leaked secret is rotated, then removed (history rewrite only with confirmation).
- Personal data of people in Brazil falls under the LGPD (Lei 13.709/2018); health data is sensitive: collect the minimum, restrict by role and tenant, log access (`lgpd`, `trilha-auditoria`). Engineering guidance, not legal advice.
- Safety floor: changes to auth, money, personal/health data, tenant isolation or production migrations get a security review at any spending level.
