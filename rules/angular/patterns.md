---
paths:
  - "**/*.component.ts"
  - "**/*.service.ts"
  - "**/*.store.ts"
  - "**/*.routes.ts"
  - "**/*.interceptor.ts"
  - "**/*.guard.ts"
  - "**/app.config.ts"
---
# Angular patterns

> Extends `../typescript/patterns.md`. Skill: `angular`.

## Smart and presentational components
- Container (page) components inject services, own state and handle routing; presentational components receive inputs, emit outputs and inject nothing but UI helpers. This keeps most components trivially testable.

## Data access
- Components never use `HttpClient` directly: a feature service (`agenda.service.ts`) owns endpoints, DTO types and mapping to view models.
- `resource()`/`httpResource()` (where the version supports it) or a service returning `Observable` → `toSignal`; show loading, error and empty states explicitly.
- Base URL and environment values through an `InjectionToken` or `environment.ts`; never hard-coded hosts.

## State
- Start with signals in a service per feature (`AgendaStore` with private `signal`s and public `computed`s / readonly signals). Add NgRx (Store or SignalStore) only when the app has shared, complex, cross-feature state and the team already knows it.
- Never duplicate derived state; never mutate input objects with `OnPush`.

## Routing
- Lazy-load features (`loadComponent`, `loadChildren`); functional guards (`CanActivateFn`, `CanMatchFn`) and resolvers (`ResolveFn`); `canMatch` to avoid loading code the user cannot access.
- Route params via `input()` with `withComponentInputBinding()` or `ActivatedRoute` signals.
- The guard is UX only: authorization is enforced by the backend.

## HTTP
- Functional interceptors (`HttpInterceptorFn`) registered with `provideHttpClient(withInterceptors([...]))`: auth header, error mapping to a user message, correlation id. No retries for non-idempotent requests.
- Map API errors (Problem Details) to messages in one place; show field errors on the form.

## Performance
- `OnPush` everywhere, `track` in every `@for`, `@defer` for heavy below-the-fold parts, lazy routes, `NgOptimizedImage` for images, budgets in `angular.json` kept green.
- Zoneless change detection only when the project opted in; then everything must flow through signals or `markForCheck`.

## SSR / hydration
- With SSR: no direct `window`/`document` access outside `afterNextRender`/`isPlatformBrowser`; `TransferState`/HTTP caching to avoid double fetches.
