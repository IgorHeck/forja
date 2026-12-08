---
name: performance
description: "Finds and fixes slowness by measuring first: Core Web Vitals (LCP, INP, CLS at p75), PostgreSQL query plans with EXPLAIN (ANALYZE, BUFFERS), N+1 queries with Prisma, request waterfalls, bundle size, React re-renders, caching pointers. Baseline, one change, re-measure, keep or revert; no optimisation without a number. The argument is the target (page, route, query or flow). Triggers: performance, lento, lentidão, otimizar, query lenta, N+1, bundle grande, Core Web Vitals, LCP, INP, CLS, EXPLAIN, índice, demora para carregar, slow page, slow query, optimize, speed up. Not for: finding a functional bug (diagnosticar), load/stress testing (testes-carga), cache design (cache), cloud cost (custos-cloud)."
license: MIT
metadata:
  department: qualidade
  argument-hint: "[review|plan] <page, route, query or flow that is slow>"
  forja-version: "0.2.0"
---

# Performance

This department owns speed that users and servers feel: page load and interaction time, API latency, database query cost and bundle weight. The outcome it guarantees: every optimisation is backed by a before and after number, targets the measured bottleneck only, and is reverted if it does not pay for its complexity.

## When to use
- A page, endpoint, report or job is slow, or Core Web Vitals are poor.
- A new feature will handle large lists, uploads or many tenants and needs a performance budget.
- A query shows up in slow logs or `pg_stat_statements`.
- The bundle has grown, or a change is suspected of causing a regression.

**Not for:** functional bugs (`diagnosticar`); generating load and finding the breaking point (`testes-carga`); cache design, invalidation and CDN rules (`cache`, which this skill points to); infrastructure cost (`custos-cloud`); index design for a new schema (`modelar-banco`).

## Modes
- **build** — measures, finds the bottleneck, fixes one thing, re-measures, and leaves a ledger of attempts
- **review** — audits performance risks in an existing system; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of performance for a new project; output follows the Department Plan in the same contract

## Core principles
1. Measure before and after. No number, no optimisation, and no claim of improvement.
2. Fix the measured bottleneck and nothing else; "just in case" optimisation adds complexity that is never repaid.
3. Field data decides user experience; lab data explains it. Use both.
4. One change at a time, compared against run-to-run noise. Neutral or worse means revert.
5. Correctness gates the metric: an optimisation that drops needed work is a regression.
6. Guard what you fixed with a budget or an alert so it stays fixed.

## Workflow (build)
1. **Define the symptom and the metric.** What is slow, for whom, how slow, and the target (for example "appointments list p95 under 300 ms", "LCP at p75 under 2.5 s"). Read the Project Profile for stack and traffic.
2. **Baseline.** Measure with the right tool for the layer (see Rules). Same command, same data size, same conditions each time; note the environment. Save the numbers.
3. **Locate the bottleneck** with the symptom tree: first load (server time, bundle, render-blocking, images), interaction (main-thread long tasks, re-renders), after navigation (waterfalls, API time), backend (queries, pool, external calls), everything slow at once (connection pool, CPU, memory, lock contention).
4. **Hypothesise and fix one thing.** Write the expected effect before changing code.
5. **Re-measure the same way.** Repeat enough runs to see the noise. Decide: past the threshold and tests green, keep; within noise, worse, or a test went red, revert.
6. **Log the attempt** in a ledger (idea, baseline to result, verdict, why) in the PR description or a `PERF.md`, including reverted ideas.
7. **Guard:** a performance budget in CI, a query-time alert, or RUM monitoring for the metric; then hand to `verificar` and commit with the numbers in the message.

## Rules

### Measuring
1. Core Web Vitals "good" thresholds are measured at the 75th percentile of page loads, split by mobile and desktop: LCP at most 2.5 s, INP at most 200 ms, CLS at most 0.1; a page passes only if all three do.
2. Use field data (real users: the `web-vitals` library, a RUM service, Chrome UX Report through PageSpeed Insights) to know if there is a problem, and lab tools (Lighthouse, DevTools Performance) to explain it. Lab tools cannot measure INP; Total Blocking Time is the lab proxy.
3. Break LCP into its four parts before changing anything: time to first byte (about 40% of a healthy LCP), resource load delay (under 10%), resource load duration (about 40%) and element render delay (under 10%); the biggest part is where to work.
4. For INP, split an interaction into input delay (long tasks blocking the main thread), processing time (event callbacks) and presentation delay (rendering after the callback), and reproduce during page load, when the main thread is busiest.
5. Measure backends with request timing percentiles (p50, p95, p99), not averages; log query durations in development (`new PrismaClient({ log: [{ emit: "event", level: "query" }] })` and `prisma.$on("query", e => e.duration)`).
6. Find the expensive queries in production with `pg_stat_statements`: load it through `shared_preload_libraries` (restart needed), `CREATE EXTENSION pg_stat_statements;`, then order by `total_exec_time` to see the real cost (calls times mean time), not just the slowest single call.
7. Compare like with like: warm versus cold cache, same dataset size, same network; take several runs and judge the change against the variance.

### Database
8. Read a plan with `EXPLAIN (ANALYZE, BUFFERS) <query>`. `ANALYZE` actually executes the statement, so for `INSERT`, `UPDATE` or `DELETE` run it inside `BEGIN; ... ROLLBACK;`, and never on production without the user's explicit confirmation of the exact statement.
9. Check estimated versus actual rows per node: a large gap means stale statistics, so run `ANALYZE <table>` before adding an index. Look for `Seq Scan` on big tables where a selective filter exists, `Sort` nodes above scans, nested loops with large `loops=` counts and high `Buffers: shared read`.
10. Index for the shape of the query: equality columns first, then the range or sort column; partial indexes for hot subsets; an expression index when the query applies a function (`lower(email)`); trigram or full-text for leading wildcards (`busca`). Each index taxes every write, so add one only when the plan shows the need and re-run the plan: an index that did not change it is reverted.
11. Fix N+1 (one query per row) by loading the relation together: in Prisma, `include`, `relationLoadStrategy: "join"` (only when the `where` uses plain scalar equality), or an `in` filter with one extra query; never query inside a loop. Prisma batches `findUnique` calls made in the same tick, but not `findMany`.
12. Paginate every list endpoint with a limit and a stable order; prefer keyset (cursor) pagination over large `OFFSET` on big tables.
13. Select only the columns needed; avoid loading large `text` or `jsonb` columns in list views.
14. Connection pool exhaustion shows as every endpoint slowing at once with the database mostly idle: one pool per process, `instances times max` below the database connection limit; behind serverless or autoscaling use a pooler (PgBouncer) instead of raising `max`.
15. Move slow work out of the request (`jobs-filas`): e-mail, PDF, imports, reports.

### Network and server
16. Remove request waterfalls: start independent requests together (`Promise.all`), start promises early and await late, stream with Suspense boundaries; sequential awaits of independent calls are the most common server-side waste.
17. Cache only what is expensive and read far more than it changes; every input that changes the response (tenant, user, locale, permissions) belongs in the key; define an invalidation rule and a staleness window; never cache what must be fresh (balances, permissions). Design details belong to `cache`.

### Frontend and bundle
18. Never lazy-load the LCP image: give it `fetchpriority="high"` (on at most one or two images), declare `width` and `height` on every image (CLS), and use `loading="lazy"` only below the fold; serve modern formats and responsive `srcset`.
19. Measure the bundle before changing imports. In Next.js 16.1 and later use `next analyze` (`--output` writes a snapshot to `.next/diagnostics/analyze` for before/after comparison); on older setups use `@next/bundle-analyzer` with `ANALYZE=true`.
20. Typical fixes in order of payoff: split by route and lazy-load heavy rarely used features; keep rendering-only libraries (syntax highlighting, markdown, charts without interaction) in Server Components; use `optimizePackageImports` for packages with hundreds of exports; remove unused dependencies.
21. Reduce INP by breaking long tasks (yield to the main thread), doing less work in event handlers, keeping the DOM small and virtualising long lists; use workers for heavy computation.
22. Re-renders: hoist constant objects and functions, keep state close to where it is used, and add `memo`/`useMemo` only for work the React Profiler shows is expensive.

### Budgets and decisions
23. Suggested starting budgets, to be adjusted with the user: initial JavaScript under 200 KB gzipped, API p95 under 200-300 ms for common reads, Lighthouse performance 90 or more on key pages; enforce in CI where noise allows (repeat runs and compare medians).
24. Keep the change only when it passes the threshold, tests stay green and the metric moves beyond noise; otherwise revert, even if the code is already written.

### Safety
25. Never run load, `EXPLAIN ANALYZE` of writes, or experiments against production or real patient data without the user confirming the exact action; use staging or a restored copy. Adding an index on a large production table needs `CREATE INDEX CONCURRENTLY` and a migration plan (`migracoes-banco`).

## Attempt ledger (template)
| Idea | Baseline to result | Verdict | Why |
| --- | --- | --- | --- |
| Index on `appointments (clinic_id, starts_at)` | list query 840 ms to 12 ms (`EXPLAIN ANALYZE`, 200k rows) | kept | Seq Scan became Index Scan |
| `useMemo` on the row component | INP 240 ms to 235 ms | reverted | inside noise (about 15 ms) |
| Preconnect to the API origin | LCP 2.8 s to 2.8 s | reverted | already same-origin |

Read the ledger before proposing an experiment so a discarded idea is not tried again. The numbers above are an illustration of the format, not measurements.

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Performance targets exist for key pages and endpoints | Look in docs, README, CI budgets | medium |
| 2 | Field data (RUM or CrUX) is collected for LCP, INP and CLS | Search for `web-vitals`, analytics, PageSpeed report | medium |
| 3 | No N+1 in list and detail handlers | Read loops containing ORM calls; enable query logging and count queries per request | high |
| 4 | All list endpoints paginate with bounded page size | Read handlers and query params | high |
| 5 | Foreign keys and frequent filters have indexes | Compare schema indexes with query `where`/`orderBy` | high |
| 6 | Slow queries are known | `pg_stat_statements` enabled or slow-query log configured | medium |
| 7 | No `SELECT *`-style over-fetching of wide columns in lists | Read selects/includes | low |
| 8 | Independent async calls run in parallel | Grep sequential `await` chains | medium |
| 9 | Heavy work runs in jobs, not in the request | Read handlers that send e-mail, build PDFs, import files | high |
| 10 | The LCP image is not lazy-loaded and images have dimensions | Read image tags and components | medium |
| 11 | Bundle size is measured and within budget | Run the analyzer; compare with 200 KB gzipped initial JS | medium |
| 12 | Heavy libraries are lazy-loaded or server-only | Check analyzer for large modules in the initial route | medium |
| 13 | Long lists are virtualised or paginated in the UI | Read list components | medium |
| 14 | Connection pool is sized under the database limit | Read pool config and instance count | high |
| 15 | Caches have keys that include tenant and user scope and an invalidation rule | Read cache calls (see `cache`) | high |
| 16 | A performance budget or alert guards regressions | CI config, monitoring | low |
| 17 | Past optimisations are recorded with numbers | Look for `PERF.md` or PR notes | low |

## Plan: what this department delivers
- **foundation:** the stack choices that avoid common slowness (indexes on foreign keys, pagination helpers, query logging in development, server rendering by default, image component with dimensions); target metrics per critical flow.
- **mvp:** RUM for Core Web Vitals; `pg_stat_statements`; bundle analysis in the release checklist; a first budget (initial JS, API p95); N+1 check in review.
- **growth:** automated budgets in CI, a quarterly slow-query review, caching and read-replica decisions driven by measurements, load tests (`testes-carga`).

Decisions the user usually has to make: the target for each key flow, whether to buy a RUM or APM service or self-host (recommend the free field data from Chrome UX Report plus `web-vitals` first), and which latencies matter more than cost. Depends on `modelar-banco` (indexes), `cache`, `jobs-filas`, `observabilidade`, `testes-carga` and `lancar`.

## Anti-patterns
- Adding `useMemo`, `memo` or indexes "for safety"; each one is cost without evidence.
- Optimising the average while the p95 is the complaint.
- Trusting a single Lighthouse run on a laptop.
- Adding an index without re-running the plan.
- Caching an already fast query, or caching without the user or tenant in the key.
- Shipping three optimisations together so none can be attributed or reverted.
- Raising the connection pool max instead of fixing the slow queries.
- Optimising a query on a 100-row dev database; use realistic data volume.

## Handoffs
- From `diagnosticar`: a "slow" report with its baseline.
- To `cache`: caching layer design once the bottleneck is proven read-heavy.
- To `modelar-banco`, `migracoes-banco`: new indexes and how to apply them without locking.
- To `jobs-filas`: work moved out of the request.
- To `testes-carga`: load behaviour beyond single-request speed.
- To `observabilidade`: dashboards and alerts that guard the metric.
- To `verificar`: tests green before keeping an optimisation.
- To `revisar`: perf findings in a diff (N+1, unbounded lists).

## Sources
- [web.dev: Web Vitals](https://web.dev/articles/vitals) — thresholds (LCP 2.5 s, INP 200 ms, CLS 0.1), 75th percentile, field versus lab, lab proxy for INP.
- [web.dev: Optimize Largest Contentful Paint](https://web.dev/articles/optimize-lcp) — the four LCP subparts and their shares, `fetchpriority="high"`, never lazy-load the LCP image.
- [web.dev: Optimize Interaction to Next Paint](https://web.dev/articles/optimize-inp) — input delay, processing, presentation delay; yielding; start from field data.
- [PostgreSQL docs: EXPLAIN](https://www.postgresql.org/docs/current/sql-explain.html) — ANALYZE executes the statement (use a transaction and rollback), BUFFERS, estimate versus actual rows, stale statistics.
- [PostgreSQL docs: pg_stat_statements](https://www.postgresql.org/docs/current/pgstatstatements.html) — enabling and key columns.
- [Prisma docs: query optimization](https://www.prisma.io/docs/orm/prisma-client/queries/query-optimization-performance) — n+1 fixes (`include`, `in`, `relationLoadStrategy: "join"`, `findUnique` batching).
- [Prisma docs: logging](https://www.prisma.io/docs/orm/prisma-client/observability-and-logging/logging) — query log events and `duration`.
- [Next.js docs: package bundling](https://nextjs.org/docs/app/guides/package-bundling) — `next analyze`, `@next/bundle-analyzer`, `optimizePackageImports`, moving rendering work to Server Components.
- [addyosmani/agent-skills: performance-optimization](https://github.com/addyosmani/agent-skills) (MIT; local clone) — measure-fix-verify loop, keep-or-revert rule, attempt ledger, starting budgets; paraphrased.
- [ECC: agents/performance-optimizer.md](https://github.com/affaan-m/ECC) (MIT; local clone) — analysis command ideas.
- Vercel react-best-practices and vercel-optimize (local clone novos/vercel-labs_agent-skills): idea only, no licence; used for the ideas "remove waterfalls first" and "metrics before code", all facts taken from the official docs above.
