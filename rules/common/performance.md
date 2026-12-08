# Performance (all languages)

Always loaded. Skills: `performance`, `cache`, `testes-carga`. Agent: `otimizador-performance`.

- Measure before and after any optimization (profiler, slow-query log, `EXPLAIN ANALYZE`, Lighthouse, load test) and write both numbers in the PR.
- Defaults: every list paginated (20–50, hard max ~500); no N+1; index foreign keys and frequent filters; timeouts on outbound calls (connect 2–5 s, request 10–30 s), retries only when idempotent, with backoff and jitter; long work in background jobs; cache only what is measured, keyed by tenant, with invalidation defined first; front-end lazy routes and small bundles.
