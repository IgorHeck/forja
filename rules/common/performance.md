# Performance (all languages)

Forja rule, always loaded. Skills: `performance`, `cache`, `testes-carga`, `modelar-banco`. Agent: `otimizador-performance`.

## Measure first
- No optimization without a measurement that shows the problem (profiler, slow-query log, `EXPLAIN ANALYZE`, Lighthouse, load test) and a second measurement that shows the gain. Write both numbers in the PR.
- Optimize the hot path the user feels (p95 latency, page load, job duration), not code that looks slow.

## Defaults that prevent most incidents
- Every list endpoint and query is paginated or limited (default page size 20–50, hard maximum ~100–500).
- No N+1: fetch related data with joins, batch loading or `IN` queries; watch ORM lazy loading in loops.
- Index every foreign key and every column used in frequent `WHERE`/`ORDER BY`; check the query plan for new queries on big tables.
- Timeouts on every outbound call (connect ~2–5 s, request ~10–30 s), retries only for idempotent operations, with exponential backoff and jitter.
- Long work (reports, imports, e-mails, integrations) goes to a background job, not the request (skill `jobs-filas`).
- Cache only what is measured as expensive and safe to be stale; key caches by tenant; define invalidation before adding the cache.
- Front-end: lazy-load routes, keep bundles small, avoid re-render storms, images sized and compressed.

## Claude Code itself
- Model choice for agents: Haiku for checklist work and exploration, Sonnet for coding and reviews, Opus for architecture, security and consolidation (skill `modelos`).
- Keep the context lean: path-scoped rules load only for matching files; compact at boundaries; send subagents to read large codebases.
