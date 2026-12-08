# HTTP protocol and authentication

> Adapted in my own words from cloudflare/security-audit-skill (MIT, Copyright (c) 2025-2026 Cloudflare, Inc.). Not a copy.

Read for web apps, APIs, gateways, sessions, JWT, OAuth/OIDC, SAML, MFA, passkeys, recovery and API keys. Access-control review asks "may this principal do this?"; this file asks "can the HTTP or identity layer confuse which principal, request, assurance level or token the operation belongs to?" Split by: request framing and cache, browser authentication, federated identity, strong authentication and recovery, service credentials, session lifecycle.

## Discipline
- Framing and cache findings need two interpretations of the same request, response or cache key: name both components and the normalized value on each side.
- For each credential find the signature or secret check and every binding its role needs: issuer, audience, origin, client, session, principal, resource, assurance, expiry, one-time state.
- `Host`, `Forwarded`, `X-Forwarded-*`, `Origin`, `Referer`, redirect targets, callback state and URLs derived from the request are trust decisions; trace each to the identity or response it affects.
- A missing header, cookie attribute, MFA prompt or rate limit is not a finding alone; require an accepted invalid request, cross-principal impact, assurance downgrade or credential disclosure.
- If the proxy, IdP, browser, certificate or secret is outside the repo, use `needs_validation`.

## Framing and cache
- **Request smuggling:** front end and back end disagree on length or header normalization (duplicate `Content-Length`, `Transfer-Encoding`, HTTP/2 downgrade, CR/LF handling). A single server behind an unseen managed proxy has little source-confirmable surface.
- **Cache poisoning:** an input changes the cached response but is not in the cache key (forwarded host or scheme, cookies, query normalization, language headers).
- **Cache deception:** a private dynamic path is cached as a static asset because of suffix or path-parameter handling; check `Cache-Control` on authenticated pages.
- **Host and forwarded headers:** untrusted host data used for absolute URLs, tenant routing, reset links, callbacks or the client IP. Check that the trusted ingress strips client copies.
- **Header injection:** untrusted data in `Location`, `Set-Cookie` or CSP with control characters.

## Browser sessions
- **CSRF:** every cookie-authenticated mutation (form, JSON, multipart, method override, legacy routes) must reject cross-site requests through token, same-site binding or strict Origin check. `SameSite` helps only for the cookie and contexts actually in use; login CSRF differs.
- **Fixation and invalidation:** rotate the session id on login, MFA completion, privilege change and impersonation; invalidate on logout, password change, revocation and account disable (server sessions, refresh tokens, signed cookies, websockets, caches).
- **Cookie scope:** over-broad `Domain` or `Path`, insecure transport, sibling-cookie conflicts. Bare missing flags are hardening unless a realistic lower-trust origin or network position can gain or replace the credential.

## Federated identity
Establish first whether the component is the authorization server or the relying party; redirect allow-listing belongs to the former, token verification to the latter.
- **JWT:** pin the algorithm and key source on the server; check signature, then `exp`, `nbf`, `aud`, `iss`; treat `kid`, `jku`, `x5u` as untrusted selectors; no decode-without-verify. A token valid for another service is invalid here.
- **OAuth/OIDC:** exact `redirect_uri`, session-bound `state`, PKCE and code binding, ID-token issuer, audience, signature and nonce, binding to the selected provider in multi-provider flows; compare initial, retry, deep-link and account-link routes.
- **SAML:** the signed element must be the one used as identity; safe XML parsing; canonicalization; validity window, audience, recipient, request correlation, replay state.

## MFA, passkeys, account transitions
- **Enrollment and downgrade:** enrolling, replacing, disabling a factor, generating recovery codes and trusting a device need the right prior assurance; a first factor alone must not replace the second.
- **Step-up binding:** a challenge must bind to principal, session, target assurance, operation, expiry and one-time use; compare UI, API, batch, recovery and resumed flows.
- **WebAuthn:** bind challenge, RP ID, expected origin, credential, user handle, algorithm and user verification to the initiating session; at login verify challenge, origin, credential membership and signature.
- **Account linking:** adding a provider, passkey, e-mail or phone needs a current session, proof of the new identity, step-up where policy says so, and callback state bound to the initiating account; review invite acceptance and unlink/relink.
- **Recovery:** reset tokens, support recovery, backup codes, e-mail or phone change are often the weakest door. Verify randomness, user and action binding, expiry, single use, rate control, trusted delivery URL, and invalidation of earlier tokens and sessions. Differences that reveal only public account existence are not automatically findings.

## API keys and mTLS
- **Scope and binding:** a key must not reach more tenants, resources or environments than its record grants, and request parameters must not override that; watch publishable versus secret key confusion, rotation, revocation caches, bulk endpoints.
- **Exposure:** keys in bundles, URLs, redirects, logs, build artifacts. A public identifier called a key is not a secret.
- **mTLS:** never trust certificate identity headers from arbitrary peers; if a proxy terminates mTLS, check only it can connect, it strips incoming identity headers, and the backend binds the sanitized identity.
- **Lifecycle fallback:** expired or revoked certificates must not silently fall back to bearer-only or anonymous operation.

## Universal moves
- Walk issue, store, transmit, consume, refresh, revoke for each credential and challenge, including error, retry, migration, legacy and account-switch paths.
- List every door to the same identity and the same sensitive operation; the effective policy is the weakest path.
- For recovery and linking, draw the account graph before and after; each edge names the current principal, proof of the new identity, assurance, session binding and revocation effect.

## Validation rules
1. Apply a source-visibility gate: proxies, IdP policy, certificates, browser behavior and secrets may be outside the repo.
2. Framing and cache: name both components and the divergent parse or key; show cross-user or private-response impact with local fixtures.
3. Token, MFA, passkey, link, recovery, key and mTLS findings: cite the verification line and the missing binding; prove the server accepts the invalid transition.
4. CSRF: name the ambient credential, the state-changing route, the accepted cross-site request shape, the cookie policy and the missing check. Read-only actions and non-ambient bearer tokens do not qualify.
5. Verify framework defaults and versions; if unknown, `needs_validation`.
6. `confirmed` only with a complete trace and an observable unauthorized identity, state or disclosure.
