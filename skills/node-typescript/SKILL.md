---
name: node-typescript
description: "TypeScript and JavaScript backends on Node.js (NestJS, Express, Fastify, Hono, Next.js route handlers) and shared TS libraries: strict TypeScript, schema validation at the edge (Zod, class-validator), layered feature folders, typed config, error hierarchy mapped to Problem Details, Prisma/Drizzle/TypeORM without N+1, transactions, timeouts and retries, queues, graceful shutdown, logging with pino, and tests with Vitest/Jest, Supertest, MSW and Testcontainers. Builds, reviews and plans Node services; also modernises plain JavaScript (JSDoc, ts-check, migration to TS). Triggers: node, nodejs, typescript backend, javascript, express, nestjs, fastify, prisma, drizzle, typeorm, api node, vitest, jest, supertest, zod, migrar para typescript. Not for: React UI (react-boas-praticas), Angular (angular), API contract style (api-design)."
license: MIT
metadata:
  department: stacks
  argument-hint: "[review|plan] <what to build, or path to review>"
  forja-version: "0.2.0"
---

# Node.js and TypeScript backends

This department owns server-side TypeScript/JavaScript. The outcome it guarantees: strictly typed code where every external input is parsed by a schema, business logic separated from transport and storage, database access without surprises, resilient outbound calls, and tests that run in seconds.

## When to use
- Building or changing a Node.js API, worker, CLI or shared TypeScript package.
- Reviewing or planning a Node backend; moving JavaScript code to TypeScript.

**Not for:** UI frameworks (`react-boas-praticas`, `angular`, Vue rules); HTTP contract conventions (`api-design`); schema design (`modelar-banco`); a red build (`corrigir-build`).

## Modes
- **build** — implements in the project's framework, test-first, with typecheck, lint and tests green
- **review** — audits the Node backend; output follows the Review Report in `../diretor/references/contract.md` (diff review: agent `revisor-typescript`)
- **plan** — as head of the Node backend for a new project; output follows the Department Plan in the same contract

## Core principles
1. **Types end at the boundary unless you parse.** Everything from outside is `unknown` until a schema says otherwise.
2. **Transport, rules, storage are separate.** Handlers translate, services decide, repositories persist.
3. **Async is where bugs hide.** Every promise is awaited or deliberately handled; every outbound call has a timeout.
4. **Configuration is code.** Parsed and validated at startup; the process refuses to start without it.
5. **Use the platform.** Node's `fetch`, `node:test`, `AbortSignal.timeout`, `structuredClone` before adding packages.

## Workflow (build)
1. Read `package.json` (framework, ORM, runner, scripts, `type: module`?), `tsconfig.json`, lint config and one existing feature; copy its shape. Suggest `/forja:regras instalar` if `.claude/rules/forja/typescript/` is missing.
2. Define the schema for input and output (Zod or the framework's DTO validation), the service function, errors and the query.
3. Test first (`tdd`): service unit tests; route tests with Supertest/`fastify.inject`/Nest testing module; repository tests against a real database (Testcontainers) for non-trivial queries.
4. Implement following the Rules; `npm run typecheck`, `lint`, `test` green.
5. Review with `revisor-typescript`; `verificar`.

## Rules

### TypeScript
1. `strict: true`; new projects add `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes` when the team accepts them. Never loosen to fix an error.
2. No `any`; `unknown` + schema parsing for external data; types derived from schemas (`z.infer<typeof Schema>`), not written twice.
3. Discriminated unions for results and states, exhaustive `switch` with a `never` check.
4. ESM for new code; path aliases instead of `../../..`; no default exports in shared modules (better refactors and auto-imports).

### Structure
5. Feature folders: `src/<feature>/{<feature>.routes|controller.ts, <feature>.service.ts, <feature>.repository.ts, <feature>.schema.ts, <feature>.test.ts}`; `src/shared/` for real shared code; `src/config.ts` parses env once.
6. NestJS: module per feature; global `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })`; guards for authn/authz; exception filter mapping domain errors; `ConfigModule` with validation.
7. Express: v5 (async errors handled) or wrapped async handlers on v4; one error middleware at the end; `helmet`, body size limits, rate limiting on auth routes.
8. Fastify: JSON schemas (or a Zod type provider) on every route for validation and fast serialisation; plugins encapsulated per feature.

### Errors
9. A small hierarchy (`AppError` → `NotFoundError`, `ConflictError`, `ForbiddenError`, `ValidationError`) carrying a code; one mapper to HTTP status + Problem Details; unknown errors become 500 with a generic message and a logged correlation id.
10. Errors keep their `cause`; never `catch` and return a default silently.

### Data
11. Prisma/Drizzle: `select` only needed fields; avoid queries inside loops (use `in` filters or `include` deliberately); `$transaction` / `db.transaction` for multi-step writes; migrations committed (`prisma migrate dev` locally, `migrate deploy` in CI/CD); no `db push` in production.
12. Tenant filter on every query of tenant data, ideally enforced in one repository helper or Prisma extension, plus tests proving isolation.
13. Raw SQL only via tagged templates (`Prisma.sql`, `sql\`\``).

### Resilience and operations
14. `fetch(url, { signal: AbortSignal.timeout(10_000) })`; retries with backoff + jitter for idempotent calls only (`p-retry` or a small helper).
15. Background work in a queue (BullMQ with Redis, pg-boss with Postgres) with idempotent jobs and retries (`jobs-filas`).
16. Graceful shutdown on `SIGTERM`/`SIGINT`: stop accepting, drain, close DB pools and queues within a deadline.
17. Logging with pino (JSON, request id via `AsyncLocalStorage`/framework support), redaction of `authorization`, `password`, `cpf`; health endpoints for liveness/readiness.

### Tests
18. Vitest (new) or the existing runner; Supertest/inject for HTTP; MSW or nock for outbound HTTP; Testcontainers (`@testcontainers/postgresql`) for the database; fake timers restored after each test.
19. Coverage via `vitest run --coverage` (v8) with thresholds on services; Stryker for critical modules (`cobertura-testes`).

### JavaScript projects
20. Plain JS that will live long: add `// @ts-check` + JSDoc types file by file, or migrate to TS incrementally (`allowJs`, `checkJs`), one folder per change, tests green after each step.

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Every route validates body/query/params with a schema | read routes/DTOs | critical |
| 2 | Auth + tenant check on every protected route | guards/middleware + services | critical |
| 3 | No string-concatenated SQL; no `exec` with templates | grep | critical |
| 4 | No floating promises | lint rule `no-floating-promises`, grep `forEach(async` | high |
| 5 | Outbound calls have timeouts | grep `fetch(`, axios config | high |
| 6 | Central error mapping, no stack traces to clients | error middleware/filter | high |
| 7 | Config validated at startup | `config.ts` | medium |
| 8 | No N+1 / unbounded queries | repositories | high |
| 9 | `strict` TS, no `any` creep | `tsconfig.json`, grep `: any` | medium |
| 10 | Graceful shutdown | main/bootstrap file | medium |
| 11 | Logs structured and redacted | logger setup | high |
| 12 | Tests run in CI with coverage threshold | CI workflow | medium |
| 13 | Lockfile committed; `npm audit` in CI | repo + CI | medium |

## Plan: what this department delivers
- **Foundation:** framework choice, TS config, folder conventions, config parsing, error model, logger, DB access + migrations, test runner, CI, Dockerfile.
- **MVP:** first features with tests; auth integration; queues for slow work.
- **Growth:** performance baselines, caching (`cache`), observability (`observabilidade`), splitting packages in a monorepo (pnpm/turborepo) only when needed.
- **Decisions for the user:** NestJS vs Express/Fastify, Prisma vs Drizzle vs TypeORM, queue backend, monorepo or not.
- **Depends on:** `api-design`, `modelar-banco`, `auth`, `jobs-filas`, `observabilidade`.

## Anti-patterns
- Types written by hand for request bodies that are never validated — parse with a schema.
- Business logic in route handlers or Prisma calls in controllers.
- `try { ... } catch { return [] }` — hides outages.
- A new dependency for one helper — check the platform and the repo first (`pesquisar-antes`).

## Handoffs
- `api-design`, `auth`, `multi-tenant`, `seguranca` — contract and security.
- `jobs-filas`, `integracoes-webhooks`, `observabilidade` — async work, partners, telemetry.
- `tdd`, `testes-integracao`, `cobertura-testes`; agents `testador`, `analista-testes`.
- Agent `revisor-typescript` — diff review; `corrigir-build` — red builds; `verificar` — final gate.

## Sources
- [TypeScript handbook and tsconfig reference](https://www.typescriptlang.org/tsconfig/) — `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`.
- [Node.js documentation](https://nodejs.org/docs/latest/api/) — `fetch`, `AbortSignal.timeout`, `AsyncLocalStorage`, process signals.
- [NestJS documentation](https://docs.nestjs.com/) — modules, pipes and validation, guards, exception filters, configuration.
- [Express 5 migration guide](https://expressjs.com/en/guide/migrating-5.html) — async error handling.
- [Fastify documentation](https://fastify.dev/docs/latest/) — validation and serialization, encapsulation.
- [Prisma documentation](https://www.prisma.io/docs) — select/include, transactions, migrate deploy, raw queries.
- [Zod documentation](https://zod.dev/) — schema parsing and inferred types.
- [Vitest guide](https://vitest.dev/guide/) and [MSW docs](https://mswjs.io/docs/) — tests, coverage, network mocking.
- [Node.js Best Practices (goldbergyoni)](https://github.com/goldbergyoni/nodebestpractices) — read for checklist ideas only (CC BY-SA 4.0; nothing copied).
- [ECC: typescript-patterns, backend-patterns, nestjs-patterns, rules/typescript](https://github.com/affaan-m/ECC) (MIT) — review priorities; paraphrased.
