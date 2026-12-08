---
paths:
  - "**/*.component.ts"
  - "**/*.component.html"
  - "**/*.component.scss"
  - "**/*.service.ts"
  - "**/*.directive.ts"
  - "**/*.pipe.ts"
  - "**/*.guard.ts"
  - "**/*.resolver.ts"
  - "**/*.interceptor.ts"
  - "**/*.routes.ts"
  - "**/*.module.ts"
  - "**/angular.json"
---
# Angular coding style

> Extends `../typescript/coding-style.md`. Skill: `angular`. Reviewer agent: `revisor-angular`.

## Version first
- Read the Angular version (`package.json` → `@angular/core`, or `ng version`) before writing code: standalone, signals, control flow, `inject()`, signal inputs and signal forms arrived in different majors. Match what the project uses; do not migrate patterns opportunistically.
- Generate with the CLI (`ng generate component features/agenda/agenda-lista`) to keep naming and wiring consistent. After changes, `ng build` must pass.

## Components (v17+ defaults)
- Standalone components; `ChangeDetectionStrategy.OnPush` on every new component.
- Signal inputs/outputs (`input()`, `input.required()`, `output()`, `model()`) in v17.1+; decorators in older code.
- Built-in control flow (`@if`, `@for` with `track item.id`, `@switch`, `@defer`) in v17+; `*ngIf/*ngFor` with `trackBy` in older code.
- Templates hold no logic beyond simple conditions: move it to `computed()` signals, methods or pure pipes. No function calls in templates that do work on each change detection.
- One artifact per file, CLI suffixes (`.component.ts`, `.service.ts`, `.pipe.ts`), features in `features/<feature>/`, shared UI in `shared/`, singletons in `core/`.
- Styles scoped to the component (`:host`, CSS custom properties for theming); no `ViewEncapsulation.None` except in a design-system layer; no `::ng-deep` in new code.

## Dependency injection
- `inject()` in field initializers (v14+) for new code; constructor injection is fine in older code — be consistent within a file.
- `providedIn: 'root'` for app-wide services; `providers` at route/component level for scoped state; `InjectionToken` for config values.

## Signals and RxJS
- Local and derived state with `signal()`/`computed()`; `linkedSignal()` for writable state that resets with a source; `effect()` only for side effects (never to copy one signal into another).
- RxJS for streams over time (search-as-you-type, websockets): `switchMap` for latest-wins, `exhaustMap` for submits, `concatMap` for ordered writes; always `catchError` so the stream does not die.
- Bridge with `toSignal()`/`toObservable()`; manual subscriptions use `takeUntilDestroyed()`; prefer the `async` pipe or signals over `subscribe` in components.

## Forms
- Match the project: reactive forms (typed `FormGroup`/`NonNullableFormBuilder`) for complex forms, template-driven for trivial ones, signal forms only where the Angular version supports them.
- Validation messages in Portuguese next to the field, `aria-describedby` linking field and message.
