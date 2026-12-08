# Caching — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [MDN: HTTP caching](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching) — private vs shared caches, Cache-Control directives, ETag validation, Vary, heuristic caching, authenticated content, recommended patterns (`s-maxage` behaviour is general HTTP knowledge, not from this page).
- [web.dev: stale-while-revalidate](https://web.dev/articles/stale-while-revalidate) — meaning and use of the directive.
- [Azure Architecture Center: Cache-Aside pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside) — read and write paths, why invalidate after the store update, TTL and eviction, consistency issues, when not to use, write-through contrast, no sensitive data.
- [Redis docs: Key eviction](https://redis.io/docs/latest/develop/reference/eviction/) — `maxmemory`, `allkeys-lru` as default for caches, `noeviction`, not mixing cache and persistent data, hit-rate formula from `INFO stats`.
- [Redis: Cache stampede prevention](https://redis.antirez.com/fundamental/cache-stampede-prevention.html) — `SET NX PX` lock with token check, early refresh (X-Fetch), serving stale.
- [Cloudflare blog: Sometimes I cache](https://blog.cloudflare.com/sometimes-i-cache/) — cache lock vs probabilistic early revalidation, and the note that most services do not need it.
