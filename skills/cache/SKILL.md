---
name: cache
description: "Caching: what to cache, where (HTTP, CDN, Redis, app), keys per tenant, TTL and invalidation. Triggers: cache, Redis, lento repetido, cache-control, caching."
license: MIT
metadata:
  department: arquitetura-dados
  argument-hint: "[review|plan] <slow endpoint, data to cache, or repo path>"
  forja-version: "0.3.0"
---

# Caching

This department owns the decision to keep a copy of data closer to the user and the discipline that keeps that copy correct and safe. The outcome: only data with a measured benefit is cached, every cache entry has an owner, a TTL and an invalidation path, entries are keyed by tenant and version, and no personal or clinical data leaks through a shared cache.

## When to use
- An endpoint, page or query is slow or hammers the database.
- Adding Redis, a CDN or browser caching rules.
- Choosing TTLs and invalidation for existing caches.
- Reviewing for stale data bugs or cross-user leaks.

**Not for:** fixing a missing index or N+1 query (`modelar-banco`, fix first); search indexing (`busca`); session and token storage rules (`auth`); CDN and infrastructure provisioning (`infra-como-codigo`).

## Modes
- **build** — produces the caching design: layers, keys, TTLs, invalidation, headers and code, plus the metrics to prove it works
- **review** — audits caching in an existing system; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of caching for a new project; output follows the Department Plan in the same contract

## Core principles
1. Cache last. First fix the query, the index and the payload size; a cache hides problems and adds a second source of truth.
2. A cache must be safe to lose: the system works (slower) with an empty cache.
3. Correctness before speed: for each cached value decide how stale it may be, in seconds, and who is hurt if it is stale.
4. Personal and clinical data is not cached in shared layers (CDN, shared Redis keys without tenant/user) unless the key and headers make leakage impossible.
5. If you cannot measure the hit rate, you do not have a cache, you have a risk.

## Workflow (build)
1. Read the Project Profile (stack, hosting, CDN, Redis availability, traffic, tenancy). Find the slow or costly path with evidence (traces, `EXPLAIN`, p95 latency).
2. Check that the cause is not a missing index, N+1 or oversized response; fix that first. Result: a baseline number (p95, queries/s).
3. For each candidate, fill the table: data, who can see it (public, tenant, user), change frequency, tolerated staleness, cost to recompute, size.
4. Choose the layer (browser, CDN, application cache, in-process memo, database materialization) with the Rules.
5. Choose the pattern (cache-aside by default), TTL, invalidation trigger and stampede protection.
6. Define the key schema: tenant, version, entity, parameters.
7. Implement behind one small module (`cache.get/set/del`, `remember(key, ttl, loader)`), with metrics and a kill switch.
8. Add tests: hit, miss, invalidation after write, two-tenant isolation, cache down (fallback to source).
9. Deploy, watch hit rate, latency and staleness complaints; adjust TTLs from data.

## Rules

### What to cache
1. Cache data that is read much more often than written, expensive to compute, and tolerant of staleness: public pages and assets, reference data (specialties, plans), computed aggregates, third-party API responses, permission lookups with a short TTL.
2. Do not cache: data that must be exact at the instant (balances, stock being sold, availability of the last appointment slot), per-request unique data (low hit rate), security decisions without a short TTL and an invalidation path, and anything you have not measured.
3. Never cache error responses for long; cache negative results ("not found") with a short TTL (30-60 s) only when lookups of missing items are frequent. Do not cache `null` from a failed load.

### HTTP caching (browser and CDN)
4. Send explicit `Cache-Control` on every response; do not leave caches to guess from `Last-Modified`.
5. Fingerprinted static assets (hash in filename): `Cache-Control: public, max-age=31536000, immutable`.
6. HTML documents and APIs that change: `Cache-Control: no-cache` (store, but revalidate every time) plus `ETag`; the server answers `304 Not Modified` when unchanged.
7. Anything personalized or authenticated (patient lists, records, user profile): `Cache-Control: private, no-cache` at most, and `no-store` for highly sensitive responses (clinical documents, exports, tokens). Remember a cookie alone does not make a response private for a CDN.
8. Do not rely on `Vary: Cookie` or `Vary: Authorization` to separate users at a CDN; configure the CDN to bypass cache for authenticated paths. Avoid `Vary: User-Agent`; use `Vary: Accept-Language` or `Accept-Encoding` only when the response truly varies.
9. For shared caches use `s-maxage` to set a CDN lifetime different from the browser (`public, max-age=60, s-maxage=300`), and `stale-while-revalidate=N` to serve a stale copy while refreshing in the background (`max-age=60, stale-while-revalidate=300`); it is for content that tolerates seconds to minutes of staleness.
10. Never add `public` to a response that depends on `Authorization` unless it really is identical for everyone; it allows shared caches to store and replay it.
11. Version public API paths or add query hashes when changing cached resources, and purge by URL or tag at the CDN on publish; document the purge command.

### Application cache (Redis)
12. Use cache-aside by default: read cache; on miss load from the database, store with a TTL, return; on write update the database first, then delete the key (not update it), so the next read rebuilds. Deleting before the write allows a concurrent read to put the old value back.
13. Use write-through (write database and cache in one operation through a layer) only when read-after-write freshness matters on a read-heavy path and you accept the extra complexity; use write-behind only for data you can afford to lose.
14. Treat Redis as a cache, not as a database: configure `maxmemory` and `maxmemory-policy allkeys-lru` (or `allkeys-lfu`) for cache instances; use `noeviction` only for instances that hold non-cache data (queues, locks) and never mix both on one instance.
15. Store values as compact serialized JSON (or MessagePack) with a short schema version; keep entries small (aim well below 100 KB) and never cache unbounded lists; cache by page or by id list plus per-id entries.
16. Use a client timeout (for example 50-200 ms) on cache calls and fall back to the source on any cache error; a cache outage must slow the system, not stop it.
17. Never use `KEYS *` in production; use `SCAN` and prefer key prefixes plus a version number over mass deletion.

### Keys
18. Build keys as `<env>:t:<tenantId>:v<version>:<entity>:<id>[:<param-hash>]`, for example `prod:t:9f2c:v3:patient:42:summary`. The tenant is always part of the key unless the data is truly global (then use a `g:` prefix on purpose).
19. Include user id (or role) in the key when the content depends on the viewer; include locale or format when the content varies by them.
20. Include a schema/code version so a deploy that changes the cached shape simply misses old entries; bump the version instead of flushing the cache.
21. For list/query caches hash the normalized query parameters (sorted, defaults applied); never build keys from raw user input without length limits.
22. For group invalidation use a tenant-level or entity-level "generation" counter in the key (`...:gen7:...`): incrementing it invalidates all entries of that group without scanning.

### TTLs and invalidation
23. Every entry has a TTL; no unbounded entries. Defaults to start from: reference data 1-24 h, aggregates and dashboards 1-5 min, per-entity reads 1-10 min, permission and feature-flag lookups 30-60 s, negative lookups 30-60 s, third-party API responses per their rate limits. Tune using measured hit rate and staleness tolerance.
24. Add random jitter (+/- 10-20%) to TTLs on entries created together so they do not all expire at once.
25. Combine TTL with event-driven invalidation: delete the keys of an entity in the same code path that writes it (after the database commit succeeds); TTL is the safety net for missed invalidations, not the main mechanism.
26. Invalidate from one place per entity (the service that owns writes), not from scattered call sites; keep a table "entity -> cache keys it affects" in the code or docs.
27. Writes outside the app (SQL scripts, imports, other services) bypass invalidation: run them through the same service or bump the generation counter afterward.
28. Private per-process memory caches (LRU in Node) hold only immutable or very short-lived data (seconds), because each instance has its own copy and they diverge; use the shared cache for anything else.

### Stampede protection
29. Protect expensive keys against many simultaneous misses: a lock around the loader using Redis `SET key token NX PX <ms>` with a short expiry and a release that checks the token, so one request rebuilds while others wait briefly, serve stale or retry.
30. For very hot keys store a logical expiry earlier than the physical TTL and refresh early (probabilistic early recomputation) or serve stale-while-revalidate: return the old value and rebuild in the background.
31. Coalesce identical in-flight loads inside a process (share one promise per key) to cut duplicates cheaply.
32. After a cold start or a flush, warm up the few critical keys gradually instead of letting production traffic do it.

### Personal data and security
33. Do not cache personal or clinical data in shared layers by default. If a measured need exists, cache per user and tenant in the application cache only, with a short TTL (seconds to a few minutes), encrypted transport, access limited to the app network, and no CDN caching.
34. Never cache authorization decisions or tokens beyond their validity; revoke the cache entry when roles change.
35. Never put secrets, full documents or health records in cache keys, or in URLs that a CDN or logs will store.
36. Include cache stores in data-subject deletion and tenant offboarding: deleting a patient must also delete or expire their cached entries (bounded by TTL, or explicit delete).
37. Protect Redis: authentication on, TLS where it crosses a network, not exposed to the internet, ACL users for the app.

### Measuring
38. Track per cache: hit rate (`keyspace_hits / (keyspace_hits + keyspace_misses)` from `INFO stats` or app counters), p95 latency with and without cache, evictions (`evicted_keys`), expirations, memory use, loader duration and error rate.
39. Set a target per cache (for example hit rate above 80% for reference data) and remove caches that do not reach it or add little latency gain; a low hit rate with high evictions means wrong policy or size, a high expiry count means TTLs are too short.
40. Add a kill switch (config flag) to bypass the cache, and log cache decisions at debug level with the key and tenant (no payloads).

## Review and plan modes
In **review** or **plan** mode, read `references/revisao-e-plano.md` (checklist with severities and the deliverables per phase). Do not load it for build work.

## Anti-patterns
- Adding Redis before checking indexes and N+1 queries; fix the query first.
- Updating the cache value on write instead of deleting it (race conditions); delete the key.
- Keys without tenant (`patient:42`); always `t:{tenantId}:...`.
- `Cache-Control: public` on authenticated APIs.
- Infinite TTL as the "solution" to stale data; use invalidation plus TTL.
- Flushing the whole cache on every deploy; version the keys.
- Caching `null` after a failed load; do not cache errors.
- One Redis for cache, queues and sessions with `noeviction` or `volatile-*` mixed in; separate instances.
- Putting patient names in cache keys or CDN URLs.

## Handoffs
- From `modelar-banco`: confirmation that indexes and queries are already fixed.
- With `multi-tenant`: tenant-aware keys and bypass of the CDN for authenticated routes.
- To `busca`: caching of expensive facet counts and suggestions.
- To `infra-como-codigo` and `observabilidade`: Redis, CDN, TLS, monitoring of hit rate and memory.
- To `lgpd`: data classification rules for what may be cached.
- To `auth`: short-TTL permission caching and revocation.

## Sources
Listed in `references/fontes.md` (for maintainers).
