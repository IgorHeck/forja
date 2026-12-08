# Performance — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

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
