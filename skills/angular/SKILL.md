---
name: angular
description: "Angular front-ends: version-aware code (standalone, signals, control flow, inject, signal inputs, resource), feature structure, smart and presentational components, services for HTTP, RxJS operators done right, typed reactive forms, routing with lazy loading, guards and resolvers, functional interceptors, OnPush performance and budgets, accessibility, security (sanitization, CSP, tokens), and tests with TestBed, HttpTestingController, harnesses and Playwright. Builds, reviews, plans and migrates Angular apps (also legacy NgModule apps). Triggers: angular, componente angular, ng generate, signals, rxjs, observable, formulário reativo, ng build, ng test, karma, jasmine, angular material, ngrx, migrar angular, standalone, frontend angular. Not for: React (react-boas-praticas), visual design and design system (design-ui), e2e strategy (testar-webapp)."
license: MIT
metadata:
  department: stacks
  argument-hint: "[review|plan|migrar] <what to build, or path to review>"
  forja-version: "0.2.0"
---

# Angular

This department owns how Angular applications are built. The outcome it guarantees: code that fits the Angular version in use, components that are easy to test, data access isolated in services, no leaking subscriptions, fast change detection, accessible forms, and a test suite that runs headless in CI.

## When to use
- Creating components, services, routes, forms, guards, interceptors or stores in an Angular app.
- Reviewing or planning an Angular front-end; upgrading Angular majors (`ng update`) or migrating to standalone/signals/control flow.

**Not for:** React or Vue (`react-boas-praticas`, Vue rules); visual direction, tokens and component styling decisions (`design-ui`); e2e test strategy for the whole product (`testar-webapp`); the API it calls (`api-design`, `java-spring`, `node-typescript`).

## Modes
- **build** — implements with the CLI and the project's conventions, then `ng build` and the specs must pass
- **review** — audits the Angular app; output follows the Review Report in `../diretor/references/contract.md` (diff-level review: agent `revisor-angular`)
- **plan** — as head of the Angular front-end for a new project; output follows the Department Plan in the same contract
- **migrar** — upgrade or modernisation plan: `ng update` one major at a time, then the official schematics (standalone, control flow, `inject`, signal inputs/outputs), feature by feature, tests green after each step

## Core principles
1. **Version first.** Features differ by major; write what this project's Angular supports and what its code already uses.
2. **Components render, services decide.** HTTP, mapping and business rules live in services/stores, not components.
3. **Signals for state, RxJS for events over time.** Use each for what it is good at and bridge them explicitly.
4. **OnPush by default.** Immutable inputs and signals make change detection cheap and predictable.
5. **The backend is the authority.** Guards and hidden buttons are UX; permissions are enforced by the API.

## Workflow (build)
1. Read `package.json` (`@angular/core` version, Material/PrimeNG, NgRx, test runner), `angular.json` (builder, budgets, styles) and one existing feature; copy its shape. Suggest `/forja:regras instalar` if `.claude/rules/forja/angular/` is missing.
2. Generate with the CLI: `npx ng generate component features/<feature>/<name>` (also `service`, `guard --functional`, `interceptor`, `pipe`), so files, selectors and specs follow the conventions.
3. Model the data: API DTO types, the view model, the service method returning `Observable` or a `resource`; loading, empty, error and success states.
4. Write the spec first for logic-heavy parts (service with `HttpTestingController`, store, pipe); component specs through rendered output.
5. Implement following the Rules; `npx ng build` and the specs (`ng test --watch=false`) must pass; lint if configured.
6. Review with `revisor-angular`, then `verificar`.

## Rules

### Structure
1. `core/` (singletons: auth, interceptors, layout), `shared/` (presentational components, pipes, directives), `features/<feature>/` (pages, components, service, routes). One artifact per file with CLI suffixes.
2. Container components inject services and own state; presentational components only have inputs/outputs.
3. Standalone components in v15+ projects that already use them (default v17+); in NgModule apps, follow the modules until a planned migration.

### Components and templates
4. `ChangeDetectionStrategy.OnPush` on every new component; never mutate input objects.
5. Signal inputs/outputs/`model()` where supported; otherwise `@Input`/`@Output` with explicit types.
6. Control flow `@if/@for/@switch` (v17+) with `track item.id`; `*ngFor` needs `trackBy` in older code.
7. No logic in templates beyond simple conditions: `computed()`, pure pipes or methods that do not compute on every check.
8. `@defer` for heavy, below-the-fold parts (charts, editors) in v17+.

### State and reactivity
9. `signal`/`computed` for component and feature state; `linkedSignal` for resettable writable state; `effect` only for side effects (logging, storage, imperative DOM libraries).
10. Feature stores as services with private writable signals and public readonly/computed signals; NgRx only when shared cross-feature state and team experience justify it.
11. RxJS: `switchMap` (latest wins: search, route params), `exhaustMap` (submit), `concatMap` (ordered writes), `mergeMap` (independent parallel work); `catchError` inside the inner observable so the outer stream survives; `debounceTime(300)` + `distinctUntilChanged()` for search input.
12. Subscriptions via `async` pipe, `toSignal`, or `takeUntilDestroyed()`; no manual `Subject` + `ngOnDestroy` in new code.

### HTTP, routing, forms
13. Services own endpoints and typed DTOs; base URL from an `InjectionToken`/environment; functional interceptors for auth header (own API origin only), error mapping and correlation id.
14. Lazy routes (`loadComponent`/`loadChildren`), functional guards (`canMatch` to avoid loading forbidden code), resolvers for data needed before rendering, `withComponentInputBinding()` for params.
15. Typed reactive forms (`NonNullableFormBuilder`) for complex forms; validators mirror the API's rules; API validation errors (Problem Details `errors[]`) mapped back to fields.
16. Brazilian inputs: CPF/CNPJ/CEP/phone masks that accept paste, `inputmode="numeric"`, dates `dd/MM/yyyy` with `registerLocaleData(localePt)` and `LOCALE_ID` `pt-BR`, currency pipe with `'BRL'`.

### Quality
17. Accessibility: native elements, labels on every field, errors linked with `aria-describedby`, focus management in dialogs (CDK/Material), keyboard support (see `../../rules/web/accessibility.md` once installed).
18. Security: no `bypassSecurityTrust*` on external content, no secrets in `environment*.ts`, CSP and Trusted Types in production, tokens in `HttpOnly` cookies when possible.
19. Performance: budgets in `angular.json` kept green, lazy routes, `NgOptimizedImage`, `track` everywhere, avoid large libraries for small needs.

### Tests
20. Services: `provideHttpClient()` + `provideHttpClientTesting()`, `expectOne`, `verify()` after each test.
21. Components: render with `TestBed` (or Angular Testing Library), set inputs with `fixture.componentRef.setInput`, query by role/text or Material harnesses, `fakeAsync`/`whenStable` for async; no real timers.
22. Critical journeys in Playwright (`testar-webapp`, agent `executor-e2e`); coverage via `ng test --code-coverage` with thresholds for services and logic-heavy components (`cobertura-testes`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | No `bypassSecurityTrust*`/`innerHTML` with external data | grep | critical |
| 2 | No secrets in `environment*.ts` | read files | critical |
| 3 | Subscriptions cleaned up | grep `.subscribe(` and check `takeUntilDestroyed`/async pipe | high |
| 4 | Inner observables have `catchError`; correct flattening operator on submits | read services/components | high |
| 5 | OnPush on components | grep `changeDetection` | medium |
| 6 | `track`/`trackBy` on dynamic lists | templates | medium |
| 7 | HTTP only in services | grep `HttpClient` in `*.component.ts` | medium |
| 8 | Feature routes lazy-loaded | `*.routes.ts` | medium |
| 9 | Budgets defined and passing | `angular.json`, `ng build` | medium |
| 10 | Forms typed and labelled; errors announced | form templates | medium |
| 11 | Angular on a supported major | `package.json` vs angular.dev releases | high |
| 12 | Specs run headless in CI | CI workflow, test script | medium |
| 13 | Interceptor sends tokens only to own API | interceptor code | high |

## Plan: what this department delivers
- **Foundation:** Angular version, standalone + signals conventions, folder structure, HTTP layer with interceptors and error mapping, auth flow with the backend, UI library choice (with `design-ui`), test runner + CI, budgets.
- **MVP:** feature modules for the main journeys with loading/error states and form validation; e2e for the 3–5 critical journeys.
- **Growth:** performance tuning (`@defer`, SSR if SEO needs it), state library only if needed, i18n, PWA (`mobile-pwa`).
- **Decisions for the user:** UI component library (Angular Material, PrimeNG, in-house), NgRx or signal stores, Karma vs Jest/Vitest for new suites, SSR or not.
- **Depends on:** `api-design` (contract), `auth`, `design-ui`, `testar-webapp`.

## Anti-patterns
- Fat components calling `HttpClient` and holding business rules — move to a service/store.
- `subscribe` inside `subscribe` — compose with operators.
- `effect()` copying one signal into another — use `computed`/`linkedSignal`.
- Migrating everything to the newest syntax in a feature PR — migrations are their own change (`migrar` mode).
- Testing private methods or CSS classes — test what the user sees.

## Handoffs
- `design-ui` — visual direction, tokens and the choice of UI kit (Angular Material, PrimeNG or in-house).
- `java-spring` / `node-typescript` — the API side; `api-design` — the contract.
- `testar-webapp` and agent `executor-e2e` — journeys; `tdd` and agent `testador` — unit tests.
- Agent `revisor-angular` — diff review; `verificar` — final gate.
- `corrigir-build` — red `ng build`; `atualizar-dependencias` — `ng update` cadence.

## Sources
- [Angular documentation (angular.dev)](https://angular.dev/overview) — components, signals, control flow, DI, routing, forms.
- [Angular: Signals guide](https://angular.dev/guide/signals) — `signal`, `computed`, `effect`, `linkedSignal`, `resource`.
- [Angular style guide](https://angular.dev/style-guide) — naming, file organisation, one concept per file.
- [Angular: Security](https://angular.dev/best-practices/security) — sanitization, bypass APIs, CSP, Trusted Types, XSRF.
- [Angular: Testing](https://angular.dev/guide/testing) — TestBed, HTTP testing, component harnesses, router testing harness.
- [Angular: Update guide](https://angular.dev/update-guide) and [releases and support](https://angular.dev/reference/releases) — one major at a time, supported versions.
- [RxJS documentation](https://rxjs.dev/guide/overview) — flattening operators and error handling.
- [ECC: angular-developer skill and rules/angular](https://github.com/affaan-m/ECC) (MIT) — version-aware guidance and review checklist; paraphrased.
