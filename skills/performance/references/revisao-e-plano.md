# Performance — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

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
