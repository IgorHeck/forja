---
paths:
  - "**/*.ts"
  - "**/*.js"
  - "**/*.mjs"
---
# TypeScript / Node patterns

> Extends `../common/coding-style.md` and `../common/performance.md`. Skill: `node-typescript`. UI frameworks have their own rules (`../angular`, `../react`, `../vue`).

## Backend structure
- Route/controller → service → repository. Handlers validate input (schema), call one service, map the result; business rules live in services; data access in repositories (Prisma, Drizzle, TypeORM, Knex).
- NestJS: modules per feature, DTOs with `class-validator` + global `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })`, guards for auth, interceptors for cross-cutting concerns, exception filters for error mapping.
- Express/Fastify: async error handling middleware (Express 5 handles rejected promises; on Express 4 wrap handlers); Fastify schemas for validation and serialization.
- Configuration read once at startup from env and validated with a schema (fail fast); no `process.env` scattered in the code.
- Dependency injection through constructors or factory functions; no module-level singletons holding request state.

## Errors and API responses
- One error type hierarchy (`NotFoundError`, `ConflictError`, `ValidationError`) mapped in one place to HTTP status and RFC 9457 Problem Details.
- Consistent response shapes; paginated lists return `{ items, nextCursor }` or `{ items, page, total }`.

## Data access
- Prisma/Drizzle/TypeORM: select only needed fields, `include` with care (N+1 through loops of `findUnique`), transactions (`$transaction`) for multi-step writes, migrations committed and applied by the deploy, never `db push` in production.
- Raw SQL only through tagged templates / parameter binding (`Prisma.sql`, `sql\`\``) — never string concatenation.
- Every query of tenant data filters by the tenant id from the session.

## Async and resilience
- Timeouts on `fetch` (`AbortSignal.timeout(10_000)`), retries with backoff + jitter for idempotent calls only.
- Long work to a queue (BullMQ, pg-boss) — skill `jobs-filas`.
- Graceful shutdown: handle `SIGTERM`, stop accepting requests, finish in-flight work, close pools.

## Modules and packages
- Feature folders (`src/agendamentos/{controller,service,repository,schema}.ts`), barrel files only at feature boundaries.
- Before adding a dependency: check it is maintained, typed, licensed (MIT/Apache/BSD) and not duplicating something in the repo (skill `pesquisar-antes`).
