# Search and Filters — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [PostgreSQL docs: Text search tables and indexes](https://www.postgresql.org/docs/current/textsearch-tables.html) — expression index vs stored generated column, explicit configuration requirement.
- [PostgreSQL docs: GIN and GiST text search indexes](https://www.postgresql.org/docs/16/textsearch-indexes.html) — GIN as preferred index, GiST lossiness, build-time notes.
- [PostgreSQL docs: Controlling text search](https://www.postgresql.org/docs/current/textsearch-controls.html) — query parsers, setweight, ts_rank/ts_rank_cd, ts_headline cost and HTML safety.
- [PostgreSQL docs: Dictionaries](https://www.postgresql.org/docs/current/textsearch-dictionaries.html) — Snowball stemmers including Portuguese, stop words, filtering dictionaries.
- [PostgreSQL docs: unaccent](https://www.postgresql.org/docs/current/unaccent.html) — unaccent in a text search configuration chain (the IMMUTABLE wrapper pattern is common practice; see open questions).
- [PostgreSQL docs: pg_trgm](https://www.postgresql.org/docs/current/pgtrgm.html) — trigram similarity, GIN/GiST operator classes, LIKE/ILIKE acceleration, thresholds.
- [Use The Index, Luke: Paging through results](https://use-the-index-luke.com/no-offset) — why offset is slow and unstable, keyset method and limits.
- [Prisma docs: Pagination](https://www.prisma.io/docs/orm/prisma-client/queries/pagination) — offset vs cursor in Prisma.
- [Meilisearch docs: Comparison to alternatives](https://www.meilisearch.com/docs/learn/resources/comparison_to_alternatives) — Meilisearch, Typesense and Elasticsearch trade-offs.
- [Meilisearch docs: Tenant tokens](https://www.meilisearch.com/docs/learn/security/multitenancy_tenant_tokens) and [Typesense docs: Scoped search keys](https://typesense.org/docs/29.0/api/api-keys.html) — server-embedded tenant filters; keep admin keys on the backend.
