# Multi-Tenancy — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [AWS: SaaS Tenant Isolation Strategies](https://docs.aws.amazon.com/whitepapers/latest/saas-tenant-isolation-strategies/saas-tenant-isolation-strategies.html) — silo, pool and bridge vocabulary and isolation layers (the fetched page was only the introduction; model definitions here also follow the whitepaper's well-known framing; see open questions).
- [Azure Architecture Center: Multitenant data approaches](https://learn.microsoft.com/en-us/azure/architecture/guide/multitenant/approaches/storage-data) — shared database, sharding, dedicated database trade-offs, table-per-tenant antipattern, tenant offboarding, noisy neighbors.
- [PostgreSQL docs: Row Security Policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) — default deny, USING/WITH CHECK, owner and BYPASSRLS bypass, FORCE, referential-integrity bypass, performance cautions.
- [PostgreSQL docs: System administration functions](https://www.postgresql.org/docs/current/functions-admin.html) — `set_config` transaction-local flag and `current_setting` with `missing_ok`.
- [AWS Database Blog: Multi-tenant data isolation with PostgreSQL Row Level Security](https://aws.amazon.com/blogs/database/multi-tenant-data-isolation-with-postgresql-row-level-security/) — session variable pattern, app role without owner/BYPASSRLS, pooler pitfalls, silent filtering behaviour.
- [Meilisearch docs: Tenant tokens](https://www.meilisearch.com/docs/learn/security/multitenancy_tenant_tokens) and [Typesense docs: Scoped search keys](https://typesense.org/docs/29.0/api/api-keys.html) — server-signed tenant scoping for search.
- [Lei 13.787/2018](https://planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13787.htm) — 20-year minimum retention from last entry for patient records.
- [Lei 13.709/2018 (LGPD)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) — deletion and permitted retention (art. 16), data-subject rights (art. 18).
