---
name: auth
description: "Authentication and authorization department: login, sessions, passwords, OAuth, 2FA, passkeys, organizations and roles. Uses better-auth (TypeScript, Prisma/Drizzle adapters, Next.js) by default and gives library-independent rules: Argon2id password hashing, NIST 800-63B password policy, session cookie flags and lifetimes, rate limiting, password reset and email verification, account linking, RBAC for clinic roles (owner, admin, professional, reception, patient), tenant-scoped membership, login audit trail. Triggers: auth, autenticação, login, cadastro, senha, hash de senha, argon2, sessão, cookie de sessão, 2FA, MFA, TOTP, passkey, OAuth, login social, better-auth, papéis, permissões, RBAC, controle de acesso, recuperar senha, verificar e-mail, organização, convite, authentication, sign in, session, role, permission. Not for: general app security review (seguranca), tenant data isolation (multi-tenant), sending the emails (emails), audit log storage (trilha-auditoria)."
license: MIT
metadata:
  department: backend-integracoes
  argument-hint: "[review|plan] <what to build, or path to auth code>"
  forja-version: "0.2.0"
---

# Authentication and Authorization

This department owns who a user is (authentication), how long that stays true (sessions) and what that user may do (authorization). The outcome it guarantees: passwords are stored with a memory-hard hash, sessions are server-validated cookies with safe flags and revocation, every sign-in path is rate limited and logged, roles are enforced on the server for each resource and tenant, and account recovery is not weaker than login.

## When to use
- Adding sign-up, sign-in, sign-out, e-mail verification, password reset, OAuth (Google), 2FA or passkeys.
- Designing roles and permissions for a clinic system, invitations and organization membership.
- Choosing or configuring an auth library (better-auth default), reviewing an existing login flow, or migrating from hand-written auth.

**Not for:** reviewing the whole application for vulnerabilities (`seguranca`); the tenant data model and row-level isolation (`multi-tenant`); the templates and delivery of verification and reset e-mails (`emails`); long-term audit log design (`trilha-auditoria`); Betha systems and their own login (separate `betha` plugin).

## Modes
- **build** — configures the library, schema, routes, session checks, roles and tests for the requested flow
- **review** — audits an existing auth implementation; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of identity for a new project; output follows the Department Plan in the same contract

## Core principles
1. **Do not hand-write auth.** Use a maintained library with secure defaults and spend your effort on configuration, tests and the roles model. Hand-written crypto and session code is where most breaches start.
2. **The server decides.** A hidden button, a route guard in the client or a cookie that merely exists is not a check. Validate the session and the permission on the server for each request and resource.
3. **Recovery equals login.** Password reset, e-mail change, backup codes and account linking are alternative doors; each must be as strong as the front door.
4. **Be slow for attackers, fast for users.** Memory-hard hashing, rate limits and generic error messages cost an attacker; passkeys and long sessions on trusted devices cost the user nothing.
5. **Least privilege, per tenant.** A role belongs to a membership in one clinic, never to the user globally.

## Workflow (build)
1. Read the Project Profile (framework, database, ORM, hosting, who the users are: staff, patients, both). Result: the list of sign-in methods and user types to support.
2. Decide: library (default better-auth), identity model (user, account, session, verification; membership with role per clinic), and which methods ship at MVP (e-mail and password, Google, 2FA for staff; passkeys later).
3. Install and configure (Rules 1-8): `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` (explicit), database adapter, trusted origins. Generate the schema with the CLI and review the migration before applying it (hand off to `migracoes-banco`).
4. Mount the route handler and create the server and client instances. Result: sign-up and sign-in work locally.
5. Add the controls: e-mail verification, reset, rate limits and IP source, session lifetimes, cookie settings, password policy and breach check (Rules 9-30).
6. Add roles and permissions (Rules 31-40) and one server-side `requirePermission(session, action, resource)` helper used by every route and server action.
7. Add login audit events (Rules 41-44) and the tests in the checklist (wrong password, locked-out, expired session, cross-tenant access, role downgrade).
8. Summarize: configuration, what is left to decide (2FA enforcement, session lengths) and hand-offs.

## Rules

### Library and setup
1. Default to better-auth for TypeScript projects: it covers e-mail and password, social login, 2FA, passkeys, organizations and sessions, and has Prisma and Drizzle adapters (`prismaAdapter(prisma, { provider: "postgresql" })`). Prefer Auth.js, Clerk or another maintained library to hand-written code; if the user already has one, review it instead of replacing it.
2. Generate `BETTER_AUTH_SECRET` with at least 32 high-entropy characters (for example `openssl rand -base64 32`) and keep it only in environment variables, never in the repository or a client bundle. Rotate with `BETTER_AUTH_SECRETS` (versioned secrets) so existing encrypted data keeps working.
3. Set `BETTER_AUTH_URL` (or `baseURL`) explicitly; do not rely on inferring it from the request. Set `trustedOrigins` to the exact origins of your web app and mobile schemes; never use a wildcard.
4. Create the tables with the CLI (`npx auth@latest generate`, or `migrate` for the built-in Kysely adapter) and rerun it after enabling any plugin. Review generated migrations before applying them to a real database.
5. Mount the handler on a catch-all path (`/api/auth/*`; in Next.js App Router `toNextJsHandler(auth)`). When using server actions that set cookies, add the `nextCookies()` plugin as the last plugin.
6. Pin the library version and read its changelog on upgrade; auth libraries ship security fixes often (see `atualizar-dependencias`).
7. Keep `disableCSRFCheck` and `disableOriginCheck` at their default `false`; they remove CSRF and redirect-URL protection.
8. Use the same identity model for staff and patients only if their lifecycles are the same; otherwise keep separate user types (a `kind` field or separate tables) so a patient account can never gain a staff role by data mistake.

### Passwords
9. Hash with Argon2id. OWASP's minimum configurations are equivalent options such as memory 19 MiB with 2 iterations and parallelism 1 (m=19456, t=2, p=1), or 46 MiB with 1 iteration; benchmark on production hardware and raise cost until one hash takes roughly 200-500 ms without hurting login capacity. If Argon2id is unavailable, use scrypt with N=2^17, r=8, p=1; bcrypt only for legacy (work factor at least 10, and a 72-byte input cap).
10. better-auth hashes passwords with scrypt by default (a sound choice). To use Argon2id set `emailAndPassword.password.hash` and `verify` with `@node-rs/argon2` (`algorithm: 2` is Argon2id). Plan a rehash-on-login path when changing algorithm or cost.
11. Password policy follows NIST SP 800-63B: minimum length of 15 characters when the password is the only factor (8 only if it is used with MFA), accept at least 64 characters (better-auth defaults are min 8 and max 128, so raise `minPasswordLength` if passwords stand alone), allow all characters including spaces and Unicode, impose no composition rules, no periodic expiry, and reject passwords found in breach lists or too obvious (service name, user name).
12. Enable the Have I Been Pwned plugin (`haveIBeenPwned()`); it sends only a 5-character hash prefix. Keep the check fail-safe: decide whether an outage blocks sign-up (it throws if the service cannot complete the check) or is logged and allowed.
13. Never store, log, e-mail or return a password or its hash. Never restrict pasting into password fields. A pepper (HMAC key outside the database) is optional defence in depth; if used, store it in the secret manager and plan its rotation.

### Sign-up, verification and enumeration
14. Require e-mail verification before access to patient data: `emailAndPassword.requireEmailVerification: true` and a `sendVerificationEmail` that sends the link (see `emails`). Verification links are single use and expire.
15. Do not `await` the e-mail send inside the auth callbacks (it creates a timing signal that reveals whether an account exists); use `void` and, on serverless platforms, `waitUntil` so the send still completes.
16. Prevent account enumeration: with `requireEmailVerification` on (or `autoSignIn: false`) sign-up returns the same response for existing and new e-mails; use `onExistingUserSignUp` to e-mail the real owner. Make "forgot password" respond identically whether or not the account exists.
17. Never auto-create or auto-link accounts on an unverified e-mail address.

### Sessions and cookies
18. Sessions are server-validated: the cookie holds an unguessable token (better-auth stores the session in the database or secondary storage), not the user data. Prefer this to long-lived self-contained JWTs because it can be revoked.
19. Cookie flags: `HttpOnly`, `Secure` (force with `advanced.useSecureCookies: true` in all deployed environments), `SameSite=Lax` (or `Strict` for staff-only apps), `Path=/`, no `Domain` unless subdomains truly share a session (`crossSubDomainCookies` widens the attack surface). Consider the `__Host-` prefix for custom session cookies.
20. Lifetimes: better-auth defaults are 7 days with refresh every 1 day (`session.expiresIn`, `session.updateAge`) and a "fresh" window of 1 day for sensitive actions (`session.freshAge`). For clinic staff with patient data, recommended starting values are an idle timeout of 30 minutes (OWASP lists 15-30 minutes for low-risk and 2-5 for high-value applications), an absolute limit of 8-12 hours, and `freshAge` of 5-10 minutes; confirm with the user because this trades convenience for risk. Enforce all timeouts on the server.
21. Rotate the session on login, privilege change and password change. Revoke sessions on logout, on password change (`revokeOtherSessions: true`) and on password reset (`revokeSessionsOnPasswordReset: true`, which defaults to false). Offer "sign out of all devices" and a list of active sessions (`listSessions`, `revokeSession`).
22. Require a fresh session (recent sign-in) for sensitive actions: change e-mail, change password, enable or disable 2FA, delete account, export data, change roles.
23. Check the session on the server in every route handler, server action and API; use `auth.api.getSession({ headers })`. In Next.js, middleware or `proxy.ts` that only checks that a cookie exists (`getSessionCookie`) is an optimistic redirect for UX and is not secure; the real check is in the data layer.
24. If `session.cookieCache` is enabled, keep its `maxAge` short (minutes): revocations take effect only after the cache expires.

### Rate limiting and brute force
25. Keep better-auth's rate limiter on in production (defaults: 100 requests per 10 s overall, with stricter rules such as 3 per 10 s for `/sign-in/email` and for `/two-factor/*`); note it only covers client requests, not server-side `auth.api` calls, and is off in development unless `rateLimit.enabled` is set. Use a shared store when running several instances: `rateLimit.storage` accepts `"database"` or `"secondary-storage"` (for example Redis), or a `customStorage` whose `consume` checks and increments atomically.
26. Configure the client IP source correctly: set `advanced.ipAddress.ipAddressHeaders` to the one header your proxy overwrites (for example `cf-connecting-ip`), or `trustedProxies` for `X-Forwarded-For`; otherwise attackers choose their IP and bypass limits. Clients must reach the server only through the proxy.
27. Add per-account throttling on top of per-IP: after about 5 consecutive failures slow down (exponential delay) or require a challenge (CAPTCHA plugin) rather than permanently locking the account, which enables denial of service against real users. NIST only requires limiting consecutive failures on one authenticator to no more than 100.
28. Return the same generic message for wrong password and unknown e-mail ("e-mail or password incorrect").

### Social login, linking, 2FA, passkeys
29. OAuth: use the authorization code flow with PKCE and `state` (the library does this); register exact redirect URIs; store the client secret only in the environment; request the minimum scopes (`openid email profile`).
30. Account linking: keep linking limited to verified e-mails. Set `account.accountLinking.trustedProviders` only for providers whose e-mail verification you trust (Google), consider `disableImplicitLinking: true` so linking happens only from a signed-in settings page, and require a fresh session to link or unlink. A forgotten unverified provider e-mail is a classic account takeover.
31. 2FA with the `twoFactor()` plugin: TOTP by default (30-second codes, one period of drift accepted), single-use backup codes shown once, enable only after the user verifies a first code. Require 2FA for roles that see patient data (decision for the user; recommended). Treat the TOTP URI as a secret and render the QR code locally.
32. Important: better-auth enforces the 2FA challenge on credential sign-in endpoints (e-mail, username, phone number). Magic link, e-mail OTP, social login and passkey sign-ins are not challenged by default; if 2FA is mandatory, add a hook that redirects those sign-ins into your 2FA step, or disable those methods for staff.
33. Passkeys with the `@better-auth/passkey` plugin (built on SimpleWebAuthn): set `rpID` to your registrable domain and `origin` to the exact app origins; keep `registration.requireSession` true so only signed-in users add a passkey; allow several passkeys per user and keep a recovery path. Offer passkeys first to staff, with 2FA or password as fallback.
34. Recovery: password reset tokens are random, single use, short lived (better-auth default is 1 hour, `resetPasswordTokenExpiresIn: 3600`), tied to the user, and invalidate other sessions when used; e-mail change sends a confirmation to the old address as well; backup codes are the 2FA recovery path, never "support will turn it off" without identity proof and an audit entry.

### Authorization and roles
35. Model access as membership: a `membership` row links user, clinic (tenant) and role. The same person can be a professional in clinic A and a patient in clinic B. Never store the role on the user row for tenant-scoped permissions. With the better-auth `organization()` plugin, a clinic is an organization and the member role is the membership role.
36. Default clinic roles (adapt to the product): `owner` (the clinic account holder, billing, can delete the clinic), `admin` (staff and settings, not billing or delete), `professional` (clinical records of their own patients and shared ones per clinic policy), `reception` (agenda, patient registration, no clinical notes), `finance` (invoices and payments, no clinical notes), `patient` (own data only). Keep the role list short; add permissions, not roles, when needs differ.
37. Define permissions as `resource:action` pairs (`patient:read`, `appointment:write`, `record:read`) and map roles to permissions in one table or one access-control definition (better-auth: `createAccessControl(statement)` and `ac.newRole(...)`; note that custom definitions for built-in role names replace their defaults, so spread the default statements when extending). Check permissions, not role names, in code.
38. Enforce on every request: authenticated, member of the clinic in the request, has the permission, and the resource belongs to that clinic (and, for clinical data, to a patient the professional may see). A request without all four fails closed with 403 (or 404 to hide existence).
39. Restrict who can create clinics (`allowUserToCreateOrganization`), who can invite, and which roles an inviter may grant (an admin cannot grant `owner`). Invitations are single use, expire (better-auth's default is 48 hours via `invitationExpiresIn`; keep it short), are bound to the invited e-mail and need acceptance by a signed-in verified user.
40. Last-owner protection: block removing or downgrading the final `owner`; support ownership transfer with fresh authentication. When a membership is removed or a role downgraded, revoke or refresh that user's active sessions for the clinic immediately.
41. Break-glass access (emergency view of a record outside normal permission) is allowed only if the product needs it: requires a reason, notifies the clinic owner, and is logged.

### Login audit and monitoring
42. Record auth events with actor, clinic, IP, user agent, time and result: sign-in success and failure, sign-out, password change and reset, e-mail change, 2FA enable and disable, passkey add and remove, session revoked, role change, invitation sent and accepted, account linked, break-glass access. Never log passwords, tokens, TOTP codes or reset links (see `trilha-auditoria`).
43. Alert on bursts of failures per account or IP, sign-ins from a new country or device for privileged roles, and any role escalation. Tell the user by e-mail about new-device sign-ins, password changes and 2FA changes (see `emails`).
44. Keep auth logs for the retention the clinic needs (decision with `lgpd` and `trilha-auditoria`); they contain personal data (IP, e-mail) and fall under the LGPD.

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

## Anti-patterns
- Storing the role on the user and trusting a `role` field sent by the client; derive it from the membership on the server.
- Protecting pages with a client-side check or a middleware cookie-exists test and leaving APIs open; check in the data layer.
- Long-lived JWTs in `localStorage` as the session; use server sessions in `HttpOnly` cookies.
- Permanent account lockout after N failures (denial of service); use progressive delay and challenges.
- Different error text or timing for unknown e-mail versus wrong password.
- Password rules like "one uppercase, one symbol" and 90-day expiry; use length, breach checks and MFA.
- Letting support disable a user's 2FA by e-mail request; require identity proof and write an audit entry.
- Enabling every plugin "just in case"; each method is another door to secure and review.
- One shared admin account for the clinic team; one person, one account, one role.

## Handoffs
- `seguranca`: general review; this skill supplies the auth-specific rules it checks (sessions, CSRF, rate limits).
- `multi-tenant`: tenant model and row-level isolation behind the membership checks.
- `emails`: verification, reset, invitation and new-device e-mails (send asynchronously).
- `trilha-auditoria`: storage, immutability and retention of the auth events defined here.
- `lgpd`: lawful basis and retention for auth logs, patient identity data, account deletion.
- `segredos-config`: where `BETTER_AUTH_SECRET` and OAuth secrets live and how they rotate.
- `modelar-banco`, `migracoes-banco`: schema generated by the CLI reviewed and applied safely.
- `testar-webapp`: end-to-end login tests with stored auth state per role.
- `pagamentos-polar`: billing owner role and who may change the plan.

## Sources
- [Better Auth documentation (repository docs, MIT)](https://github.com/better-auth/better-auth) — installation, e-mail and password, sessions, cookies, rate limit, 2FA, passkey, organization and access control, account linking, security page; read from the local clone of `docs/content/docs`. Written in my own words; the separate better-auth/skills repository has no licence and was not used.
- [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html) — password length (15 single factor, 8 with MFA), 64-character minimum for maximum, no composition rules or forced rotation, blocklist, failed-attempt limit of at most 100.
- [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) — Argon2id minimum parameters, scrypt and bcrypt settings, pepper.
- [OWASP Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) — cookie attributes, `__Host-`, timeouts, renewal after privilege change.
- [OWASP Top 10:2025, A07 Authentication Failures](https://top10.owasp.org/2025/) — category used to frame the review checklist.
