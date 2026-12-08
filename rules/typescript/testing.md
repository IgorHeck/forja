---
paths:
  - "**/*.test.ts"
  - "**/*.spec.ts"
  - "**/*.test.tsx"
  - "**/*.spec.tsx"
  - "**/*.test.js"
  - "**/*.spec.js"
  - "**/vitest.config.*"
  - "**/jest.config.*"
  - "**/playwright.config.*"
---
# TypeScript / JavaScript testing

> Extends `../common/testing.md`. Skills: `tdd`, `testes-integracao`, `cobertura-testes`, `testar-webapp`. Agents: `testador`, `executor-e2e`, `analista-testes`.

## Runners
- Use the runner the project has: Vitest (default for new Vite/Node projects), Jest, `node:test`, Karma/Jasmine or Jest/Vitest in Angular, Playwright for e2e. Never add a second unit runner.
- Run once, non-interactive: `vitest run`, `jest --ci`, `ng test --watch=false`.

## Unit and integration
- Co-locate tests (`agenda.service.test.ts` next to `agenda.service.ts`) or mirror under `tests/` — follow the repo.
- Fake time with `vi.useFakeTimers()` / `jest.useFakeTimers()` and restore it; set the time zone in the test command (`TZ=America/Sao_Paulo`) when dates matter.
- HTTP boundaries: MSW (`msw/node`) or `nock` for outbound calls; Supertest (or Fastify `inject`) for your own routes.
- Database: Testcontainers (`@testcontainers/postgresql`) or a disposable test database with migrations applied; reset state per test (transaction rollback or truncate).
- Mocks: `vi.fn()`/`vi.spyOn` only at boundaries; reset with `restoreMocks: true` in the config.
- Type-level tests for tricky generics: `expectTypeOf` (Vitest) or `tsd`.

## End-to-end (Playwright)
- User-facing locators (`getByRole`, `getByLabel`, `getByText`), web-first assertions (`await expect(locator).toBeVisible()`), no fixed `waitForTimeout`.
- One storage state per role from a setup project; test data created through the API, not the UI.
- Traces on first retry, screenshots on failure; run sharded in CI.

## Coverage
- `vitest run --coverage` (v8) or `jest --coverage`; thresholds in config for changed and core code; Stryker for mutation testing on critical modules.
