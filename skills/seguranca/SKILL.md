---
name: seguranca
description: "Application security department: secure-by-default build rules, security review with severity, and a full audit workflow. Maps to OWASP Top 10:2025, ASVS 5.0 and CWE. Covers trust boundaries, input validation and injection, access control and multi-tenant isolation, secrets, security headers, CORS and CSRF, rate limiting, dependency and CI supply-chain risk, SSRF and uploads, error handling and logging. Includes 14 reference topics adapted from Cloudflare's security-audit skill (web and auth, client-side, cloud, data isolation, supply chain, availability, messaging, AI/LLM). Triggers: segurança, revisão de segurança, auditoria de segurança, pentest, vulnerabilidade, OWASP, XSS, SQL injection, CSRF, SSRF, headers de segurança, rate limit, dependência vulnerável, security review, security audit, harden, vulnerability. Not for: LGPD legal duties (lgpd), audit-log design (trilha-auditoria), login implementation (auth), secret storage mechanics (segredos-config), tenant model (multi-tenant)."
license: MIT
metadata:
  department: seguranca-conformidade
  argument-hint: "[review|plan|audit] <question, file/folder, or 'full audit'>"
  forja-version: "0.1.0"
---

# Application Security

This department owns the question "can a lower-trust party cross a boundary they should not cross?" Its outcome: untrusted input is validated and encoded at every boundary, every request is authenticated and authorized on the server for the exact resource, secrets and dependencies are controlled, and every security claim in a report comes with evidence, not a guess.

## When to use
- Writing or hardening code that handles user input, sessions, files, URLs, queries, webhooks or secrets.
- Reviewing a pull request, a module or a whole repository for vulnerabilities (with severity).
- Planning the security work of a new product (threat model, baseline controls, order of work).
- Answering a security question ("is this safe?", "how do I store this?").

**Not for:** what the LGPD requires from the business (`lgpd`); designing audit logs (`trilha-auditoria`); implementing login, sessions and 2FA (`auth`); where and how secrets are stored and rotated (`segredos-config`); tenant data model (`multi-tenant`); upload pipeline details (`upload-arquivos`). This skill checks that those are done safely and hands off the building.

## Modes
- **build** — writes code or config that follows the Rules below (validation, headers, rate limits, safe queries) and explains the invariant each one enforces
- **review** — audits an existing system, file or diff for security only; output follows the Review Report in `../diretor/references/contract.md`, with the evidence rules below
- **plan** — as head of security for a new project; output follows the Department Plan in the same contract
- **audit** (extra, review variant) — the full 6-phase audit in the Workflow (audit) section; only when the user explicitly asks for a "full", "complete" or "end-to-end" security audit or pentest. If it is unclear whether the user wants a quick review or the full audit, ask one question before creating any file.

## Core principles
1. **A finding is a crossed boundary, not a missing best practice.** Name the lower-trust actor, what they can submit, the control that should stop it, the resource affected and the observable result. If you cannot, it is a hardening note, not a finding.
2. **Enforce on the server, at the last trusted decision point.** The browser, the UI and "internal" callers are not controls. Authorization lives next to the data access.
3. **Secure by default beats secure by remembering.** Prefer framework defaults, parameterized queries, allow-lists and one shared helper over per-route care.
4. **Evidence over assumption.** Proxy, WAF, CDN, IdP and cloud policy are real controls, but if they are not visible in the repository do not assume them present or absent: mark the fact "needs validation" with the exact check an owner can do.
5. **Read-only and local.** Reviews read code. Never test against production, third-party services or real patient data; use dummy accounts and local fixtures.
6. **Calibrate severity by demonstrated impact.** If you cannot state the concrete damage, the severity is lower than it feels.

## Workflow (build)
1. Read the Project Profile (stack, tenancy, data sensitivity, hosting). Result: the list of boundaries that exist (browser to API, API to database, API to third parties, webhooks in, jobs, uploads, admin).
2. For each boundary write one line: who can send what, what must be true before we trust it. Result: a short trust-boundary table (can be a comment block in the PR).
3. Pick the matching rule groups below and implement them with shared helpers (one validation layer, one authorization function, one HTTP client wrapper for outbound calls).
4. Add a test per invariant: a request without a session is rejected; user A cannot read tenant B's record; the oversize body is rejected; the unknown field is dropped.
5. Run the dependency and secret scans (Rules 36-41) and fix or document findings.
6. Summarize: invariants added, tests added, anything left as an owner-observed fact.

## Workflow (audit)
Use only on explicit request for a full audit. Keep it source-first and read-only.
1. **Setup.** Confirm the target path, the commit and whether the tree is dirty. Choose the output folder outside the repository (for example `~/forja-audits/<repo>/run-<N>`); inside the repo only if the user picks it and it is git-ignored. Show the plan and ask before creating files.
2. **Reconnaissance.** Map principals, entry surfaces, trust boundaries, data stores and derived copies (cache, search, exports, logs, backups), deployment facts that source cannot prove. Read `references/reconnaissance.md`.
3. **Hunting by area.** Split by surface (access control, injection, auth and sessions, files and URLs, business logic, data isolation, client side, cloud and CI, availability). Load only the reference files that match the stack. Read `references/hunting.md`.
4. **Independent validation.** Every candidate is re-checked by a fresh reader (a separate subagent when available) that tries to refute it from source. Verdicts: `confirmed`, `needs_validation` (exact missing fact plus a safe check), `rejected`. Read `references/validation-and-reporting.md`.
5. **Report.** Write `REPORT.md` (summary, confirmed table with severity, needs-validation table without severity, hardening notes, coverage and what was not covered) and `findings.json` in the output folder. A clean run may have zero confirmed findings; say so and state the coverage limits.
6. **State the coverage honestly.** A quick or scoped audit is partial; never imply "the rest is fine".

## Rules

### Trust boundaries and input
1. Validate every external input on the server with a schema (for example Zod) at the edge: type, length, range, format, allowed values. Reject on failure; do not "fix up" silently.
2. Use allow-lists (known fields, known enum values) and drop or reject unknown fields. Never spread a request body into a database write (mass assignment): pick fields explicitly.
3. Cap sizes everywhere: JSON body (default 100 KB unless a route needs more), file size, array length, pagination `limit` (max 100), string length, nesting depth.
4. Validate after decoding and normalizing (Unicode, percent-encoding, case) and use the normalized value afterwards. Validate and use the same value.
5. Treat data from your own database, queue or cache as untrusted when it was written by users: stored input is the source of second-order injection.

### Injection and output encoding (OWASP A05)
6. Use parameterized queries or the ORM's bound parameters for every query. In Prisma, `$queryRaw` with the tagged template is safe; `$queryRawUnsafe` and string concatenation are not. Never build SQL from field names, sort keys or table names taken from input: map them from an allow-list.
7. Never pass user input to a shell. Use `execFile`/`spawn` with an argument array and no shell; prefer a library over a subprocess.
8. Encode output for its context. React escapes text by default; treat `dangerouslySetInnerHTML`, `innerHTML`, `href`/`src` with user URLs (`javascript:`), and Markdown or HTML renderers as sinks that need a sanitizer (for example DOMPurify) or a scheme allow-list (`http`, `https`, `mailto`).
9. Never use `eval`, `new Function`, `vm` or a template engine with user-controlled templates. Never deserialize untrusted data into objects with behavior.
10. Guard against prototype pollution: reject `__proto__`, `constructor` and `prototype` keys in deep merges and path-based setters; use `Object.create(null)` or `Map` for user-keyed data.

### Access control and tenant isolation (OWASP A01)
11. Deny by default. Every route requires an authenticated session unless it is explicitly listed as public; enforce this in one middleware, not per handler.
12. Authorize on every request for the specific resource: "may this user perform this action on this record?". Authenticating is not authorizing. Check in the service layer, next to the query.
13. Scope every query by tenant and owner from the session, never from the body or URL. In multi-tenant PostgreSQL consider row-level security as a second layer (see `multi-tenant`).
14. Look at all doors to the same state: list, count, export, bulk, import, background job, admin, legacy route, GraphQL or tRPC alias. The effective policy is the weakest door.
15. Use unguessable ids (UUID) for external references, but never treat them as authorization. Return 404 (not 403) when revealing existence would leak data.
16. Never trust a client-supplied role, price, tenant id, `userId` or `isAdmin`. Derive them on the server.
17. Require re-authentication or a fresh session for sensitive actions (change email, change password, delete account, export data, change role).

### Secrets and configuration (OWASP A02, A04)
18. Keep secrets out of the repository, client bundles, logs, URLs, error messages and container images. Only variables explicitly exposed to the browser (for example `NEXT_PUBLIC_*`) are public, so never put a secret in them.
19. Commit `.env.example` with names only; ignore `.env*` in `.gitignore` and `.dockerignore`. Run a secret scanner (gitleaks or trufflehog) in CI and as a pre-commit hook.
20. If a secret was ever committed, treat it as leaked: rotate it first, then clean history. Rotation is the fix; deleting the commit is not.
21. Fail closed on missing configuration: the app must refuse to start when a required secret is absent; never fall back to a default key or "dev" mode.
22. Compare secrets and tokens in constant time (`crypto.timingSafeEqual`) and generate them with a CSPRNG (`crypto.randomBytes`, `crypto.randomUUID`), never `Math.random`.
23. Use TLS everywhere, including to the database and internal services when they cross a network. Do not disable certificate verification (`NODE_TLS_REJECT_UNAUTHORIZED=0`).

### HTTP headers, CORS and CSRF (OWASP A02)
24. Send at least: `Strict-Transport-Security: max-age=31536000; includeSubDomains` (add `preload` only when sure), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Content-Security-Policy` (start in report-only, then enforce; avoid `unsafe-inline` for scripts, prefer nonces), `frame-ancestors 'none'` (or an allow-list) instead of relying on `X-Frame-Options`, and a restrictive `Permissions-Policy`. In Next.js set them in `next.config` headers or middleware; remove `X-Powered-By`.
25. Set `Cache-Control: no-store` on responses with personal or health data and on authenticated API responses so shared caches never keep them.
26. CORS: allow-list exact origins; never reflect the `Origin` header blindly; never combine `Access-Control-Allow-Credentials: true` with a broad or reflected origin. Do not use CORS as authorization.
27. For cookie-authenticated mutations require CSRF defence: `SameSite=Lax` or `Strict` plus an Origin check or token for state-changing requests; never change state on GET.
28. Cookie flags for sessions: `HttpOnly`, `Secure`, `SameSite=Lax` (or `Strict`), narrow `Path`, no `Domain` unless subdomains truly share the session; prefer the `__Host-` prefix. Details in `auth`.
29. Redirect targets (`next`, `returnTo`, `redirect`) must be relative paths or match an allow-list of hosts; reject `//host`, backslashes and other schemes.

### Rate limiting and availability
30. Rate-limit by the correct key: login by account and IP, password reset and OTP by account, public forms by IP, expensive endpoints by user or tenant. Return 429 with `Retry-After`.
31. Use a shared store (Redis, database) so limits hold across instances; in-memory counters reset on deploy and per instance.
32. Trust `X-Forwarded-For` only from your own proxies; otherwise clients choose their own IP and bypass the limit. Configure the proxy to overwrite the header.
33. Bound work before authentication: body size, timeouts, regex complexity, decompression ratio, GraphQL depth, number of items per request. Set timeouts on every outbound call (default 10 s) and a limit on retries.
34. Queue and job consumers: cap retries, use a dead-letter queue, make handlers idempotent, quarantine poison messages.
35. Webhooks in: verify the provider signature on the raw body, check the timestamp window, deduplicate by event id (see `integracoes-webhooks`).

### Dependencies and supply chain (OWASP A03)
36. Commit the lockfile and install with `npm ci`/`pnpm install --frozen-lockfile` in CI. Review new dependencies: maintainer, downloads, install scripts, licence.
37. Run `npm audit` (or `pnpm audit`) and a SCA tool in CI; fail the build on high and critical issues with a reachable path; track the rest. Enable Dependabot or Renovate (see `atualizar-dependencias`).
38. Pin GitHub Actions to a full commit SHA, set `permissions:` to read-only by default, never run untrusted pull-request code with secrets (`pull_request_target` plus checkout of the PR head is the classic mistake), and never interpolate `github.event.*` text directly into a shell step.
39. Pin container base images by digest, run as non-root, copy only what is needed (`.dockerignore`), and scan images.
40. Verify release artifacts the same way they were built: promote the same immutable digest that was tested.
41. Disable or review npm install scripts for unfamiliar packages (`--ignore-scripts` where possible).

### URLs, files and outbound requests
42. SSRF: when the server fetches a user-supplied URL (webhook URL, avatar URL, import), allow only `https`, resolve DNS and block private, loopback, link-local and metadata ranges (`10/8`, `172.16/12`, `192.168/16`, `127/8`, `169.254/16`, `::1`, `fc00::/7`), re-check after every redirect or disable redirects, and pin the resolved IP for the connection.
43. Files: never build paths from input; resolve and check the result stays inside the base directory; store uploads outside the web root with generated names; validate type by content, not by extension; set size limits; serve with `Content-Disposition` and `nosniff` (details in `upload-arquivos`).
44. Archives: reject entries whose resolved path leaves the target directory (zip slip) and cap total uncompressed size and entry count.

### Errors, logging and data exposure (OWASP A09, A10)
45. Return generic errors to clients and log the detail with a request id. Never return stack traces, SQL, file paths or whether an account exists (same message and similar timing for "unknown user" and "wrong password").
46. Handle exceptional conditions explicitly: every `catch` either recovers safely or fails closed; never fall through to "allowed" on an error; use timeouts and transactions so partial failure cannot leave a half-applied state.
47. Never log passwords, tokens, session ids, full card numbers, health data content or full request bodies of sensitive routes; redact by field name at the logger.
48. Log security events (login success and failure, permission denied, role change, data export, secret or config change) with actor, target, time and result, and alert on bursts (see `trilha-auditoria`, `observabilidade`).
49. API responses return only the fields the caller may see (explicit DTOs); never serialize a database row directly.

### Cryptography
50. Do not invent cryptography. Use well-reviewed libraries and modern defaults: AES-256-GCM or ChaCha20-Poly1305 for encryption (unique random nonce per message), SHA-256 or better for hashing, Argon2id for passwords (see `auth`), Ed25519 or ECDSA P-256 for signatures.
51. Encrypt sensitive fields at rest only with keys managed outside the database (KMS or an environment secret), version the key id in the ciphertext so rotation works.
52. For JWT: pin the algorithm on the server, verify signature, `exp`, `iss` and `aud`, never accept `alg: none`, and do not use JWT as a session store you cannot revoke.

### Review mode and reporting
53. Every finding needs evidence: file and line, or the command output, or the proven absence. No evidence, no finding.
54. Classify each candidate as `confirmed` (full source trace and a bounded local proof or an unambiguous source reading), `needs_validation` (the decisive fact lies outside the repository: name it and give a safe check) or `rejected`. Only confirmed items get a severity.
55. Severity anchors: **critical** unauthenticated code execution, full data-store access or takeover of arbitrary accounts; **high** authentication bypass, cross-tenant read or write, stored XSS affecting other users, authenticated code execution; **medium** a real boundary violation with limited blast radius or unusual preconditions; **low** non-secret information disclosure or effort-heavy effects. Missing headers, missing rate limits and outdated dependencies are low or hardening unless an exploitable path is shown.
56. Do not report self-impact (a user attacking their own account), intended behavior of a privileged role, or a CVE in a dependency whose vulnerable code is not reachable, as vulnerabilities; record them as hardening notes.
57. For each confirmed finding give the invariant that must hold and the smallest source change that enforces it at the last trusted decision, plus a regression test.
58. Never run exploit payloads against production, shared or third-party systems, and never against real patient data. Local fixtures, dummy tenants and dummy secrets only. Any step that changes production state needs the user's explicit confirmation first.

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Every non-public route enforces authentication in one place | Read middleware/route config; request without session returns 401 | critical |
| 2 | Resource-level authorization on every read and write (no IDOR) | For each handler, find the ownership/tenant check next to the query | critical |
| 3 | Queries scoped by tenant from the session, not from input | grep for queries lacking the tenant filter; test with two dummy tenants | critical |
| 4 | No SQL built by string concatenation; no `$queryRawUnsafe` with input | `grep -rn "queryRawUnsafe\|\\$executeRawUnsafe"`; read each hit | critical |
| 5 | No shell, `eval`, or `new Function` with input | grep `exec(`, `child_process`, `eval(`, `Function(` | critical |
| 6 | Input validated by schema at every entry point, unknown fields rejected | Read handlers; send extra fields and oversize bodies in a test | high |
| 7 | No mass assignment (body spread into DB write) | grep for `...req.body`, `data: body` | high |
| 8 | Output sinks safe (`dangerouslySetInnerHTML`, `innerHTML`, user hrefs) | grep and trace the source of each value | high |
| 9 | No secrets in repo, history, bundles or logs | Run gitleaks/trufflehog; inspect client bundle env | critical |
| 10 | App fails closed when a secret is missing | Start without the env var; check for default keys | high |
| 11 | Security headers present (HSTS, nosniff, CSP, frame-ancestors, Referrer-Policy) | `curl -sI` the deployed or local app | medium |
| 12 | CORS allow-list exact; no reflected origin with credentials | Read CORS config; send a foreign Origin header locally | high |
| 13 | CSRF defence on cookie-authenticated mutations | Check SameSite and Origin/token checks; no state change on GET | high |
| 14 | Rate limits on login, reset, OTP, signup, expensive routes; correct client-IP source | Read limiter config and proxy trust settings | high |
| 15 | Open redirects blocked | Test `next=//evil.test` against login/logout locally | medium |
| 16 | SSRF controls on server-side fetches of user URLs | Read the HTTP client wrapper: scheme, IP ranges, redirects | high |
| 17 | File path handling and archive extraction confined to a base dir | Read upload/import code; test `../` names locally | high |
| 18 | Errors generic to clients; no stack traces; no account enumeration | Trigger errors locally; compare unknown-user and wrong-password responses | medium |
| 19 | No sensitive data in logs; security events logged | Read logger config and sample logs | medium |
| 20 | Lockfile committed; CI uses frozen install; audit runs in CI | Read CI workflow and lockfile | medium |
| 21 | No known high/critical vulnerability with a reachable path | `npm audit --omit=dev`; check reachability | high |
| 22 | CI workflows safe (SHA-pinned actions, read-only token, no untrusted code with secrets, no unsanitized `github.event` in `run`) | Read `.github/workflows/*` | high |
| 23 | Webhook endpoints verify signature on raw body and deduplicate | Read the handler | high |
| 24 | Cookies: HttpOnly, Secure, SameSite, narrow scope; sessions rotate on login and are revoked on logout and password change | Read cookie config; inspect `Set-Cookie` locally | high |
| 25 | JWT verification pins algorithm and checks `exp`, `iss`, `aud` | Read verification code | high |

## Plan: what this department delivers
- **Foundation:** trust-boundary table; threat model for the top 5 assets (patient records, credentials, payments, tenant isolation, uploads); validation layer; deny-by-default authorization; secret scanning and `.env` hygiene; security headers; lockfile and audit in CI; safe logger with redaction.
- **MVP:** rate limiting on auth and public endpoints; CSRF and CORS policy tested; SSRF-safe HTTP client; webhook signature checks; dependency update bot; SHA-pinned CI workflows; security tests for tenant isolation (two dummy tenants); error handling that fails closed.
- **Growth:** CSP enforced with nonces; periodic security review per release (review mode) and a full audit before large customers or major features; bug-report channel (`security.txt`); penetration test by a third party; alerting on security events; key rotation schedule.
- **Decisions the user must make:** how strict the CSP is at launch (report-only first is the recommendation); who receives vulnerability reports; whether to buy an external pentest before the first paying clinic; which scanner stack (gitleaks, `npm audit`, CodeQL, Semgrep) fits the budget.
- **Dependencies:** `auth` (identity), `multi-tenant` (isolation), `segredos-config` (storage), `lgpd` (what is sensitive), `trilha-auditoria` (events), `observabilidade` (alerts).

## Anti-patterns
- Reporting "missing header" or "no rate limit" as high severity with no exploitable path; report as hardening and say what would make it a finding.
- Checking permissions only in the UI or only on the list endpoint; enforce them in the service layer for every door.
- Validating in the client "for security"; client checks are UX, server checks are security.
- Using 403 vs 404, error text or response time that reveals whether a record or account exists.
- "We use a WAF" as a reason to skip input validation; a WAF is a seatbelt, not the brakes.
- Fixing a leaked secret by deleting the commit instead of rotating it.
- Testing an exploit on production "just to confirm"; use a local copy with dummy data.
- Treating `npm audit` output as a to-do list without checking reachability and fix availability.
- Rolling your own JWT, session or crypto code; use the library and its secure defaults.

## Handoffs
- `auth`: login, sessions, passwords, 2FA, roles; this skill reviews them with Rules 11-17, 28 and 52.
- `multi-tenant`: tenant model and row-level security; this skill tests that isolation holds (Rule 13, checklist 3).
- `segredos-config`: storage, injection and rotation of secrets (Rules 18-21).
- `lgpd`, `trilha-auditoria`: what personal data must be protected and which events must be recorded.
- `upload-arquivos`, `integracoes-webhooks`: file and webhook handling details.
- `atualizar-dependencias`, `git-seguro`, `lancar`: dependency updates, repository guardrails, pre-release security gate.
- `incidentes`: when a confirmed critical finding is already exploited or data may have leaked.
- `revisar`, `auditar-repo`: general code review and repository health; they call this skill for the security part.
- `verificar`: confirms a fix with a regression test.

## References
Read only the files that match the target. All are adapted in my own words from the MIT-licensed Cloudflare security-audit skill.
- `references/attack-classes.md` — core classes: injection, access control, files and URLs, crypto, business logic, feature abuse, chained issues, "obvious things" sweep. Read for any review.
- `references/web-protocol-and-auth.md` — HTTP framing and caching, CSRF, sessions, JWT, OAuth/OIDC, SAML, MFA, passkeys, recovery, API keys, mTLS. Read for web apps and APIs.
- `references/data-isolation-and-lifecycle.md` — tenant isolation, derived copies, export and restore, deletion. Read for multi-tenant or health data.
- `references/client-side.md` — DOM XSS, postMessage, CORS, WebSocket, service workers, browser storage. Read for SPAs and Next.js frontends.
- `references/cloud-and-deployment.md` — IAM, ingress, containers, secrets lifecycle, storage and events. Read when the repo has infrastructure code.
- `references/supply-chain-and-release.md` — dependencies, CI, release and update trust. Read for CI and release reviews.
- `references/resource-exhaustion-and-availability.md` — abuse of CPU, memory, quotas, retries. Read for public APIs and queues.
- `references/protocols-rpc-and-messaging.md` — gRPC, GraphQL, queues, webhooks. Read when services talk to each other.
- `references/ai-and-llm.md` — prompt injection, tool abuse, MCP. Read when the product embeds an LLM (see `ia-no-produto`).
- `references/desktop-mobile-and-local-ipc.md` — deep links, webviews, local IPC. Read only for mobile or desktop apps (see `mobile-pwa`).
- `references/memory-safety-and-binary.md` — native code, parsers, kernels. Rarely needed for a TypeScript SaaS; read only if native modules or FFI are used.
- `references/reconnaissance.md` — how to map a target before an audit.
- `references/hunting.md` — method for finding invariant failures and the candidate gate.
- `references/validation-and-reporting.md` — verification, verdicts, severity calibration, report layout.

## Sources
- [OWASP Top 10:2025](https://top10.owasp.org/2025/) — current category list (A01 Broken Access Control through A10 Mishandling of Exceptional Conditions) used to organize the rules.
- [OWASP ASVS 5.0.0](https://asvs.owasp.org/) — requirement style and chapter structure; cite requirements with the version.
- [CWE Top 25 (2025)](https://cwe.mitre.org/top25/) — weakness identifiers for findings.
- [OWASP Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) — cookie attributes, `__Host-` prefix, renewal after privilege change.
- [OWASP Secure Headers Project](https://owasp.org/www-project-secure-headers/) — header guidance (values chosen by me; the page itself lists no values, so confirm against the project repository).
- [cloudflare/security-audit-skill](https://github.com/cloudflare/security-audit-skill) — MIT licence, Copyright (c) 2025-2026 Cloudflare, Inc. Evidence rules, severity anchors, audit phases and the 14 reference topics are paraphrased and condensed in my own wording; no file is copied.
- Addy Osmani, `security-and-hardening` (agent-skills, MIT) and ECC `security-review` (MIT): general hardening checklist ideas, merged and reworded.
