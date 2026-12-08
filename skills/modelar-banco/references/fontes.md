# Database Modeling — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [PostgreSQL docs: Constraints](https://www.postgresql.org/docs/current/ddl-constraints.html) — ON DELETE actions, FK columns not auto-indexed, CHECK/UNIQUE NULL semantics, NULLS NOT DISTINCT.
- [PostgreSQL docs: CREATE INDEX](https://www.postgresql.org/docs/current/sql-createindex.html) — partial index rules and limits.
- [PostgreSQL docs: UUID type](https://www.postgresql.org/docs/current/datatype-uuid.html) — native UUIDv4 and UUIDv7 generation (the `uuidv7()` function name and version 18 availability come from the functions chapter and release notes; see open question).
- [PostgreSQL wiki: Don't Do This](https://wiki.postgresql.org/wiki/Don't_Do_This) — timestamptz, numeric instead of money, text instead of varchar(n), identity instead of serial, NOT IN.
- [Prisma docs: Indexes](https://www.prisma.io/docs/orm/prisma-schema/data-model/indexes) — `@@index`, `@@unique`, GIN type, partial indexes preview feature.
- [Prisma docs: Customizing migrations](https://www.prisma.io/docs/orm/prisma-migrate/workflows/customizing-migrations) — renames generate drop+add by default.
- [Lei 13.787/2018](https://planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13787.htm) — minimum 20 years from last entry for patient records (art. 6).
- [Lei 13.709/2018 (LGPD)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) — deletion after processing ends and permitted retention (art. 16), data-subject rights (art. 18).
