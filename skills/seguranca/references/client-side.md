# Client side and browser

> Adapted in my own words from cloudflare/security-audit-skill (MIT, Copyright (c) 2025-2026 Cloudflare, Inc.). Not a copy.

Read when trust decisions or untrusted rendering happen in the browser: SPAs, Next.js frontends, extensions, webviews, service workers, offline apps. These paths include sources the server never sees: URL fragment, `window.name`, `postMessage`, cached content. Server-side CSRF, sessions and callbacks are in `web-protocol-and-auth.md`.

## Discipline
- A client-side candidate needs a controllable source and an executing or disclosing sink; show attacker-influenced data reaching the sink.
- The impact must reach a victim's session, another origin or shared storage. Injecting into your own page or leaking your own data is not a finding.
- Framework escaping, same-origin policy, CSP, COOP/CORP, service-worker scope and `noopener` defaults are real controls; verify them before assigning impact.
- Browser storage is shared by origin and can outlive login. Identify who writes, who reads and what clears each record (logout, account switch, worker lifecycle).
- If a deployed header, extension permission or browser version decides it, use `needs_validation`.

## DOM and object state
- **DOM XSS:** trace `location`, `document.referrer`, `window.name`, message data and storage into `innerHTML`, `outerHTML`, `document.write`, string-evaluating APIs, executable URLs, jQuery HTML helpers or framework escape hatches (`dangerouslySetInnerHTML`). Normal framework interpolation is not a finding.
- **DOM clobbering:** injected `id` or `name` attributes that shadow a global or config object later trusted by code; needs both markup that keeps the attribute and a security-relevant use.
- **Prototype pollution:** an attacker key reaching deep merge or path assignment, plus a reachable gadget that turns the polluted property into an authorization, execution, navigation or rendering change. Pollution without a gadget is not enough.

## Cross-origin messaging and network
- **`postMessage`:** handlers need an exact origin allow-list (and `event.source` when frames share an origin); substring, prefix or unanchored-regex checks are not checks. On send, never use `*` for sensitive data.
- **WebSocket:** an upgrade that accepts cookies from any origin without an `Origin` check or channel token lets a visited page read or change data as the victim.
- **Credentialed CORS:** reflected or weakly matched `Origin` with credentials and sensitive responses; a bare wildcard with credentials is rejected by browsers.

## Service workers and storage
- **Registration and scope:** attacker-influenced content becoming the worker script, over-broad `Service-Worker-Allowed`, or unverified imports on update.
- **Cache identity confusion:** personalized responses cached without account, tenant or auth state in the key, then served after logout or account switch (check fetch routing, cache names, navigation and offline fallbacks).
- **Storage disclosure:** tokens, private responses or drafts left in `localStorage`, `sessionStorage`, IndexedDB or Cache Storage and readable by a less-trusted same-origin component, or used after revocation. Storing a token alone is not a finding.
- **Cross-tab confusion:** `storage` events, `BroadcastChannel` or shared workers carrying identity or commands between tabs without binding to the current session; stale tabs overwriting newer auth state.

## Cross-site leaks and navigation
- **XS-Leaks:** an attacker page distinguishes protected state through load or error events, frame state, redirects, timing, cache state or response size while the browser sends victim cookies; needs one concrete secret predicate (for example "does this private object exist?").
- **Opener and window state:** retained `window.opener` or named windows that disclose state or influence privileged navigation; check COOP, `noopener`, exact origin.
- **Clickjacking:** a state-changing action that can complete inside a frame because `frame-ancestors` or equivalent is missing; headers on read-only pages are hardening.
- **Navigation confusion:** a client-side redirect from a user source without scheme and host policy (`javascript:`, `data:`); reverse tabnabbing only where the code keeps the opener.

## Universal moves
- Start from sinks (DOM, navigation, workers, messages, storage) and trace back to browser-only and server-controlled sources; record the browser policy that should stop it.
- Test account switch, logout, worker update, offline fallback and stale tabs on a local origin with dummy accounts.
- For XS-Leaks, list only predicates proven by source and local browser behavior, then name the header or rendering choice that removes the oracle.

## Validation rules
1. Cite source, sink, browser policy, affected origin or session and the observable change or disclosure.
2. Prototype pollution: prove the recursive write and the gadget. Clobbering: prove the markup survives and the shadowed value is used.
3. Workers and storage: prove an attacker-controlled write reaches another account, tenant or later authorization state.
4. Messaging, CORS, WebSocket, XS-Leaks: show the exact origin check and the exposed state or action; confirm CSP, COOP/CORP, cookies and SameSite do not already block it.
5. `confirmed` only with a full client path and bounded local evidence; otherwise `needs_validation` with the header, permission or browser fact needed.
