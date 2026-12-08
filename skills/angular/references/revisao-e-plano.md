# Angular — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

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
