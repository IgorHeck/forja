---
paths:
  - "**/*.ts"
  - "**/*.tsx"
  - "**/*.js"
  - "**/*.jsx"
  - "**/*.mjs"
  - "**/*.cjs"
  - "**/package.json"
  - "**/tsconfig*.json"
---
# TypeScript / JavaScript coding style

> Extends `../common/coding-style.md`. Skills: `node-typescript` (backend), `react-boas-praticas`, `angular`. Reviewer agent: `revisor-typescript`.

## Tooling
- Use the project's package manager (lockfile decides: `pnpm-lock.yaml` → pnpm, `yarn.lock` → yarn, else npm) and its scripts (`npm run lint`, `typecheck`, `test`). Never mix lockfiles.
- TypeScript `strict: true` (plus `noUncheckedIndexedAccess` in new projects). Do not loosen `tsconfig` or add `// @ts-ignore` to silence an error; `@ts-expect-error` with a reason only when unavoidable.
- ESLint + Prettier (or Biome) as configured; ESM (`import`/`export`) for new code; Node LTS (≥ 20).

## Types
- Explicit parameter and return types on exported functions and public methods; let inference handle locals.
- `interface` for object shapes that are extended or implemented; `type` for unions, intersections, mapped and utility types.
- String literal unions (`'agendada' | 'cancelada'`) or `as const` objects instead of `enum` (unless interop requires it).
- No `any`. External data is `unknown` and is parsed with a schema (Zod, Valibot, class-validator in Nest) at the boundary; derive the type from the schema (`z.infer`).
- Discriminated unions for results and states; `switch` with an exhaustive `never` check.
- Avoid non-null assertions (`!`); narrow instead. Avoid type assertions (`as X`) on untrusted data.

## Code
- `const` by default, `let` when reassigned, never `var`. Immutable updates with spread / `structuredClone`; no mutation of function arguments.
- `async`/`await` with `try/catch` where the error can be handled; never a floating promise (lint rule `no-floating-promises`); `Promise.all` for independent work, `Promise.allSettled` when partial failure is fine.
- Errors: throw `Error` subclasses with a `cause`; narrow `unknown` in `catch` (`if (err instanceof X)`).
- Dates: store and send ISO-8601 UTC; format with `Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo' })`; use a date library (date-fns, Temporal polyfill) for arithmetic. Money in integer cents or a decimal library, never floating point.
- Equality with `===`; optional chaining and `??` instead of `||` for defaults that can be `0`/`''`.
- No `console.log` in application code — use the project logger (pino, winston, Nest `Logger`).
- Imports: no deep relative chains (`../../../`); use the configured path aliases. No circular imports between features.

## JavaScript files
- In `.js` projects that will not migrate, add JSDoc types and `// @ts-check` where it helps; keep JSDoc in sync with the code.
