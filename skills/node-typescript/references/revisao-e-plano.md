# Node.js and TypeScript backends — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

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
