# Caching — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Authenticated and personal responses are never `public` or CDN-cacheable | Read headers in responses (`curl -I` with and without auth); CDN rules | critical |
| 2 | Clinical/personal data is not stored in shared cache keys without tenant and user | Grep cache `set` calls and keys | critical |
| 3 | All cache keys include tenant (or are explicitly global) | Read key builders | critical |
| 4 | Cache entries are removed or expire on patient deletion/tenant offboarding | Read deletion code | high |
| 5 | Every entry has a TTL | Grep `set` without `EX`/ttl; `redis-cli --scan` + `TTL` sample | medium |
| 6 | Invalidation happens after the database write, from the owning service | Read write paths | high |
| 7 | Static assets are fingerprinted with long immutable cache; HTML uses revalidation | `curl -I` on assets and pages | medium |
| 8 | Explicit `Cache-Control` on all API responses | Read middleware / sample responses | medium |
| 9 | No `Vary: User-Agent`; no reliance on `Vary: Cookie` at the CDN | Read response headers and CDN config | medium |
| 10 | Redis has `maxmemory` and a suitable eviction policy; cache not mixed with queues | `CONFIG GET maxmemory*` | high |
| 11 | Redis requires auth/TLS and is not publicly reachable | Check config and network rules | critical |
| 12 | Cache failures fall back to the source with a timeout | Read cache wrapper; test with Redis stopped | high |
| 13 | Stampede protection exists for expensive keys | Read loader code | medium |
| 14 | TTL jitter is used for bulk-created entries | Read code | low |
| 15 | Keys carry a version; deploys do not need a flush | Read key builders | low |
| 16 | Hit rate, evictions and latency are measured and visible | Check dashboards/metrics | medium |
| 17 | The cache solves a measured problem (baseline documented) | Look for traces/PR notes | low |
| 18 | Per-process caches hold only short-lived or immutable data | Grep in-memory caches | medium |
| 19 | Entities written outside the app also trigger invalidation | Review scripts/imports | medium |
| 20 | Keys do not contain secrets or unbounded raw input | Read key builders | medium |

## Plan: what this department delivers
- **foundation:** caching policy (what may and may not be cached, including the personal-data rule); key schema with tenant and version; HTTP header defaults in middleware (assets immutable, HTML `no-cache`, authenticated `private`); cache module wrapper with timeout, metrics and kill switch.
- **mvp:** Redis (single instance, `allkeys-lru`, auth) only if a measured bottleneck exists; cache-aside for the top 2-3 hot reads with TTL and invalidation on write; CDN in front of static assets and public pages; hit-rate dashboard.
- **growth:** stampede protection for hot keys, stale-while-revalidate at the CDN, generation counters for group invalidation, separate Redis instances for cache and queues, cache warming, periodic review that removes low-value caches.

Decisions the user usually has to make: whether Redis is needed at all yet (recommend no until a measured bottleneck remains after index and query fixes); acceptable staleness per data type; whether any patient-related data may be cached (recommend no for clinical content, short per-user cache for lookups like permissions); CDN vendor. Depends on `multi-tenant` (key and header rules), `busca` (cached facets), `infra-como-codigo` (Redis and CDN provisioning), `observabilidade` (hit-rate monitoring), `lgpd` (personal data in caches), `auth` (permission caching).
