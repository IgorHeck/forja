# Search and Filters — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Every search/list query applies the tenant/permission filter server-side | Read the query builders; run a two-tenant test | critical |
| 2 | External engine keys: admin key is server-only; browsers get scoped or tenant tokens | Grep keys in front-end bundle and env | critical |
| 3 | User input is parameterized and parsed with `websearch_to_tsquery`/`plainto_tsquery` | Grep `to_tsquery` and string concatenation | high |
| 4 | Full-text index exists and the query expression matches it | `EXPLAIN` shows a GIN index scan | high |
| 5 | Configuration name is explicit (`portuguese`/custom) in index and queries | Read DDL and queries | medium |
| 6 | Accent-insensitive search works ("jose" finds "José") | Run the query on sample data | medium |
| 7 | Names use trigram/simple matching, not stemming | Read the name search implementation | medium |
| 8 | `ILIKE '%x%'` on large tables is backed by a trigram GIN index | `EXPLAIN`; look for sequential scans | high |
| 9 | Lists use keyset pagination or capped offset with max page size | Read list endpoints | high |
| 10 | ORDER BY has a unique tie-breaker | Read queries | medium |
| 11 | Page size and query length are capped | Read validation schemas | medium |
| 12 | Filter and sort fields are whitelisted | Read validators | high |
| 13 | Counts and facets are bounded and scoped to visible data | Read count queries | medium |
| 14 | `ts_headline` is run only on the returned page and its output sanitized | Read query and render code | medium |
| 15 | Index pipeline uses an outbox or equivalent and is idempotent | Read workers | medium |
| 16 | Deletes and permission changes propagate to the engine | Test archive/delete | high |
| 17 | Reindex procedure exists and was tried | Look for runbook/script | medium |
| 18 | Indexing lag and count drift are monitored | Check dashboards/alerts | low |
| 19 | Raw search terms are not stored in general logs | Inspect log config/samples | high |
| 20 | Search endpoints have rate limits and timeouts | Read middleware | medium |
| 21 | Engine choice is justified and fits volume and team | Read ADR/notes | low |

## Plan: what this department delivers
- **foundation:** search needs list (what, how fresh, how many rows); decision PostgreSQL vs engine; tenant-scoped query helper; pagination contract (cursor format, page-size caps); extensions (`pg_trgm`, `unaccent`) enabled through a migration.
- **mvp:** indexes for the main lookups (name trigram, document full-text, filter composites); search endpoint with whitelisted filters; two-tenant leak test; `EXPLAIN` evidence at realistic volume.
- **growth:** engine adoption if triggers fire (latency above target, typo/facet needs); outbox-based indexing pipeline, reindex runbook, lag monitoring; relevance tuning with real queries; synonyms and medical term dictionaries.

Decisions the user usually has to make: PostgreSQL only vs a dedicated engine (recommend PostgreSQL with `pg_trgm` and full-text until a measured limit); cursor vs numbered pages in each list (recommend cursor except small admin tables); whether to search clinical free text (recommend no until access control and logging are designed). Depends on `modelar-banco` (columns and indexes), `multi-tenant` (scope), `migracoes-banco` (concurrent index builds), `cache` (cached results must be tenant-keyed), `observabilidade` (monitoring the engine).
