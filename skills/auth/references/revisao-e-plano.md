# Authentication and Authorization — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Passwords hashed with Argon2id (or scrypt/bcrypt at documented cost), never reversible or fast hashes | Read hash config or `emailAndPassword.password`; inspect a stored hash prefix | critical |
| 2 | Password policy: length at least 15 (or 8 with MFA), max at least 64, no composition rules, breach check | Read policy config and plugin list | medium |
| 3 | Secret is 32+ chars, only in env, not in repo or client bundle; rotation path exists | grep repo and build output; read env setup | critical |
| 4 | Session cookie flags HttpOnly, Secure, SameSite; no wide `Domain` | Inspect `Set-Cookie` locally and in production | high |
| 5 | Session validated on the server in every handler; client-only or cookie-exists checks do not guard data | Read middleware and data-access functions; request without session | critical |
| 6 | Sessions revoked on logout, password change and reset; "sign out everywhere" exists | Read config (`revokeSessionsOnPasswordReset`) and test two sessions | high |
| 7 | Session idle and absolute lifetimes set deliberately for health data; sensitive actions need a fresh session | Read `session` config and guards on sensitive routes | medium |
| 8 | Rate limiting on sign-in, sign-up, reset, OTP and 2FA; shared store; correct client-IP header | Read limiter config; make repeated requests locally | high |
| 9 | Login, reset and sign-up responses do not reveal whether an e-mail exists | Compare responses and timing for known and unknown e-mails | medium |
| 10 | E-mail verification required before access; links single use and expiring | Read config; reuse a link in a test | high |
| 11 | Password reset tokens are random, single use, expire, invalidate other sessions | Read reset flow; test reuse and expiry | high |
| 12 | Account linking only on verified e-mails; trusted providers limited | Read `accountLinking` config | high |
| 13 | OAuth redirect URIs exact; PKCE and state on; secrets in env | Read provider config and provider console list | high |
| 14 | 2FA required for staff roles; enforced on every sign-in method used; backup codes single use | Sign in by each method in a test and observe the 2FA step | high |
| 15 | Passkey `rpID` and origins exact | Read passkey config | medium |
| 16 | Permissions checked on the server by permission name per request, per clinic and per resource | Read the authorization helper and ten sample routes | critical |
| 17 | No role stored on the user for tenant-scoped access; membership table scoped by clinic | Read schema | high |
| 18 | A user of clinic A gets 403/404 on clinic B data (two-tenant test) | Run or read the isolation test | critical |
| 19 | Invitation flow: single use, expiring, bound to e-mail, cannot grant higher role than inviter | Read invitation code and test | high |
| 20 | Last owner cannot be removed or downgraded; role change revokes sessions | Test in a local database | medium |
| 21 | Auth events logged without secrets; alerts on bursts and role changes | Read audit writer and sample log lines | medium |
| 22 | Library pinned, up to date, no known high vulnerability; CSRF and origin checks not disabled | `npm audit`; grep `disableCSRFCheck`, `disableOriginCheck` | high |
| 23 | Admin or impersonation features restricted, logged and time limited | Read admin plugin config if used | high |

## Plan: what this department delivers
- **Foundation:** library and adapter choice; identity model (user, account, session, verification, membership); secrets setup; e-mail and password with verification and reset; session and cookie policy; Argon2id or scrypt cost chosen; rate limits with correct IP source; tenant-scoped membership and the server-side permission helper; auth event writer.
- **MVP:** roles and permissions table for the clinic roles; invitations; Google login (optional, staff); 2FA (TOTP and backup codes) mandatory for staff roles; sign-out everywhere and active-session list; new-device e-mail notices; two-tenant isolation tests; account deletion and data export hooks (with `lgpd`).
- **Growth:** passkeys as the preferred staff sign-in; patient portal sign-in (magic link or e-mail OTP, with its own policy); SSO for larger clinics (SAML or OIDC plugin); admin impersonation with audit; risk-based challenges; periodic access review report of who has which role; session and role dashboards.
- **Decisions the user must make:** library (recommendation: better-auth); whether 2FA is mandatory for staff (recommended yes); idle and absolute session limits (recommended 30 minutes and 8-12 hours for staff); whether patients log in at all in the MVP; which social providers; whether break-glass access is needed. Open question: whether to offer gov.br login for patients; not verified here, check the official gov.br integration terms before planning it.
- **Dependencies:** `multi-tenant` (tenant model), `emails` (verification, reset, notices), `trilha-auditoria` (events), `seguranca` (review), `lgpd` (retention and patient data), `modelar-banco` and `migracoes-banco` (schema).
