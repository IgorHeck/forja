# Application Security — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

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
