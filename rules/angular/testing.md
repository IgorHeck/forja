---
paths:
  - "**/*.spec.ts"
  - "**/karma.conf.js"
  - "**/jest.config.*"
  - "**/vitest.config.*"
  - "**/cypress/**"
  - "**/e2e/**"
---
# Angular testing

> Extends `../typescript/testing.md`. Skills: `angular`, `tdd`, `testar-webapp`.

## Runner
- Use what the workspace has: Karma + Jasmine (classic CLI), Jest (`jest-preset-angular`) or Vitest (newer CLI builders). Run headless and once in CI: `ng test --watch=false --browsers=ChromeHeadless` (Karma) or the project's `test` script.

## What to test where
| Unit | How |
| --- | --- |
| Service with HTTP | `provideHttpClient()` + `provideHttpClientTesting()`, `HttpTestingController.expectOne(...)`, `verify()` in `afterEach` |
| Pure logic, pipes, signals stores | plain instantiation (`TestBed.runInInjectionContext` when it uses `inject()`) |
| Component | `TestBed.configureTestingModule({ imports: [Component] })`, set inputs with `fixture.componentRef.setInput()`, query the DOM by role/text, assert what the user sees |
| Component with Material/CDK | component harnesses (`TestbedHarnessEnvironment`) instead of CSS selectors |
| Routing | `RouterTestingHarness` + `provideRouter(routes)` |
| Guards/interceptors | `TestBed.runInInjectionContext(() => guard(route, state))`, interceptor through `HttpTestingController` |

- Prefer Angular Testing Library (`@testing-library/angular`) when the project has it: `render`, `screen.getByRole`, `userEvent`.
- Async: `fakeAsync` + `tick`/`flush` or `await fixture.whenStable()`; never real timeouts.
- Mock services with `{ provide: AgendaService, useValue: jasmine.createSpyObj(...) }` / `vi.fn()` only at the HTTP/service boundary of the component.
- Test OnPush components through inputs and events, not by poking component fields.

## End-to-end
- Playwright (preferred for new suites) or Cypress (if present). Critical flows: login, the main CRUD of the product, the flow the customer signs off on (skill `homologacao`).
- Stable selectors: roles and labels first, `data-testid` when nothing else is stable.

## Coverage
- `ng test --code-coverage` (Karma/Istanbul) or the runner's coverage; thresholds in `karma.conf.js`/runner config; components with logic and services first, not every template.
