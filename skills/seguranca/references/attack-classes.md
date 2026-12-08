# Core attack classes

> Adapted in my own words from cloudflare/security-audit-skill (MIT, Copyright (c) 2025-2026 Cloudflare, Inc.). Not a copy.

Read for any review. Pick the classes that fit the application type; not every class applies. Keep validation to source reading and bounded local fixtures with dummy data.

Verdict rule: `confirmed` needs the full boundary and a meaningful result shown by source plus bounded validation. `needs_validation` is for a decisive fact outside the repository (deployment, provider, identity or runtime); state the missing fact and a safe check.

## Injection
Trace untrusted input from entry to a dangerous sink. Sinks depend on the app: SQL, HTML, shell, template engines, file paths, redirects, deserialization, log lines, LDAP/XPath, search queries.
- Do not stop at direct paths. Look for second-order injection: data stored safely, later read and used in a dangerous context by other code.
- Look at field names, keys, headers and metadata, not only values.
- Look at secondary systems that receive the data: logs, caches, search indexes, analytics, e-mail templates, PDF generators.

## Access control
Verify the caller cannot act outside its authority: the right permission, for the right resource, through the right mechanism.
- Is there another path to the same state change that checks a weaker permission?
- Can a body field override what the permission system meant to restrict (role, owner, tenant)?
- Do endpoints check authentication but forget authorization?
- Does one resource have several access paths with different checks?
- Do bulk, batch, export and import operations enforce per-item permissions?
Split complex models into two reviews: authentication bypass versus authorization logic.

## Resources and files
- Path traversal, including symlinks, encodings and null bytes.
- SSRF, including redirects, DNS rebinding and URL parser differences.
- Unsafe deserialization, archive extraction (zip slip), temporary files.
- Races on files (check then use).

## Cryptography and secrets
- Weak randomness for tokens, keys and nonces; hard-coded secrets; secrets in logs, errors, URLs or client responses.
- Broken key derivation, missing HMAC check, nonce reuse, ECB mode, unauthenticated encryption, static IVs.
- Timing differences when comparing secrets.
- What happens when a crypto operation fails: does the error path silently fall back to no crypto?

## Business logic
Scanners miss these; read each major workflow.
- State machine: can steps be skipped, repeated or reversed? If step 2 of 3 fails, is step 1 undone?
- Races with business impact: double spend, double approval, lost update where check and act are not atomic.
- Numbers: negative, zero, overflow, rounding, string-versus-number coercion.
- Is it the right check for the business rule, not just any check?
- Implicit trust: data from storage or config assumed safe because "we validated on the way in", though another path wrote it.
- Time: expiry, scheduling, rate windows, clock skew, time zones, exact boundary moments.
- Defaults: security posture when config is missing, a flag is off, a dependency is down, or a migration is half done.

## Feature abuse and data leakage
Legitimate features used for something else.
- Export or backup that includes data above the requester's access, other tenants, deleted or draft content, old revisions.
- Import or restore that overwrites data, skips validation or writes into collections the user cannot write.
- Search, filter and sort as an oracle for hidden content or hidden fields.
- Different errors, timings or sizes for "does not exist" versus "no access"; enumeration through reset, invite or signup.
- Preview and draft tokens that unlock more than one item; drafts visible in search, feeds, sitemaps; CDN caching private pages.
- User-set webhook or callback URLs that the server fetches (SSRF).

## Chained issues and trust boundaries
- Map what a low-privilege principal can read, write, invoke and keep, then connect only concrete outputs to later trust decisions.
- Compare what component A guarantees with what component B assumes (truncation, type coercion, normalization, tenant scope).
- Second-order use: a field name becoming a path, a slug becoming a file name, escaped text entering raw rendering.
- Capability growth: tokens, API keys, plugins or agents becoming broader after delegation, refresh, caching or role change.
- Ordering windows: setup, migration, soft delete, revoke versus cache expiry, check versus use.
- Rollback and recovery (undelete, restore, revision rollback) must re-apply current ownership and authorization.

## Wildcard
Read code that looks boring or half finished: experimental, compatibility and fallback paths get the least review. Use the API the way the UI never would. Look for undocumented routes, parameters and headers; feature combinations nobody designed; reverted security fixes and commented-out checks in history; actions by valid users that hurt others or cost the operator money; irreversible operations without confirmation; environment assumptions (clock, DNS, local database); and what the tests do not cover. If a comment says "this is safe because...", verify it.

## Obvious things sweep (be literal and complete)
- Hard-coded passwords, keys, tokens; `-----BEGIN` blocks; default credentials; seed data that works in production.
- `TODO/FIXME/HACK` mentions of auth or validation.
- Debug or dev mode reachable in production; unprotected `/debug`, `/admin`, `/metrics`, `/env`, `/health` details.
- `.env`, `*.pem`, `*.key`, `credentials.json` in the repo; `.gitignore` coverage.
- Unpinned dependencies; known vulnerabilities in the lockfile.
- `eval`, `exec`, `child_process`, `new Function`, `vm`, dynamic `import()` with input.
- CORS `*`, or credentials with a broad origin; cookies without `HttpOnly`, `Secure`, `SameSite`.
- Open redirects (`redirect`, `return`, `next`, `url`, `goto`, `continue`); HTTP-only endpoints.
- Stack traces, internal paths or SQL in production errors.
A flag is not a finding: trace the impact first (for example, a missing `HttpOnly` matters only if the cookie holds a session and nothing needs to read it).
