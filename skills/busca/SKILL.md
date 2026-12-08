---
name: busca
description: "Search and filtering: indexes, full-text, trigram, ranking, pagination, external engines. Triggers: busca, pesquisa, filtro, ILIKE lento, full-text search, search."
license: MIT
metadata:
  department: arquitetura-dados
  argument-hint: "[review|plan] <what is searched, volume, or repo path>"
  forja-version: "0.3.0"
---

# Search and Filters

This department owns how users find records: text search, typo tolerance, filters, sorting and pagination. The outcome: the simplest engine that meets the need (usually PostgreSQL itself), accent-insensitive Portuguese matching, stable and fast pagination, and search results that can never expose another tenant's or an unauthorized user's data.

## When to use
- Adding a search box, autocomplete or a filtered list (patients, appointments, products).
- Deciding between PostgreSQL search and a search engine.
- Fixing slow lists, deep pagination, or "doesn't find names with accents".
- Reviewing search endpoints for leaks.

**Not for:** table and index design in general (`modelar-banco`); caching search results (`cache`); tenant model decisions (`multi-tenant`); analytics and reporting queries.

## Modes
- **build** — produces the search design, SQL/ORM code, indexes, indexing pipeline and tests
- **review** — audits search and list endpoints in an existing system; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of search for a new project; output follows the Department Plan in the same contract

## Core principles
1. Start with PostgreSQL. Add a search engine only when a measured requirement (typo tolerance at scale, facets over millions of rows, relevance tuning, speed under load) cannot be met.
2. Search is a read model: it may be eventually consistent, but it must never be less secure than the source of truth.
3. Every query has a tenant and permission filter applied on the server, before ranking.
4. Pagination must be stable and cheap at page 1,000 as at page 1.
5. Measure with `EXPLAIN (ANALYZE, BUFFERS)` and real data volume, not with ten rows.

## Workflow (build)
1. Read the Project Profile (volume per tenant, languages, stack, hosting budget). List what is searched ("find patient by name, CPF prefix, phone") and how fresh results must be.
2. Classify each need: exact/prefix lookup, partial match or typo, word-based full text, or faceted discovery.
3. Pick the engine with the Rules (decision table below); write the choice and the trigger for changing it.
4. Define the searchable document (columns, weights, language) and the filters/facets and sort orders allowed.
5. Create indexes (PostgreSQL) or the engine index with settings (searchable, filterable and sortable attributes).
6. Write the query with tenant filter, parsed user input, ranking, a stable tie-break and keyset pagination.
7. Build the indexing pipeline when using an external engine (initial load, incremental updates, deletes, reindex).
8. Test: accents, typos, empty query, huge query, injection characters, two-tenant leak test, performance at volume.

## Rules

### Choosing the approach
1. Use plain B-tree filters for exact matches and ranges (status, date, ids); use `text_pattern_ops` or `lower(col)` indexes for case-insensitive prefix lookups (`name ILIKE 'ana%'` needs a trigram index or a `lower(name) text_pattern_ops` index).
2. Use `pg_trgm` + GIN (`gin_trgm_ops`) for partial and typo-tolerant matching of short fields such as names, e-mail, CPF fragments; it accelerates `ILIKE '%x%'` and the `%`/`<%` similarity operators. Default similarity threshold is 0.3, tune it with real names. Use GiST instead only if you need nearest-neighbour ordering (`<->`).
3. Use PostgreSQL full-text (`tsvector` + GIN) for word-based search over longer text (notes, descriptions, documents).
4. Move to Meilisearch or Typesense when you need typo tolerance with good relevance out of the box, instant search-as-you-type over hundreds of thousands to millions of documents, and facets; both are light to operate. Typesense keeps its index in RAM, so size memory to the data; Meilisearch stores on disk with memory mapping.
5. Move to OpenSearch/Elasticsearch when you need heavy analytics, complex aggregations, very large volumes, log-style data or fine relevance control and you have the team to run it; it costs the most to operate.
6. Do not add an engine for fewer than about 100k searchable rows per tenant unless a feature (typo ranking, facets) demands it; PostgreSQL with trigram and GIN indexes handles that comfortably. Treat the number as a starting point and measure.
7. Every external engine adds a pipeline, a second copy of the data and a second place to leak; justify it in writing.

### PostgreSQL full-text
8. Store the document in a generated column and index that: `search tsvector GENERATED ALWAYS AS (setweight(to_tsvector('portuguese', coalesce(title,'')), 'A') || setweight(to_tsvector('portuguese', coalesce(body,'')), 'B')) STORED` then `CREATE INDEX ... USING GIN (search)`. Always pass the configuration name explicitly; an expression index cannot depend on the default configuration.
9. Wrap nullable fields in `coalesce`, because `to_tsvector(NULL)` is NULL and would erase the whole document.
10. Use the built-in `portuguese` configuration (Snowball stemmer, so "consultas" matches "consulta"). Stemming hurts proper names and codes: for names use trigram or the `simple` configuration, not `portuguese`.
11. Accent-insensitive: install `unaccent` and build a custom configuration that runs `unaccent` before the stemmer (`ALTER TEXT SEARCH CONFIGURATION pt_unaccent ALTER MAPPING FOR hword, hword_part, word WITH unaccent, portuguese_stem`), or index `unaccent(lower(col))` through an `IMMUTABLE` wrapper function. The wrapper is your assertion; rebuild the index if the unaccent rules change. Queries must use the same expression or configuration to hit the index.
12. Parse user input with `websearch_to_tsquery('pt_unaccent', $1)` (never raises syntax errors, supports quotes, `or` and `-`); never concatenate user text into `to_tsquery`. Always use bound parameters.
13. Rank with `ts_rank` or `ts_rank_cd` on the already-filtered, limited set; weights A-D default to 1.0/0.4/0.2/0.1. Ranking reads each matching document's vector, so apply tenant and filter predicates first and always use `LIMIT`.
14. Compute `ts_headline` only for the rows you return (it reads the original text and is slow), and escape or sanitize the highlighted output before putting it in HTML.
15. Prefer GIN over GiST for text search: faster lookups, slower updates; for write-heavy tables keep `fastupdate` on (default) and raise `maintenance_work_mem` for the initial build. Create the index with `CREATE INDEX CONCURRENTLY` on live tables (see `migracoes-banco`).
16. Combine tenant filtering and text search in the same query; with a multi-column need, a `btree_gin` composite or a partial index per large tenant can help, but measure before adding.

### Indexing pipeline (external engine)
17. The database stays the source of truth; the engine is rebuilt-able. Keep a documented full reindex command and run it in staging regularly.
18. Update the index through an outbox table (row written in the same transaction as the change) consumed by a worker with retry and idempotent upserts keyed by document id; avoid dual writes from request handlers, which drift.
19. Index only what search needs (id, tenant id, searchable text, filter and sort fields), not the whole row; never index secrets or sensitive clinical content that search does not require.
20. Handle deletes and permission changes (patient archived, user loses access) as first-class events; stale documents are a leak.
21. Version the index settings and create a new index then swap an alias for settings changes, so reindexing needs no downtime.
22. Monitor indexing lag (age of oldest outbox row), failures and document counts versus the database count; alert when they diverge.

### Filters, facets and sorting
23. Whitelist filterable and sortable fields and operators on the server; never pass client-provided filter strings straight into the engine or into SQL.
24. Index each filter that is used frequently; for combinations use composite B-tree indexes with equality columns first, range last (see `modelar-banco`).
25. Compute facet counts on a bounded set (current filters, tenant scope) and consider approximate or capped counts; exact counts of millions of rows on every keystroke are slow. In PostgreSQL avoid `count(*)` on large tables per request, use capped counts (`LIMIT 1001`) or estimates.
26. Always include a unique tie-breaker in ORDER BY (`ORDER BY created_at DESC, id DESC`); without it pages overlap or skip rows.

### Pagination
27. Use keyset (cursor) pagination for feeds, infinite scroll, exports and any list that can grow past a few thousand rows: `WHERE (created_at, id) < ($1, $2) ORDER BY created_at DESC, id DESC LIMIT 50`, with an index on `(tenant_id, created_at DESC, id DESC)`. It stays fast at any depth and does not duplicate rows when data changes.
28. Use offset pagination only for small, bounded sets where users need to jump to a page number (admin tables under about 10,000 rows) and cap the maximum offset and page size (default 20-50, maximum 100).
29. Return an opaque cursor (base64 of the last sort values plus a signature or version), not raw ids; return `nextCursor`, not a total count, unless the count is cheap and capped.
30. For ranked text results keyset needs the rank in the sort key; alternatively cap results (top 100) and paginate in memory, which is acceptable for search-as-you-type.
31. In Prisma, cursor pagination uses `cursor`, `take` and `skip: 1` with a stable `orderBy`; for compound keys write a raw query or a `where` with an OR condition.

### Security
32. Apply tenant scope and permission filters on the server on every search request, in the SQL `WHERE` (and RLS) or in the engine through a server-set filter. External engines must receive the tenant filter from the backend, or from a signed tenant token (Meilisearch tenant tokens, Typesense scoped keys) generated per session; never expose the admin or main search key to browsers.
33. Never trust a `tenantId` or filter sent by the client. Reject unknown fields.
34. Do not leak through side channels: result counts, facet counts, "did you mean" suggestions and autocomplete must be computed only over records the caller may see; error messages must not echo other tenants' values.
35. Treat search terms of patients and clinical content as personal data: do not write raw queries into general logs; log hashed or truncated queries, and keep retention short.
36. Limit query length (for example 100 characters), minimum characters for autocomplete (2-3), and rate limit per user to prevent scraping and resource abuse; add a `statement_timeout` for search queries.
37. Highlighted snippets and engine responses are rendered as escaped text or sanitized HTML.

## Review and plan modes
In **review** or **plan** mode, read `references/revisao-e-plano.md` (checklist with severities and the deliverables per phase). Do not load it for build work.

## Anti-patterns
- `WHERE name ILIKE '%term%'` with no trigram index on a large table; add a GIN trigram index.
- `OFFSET 100000`; use keyset.
- Stemming patient names; use trigram or `simple`.
- Calling `to_tsquery` with raw user text; use `websearch_to_tsquery`.
- Adding Elasticsearch for 5,000 rows; use PostgreSQL.
- Search key embedded in the browser with no tenant filter; use signed tenant tokens or a backend proxy.
- Dual writes to the DB and the engine from the request handler; use an outbox.
- Returning exact total counts on every keystroke; cap or omit.
- Ranking before filtering; filter first.

## Handoffs
- From `modelar-banco`: tables and columns to search; the engine reads from them.
- To `migracoes-banco`: extension creation and concurrent GIN index builds.
- With `multi-tenant`: tenant filter, signed tokens, deletion of a tenant's index data on offboarding.
- To `cache`: tenant-keyed caching of expensive facet counts.
- To `infra-como-codigo` and `observabilidade`: hosting and monitoring of an external engine.
- To `lgpd`: search logs as personal data.

## Sources
Listed in `references/fontes.md` (for maintainers).
