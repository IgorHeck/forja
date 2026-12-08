# React and Next.js Best Practices — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | No sequential awaits of independent requests in pages, layouts or actions | Read `await` chains in `app/**`; Network panel shows staggered requests | high |
| 2 | Slow data sits behind `<Suspense>` or `loading.tsx`; layouts do not block on uncached reads | Grep `cookies()`/`headers()`/fetches in `layout.tsx` | high |
| 3 | `"use client"` is on leaves, not on pages or layouts | Grep `"use client"` in `page.tsx`, `layout.tsx`; list client files by size | high |
| 4 | Client Component props carry minimal fields, no DB rows or secrets | Read props types of client files that receive server data | critical if sensitive fields, otherwise medium |
| 5 | Server-only code imports `server-only`; no secrets in `NEXT_PUBLIC_` | Grep `server-only`, `NEXT_PUBLIC_` | critical |
| 6 | Every Server Action validates input and re-checks authz inside | Read each `"use server"` file | critical |
| 7 | No fetch inside loops or per-item queries in lists (N+1) | Read loaders; query logs | high |
| 8 | Repeated reads in one request are deduplicated (`React.cache` or memoized fetch) | Grep duplicate loader calls in one route | medium |
| 9 | No barrel-file or whole-library imports for large packages | Grep `from 'lodash'`, `index` re-exports; bundle analyzer | medium |
| 10 | Heavy, non-first-paint UI is lazy loaded; small UI is not | Grep `next/dynamic`, route chunk sizes in `next build` | medium |
| 11 | Third-party scripts load after hydration | Grep `<script`, `next/script` strategy | medium |
| 12 | No derived state synced with `useEffect` | Grep `useEffect` calling `setState` from props | medium |
| 13 | No components defined inside components | Read component files | medium |
| 14 | Memoization matches the React Compiler setting and is justified | Check `reactCompiler` in next config; grep `useMemo`/`memo` | low |
| 15 | Context providers are low in the tree and split by change rate | Read providers in layouts | low |
| 16 | Components with 3 or more boolean variation props are refactored | Grep prop types with `is*`/`show*`/`with*` | low |
| 17 | `ssr: false` only inside Client Components | Grep `ssr: false` | medium |
| 18 | No module-level mutable request state on the server | Read `let`/`Map` at module scope in server files | high |
| 19 | No mutations or cookie writes during render | Read pages and layouts | medium |
| 20 | Build output reviewed: first-load JS per route within budget | `next build` table; analyzer | medium |

## Plan: what this department delivers
- **foundation:** App Router layout conventions (`app/`, `components/`, `data/` for the server-only data layer), the server/client rule written in the repo's contributing notes, `server-only` and a DTO pattern, lint rules (`eslint-config-next`, `react-hooks` plugin, React Compiler lint if used), base `loading.tsx` and error boundaries.
- **mvp:** Suspense streaming on slow routes, bundle analyzer in CI with a first-load budget, lazy loading for charts, editors and modals, a vetted client-side fetching choice (SWR or TanStack Query) for live panels.
- **growth:** profiling of the heaviest interactions, caching strategy (see Next.js caching docs for your version), composition cleanup of the shared component library, performance budgets enforced in review.

Decisions the user usually has to make: React Compiler on or off (recommend on for new code once the lint passes); SWR vs TanStack Query for client data; data access layer vs direct ORM calls in components (recommend a server-only data layer for a clinic system with patient data); how strict the bundle budget is. Depends on `design-ui` (components and loading states), `shadcn` (UI primitives), `seguranca` (authz in actions), `performance` (measurement), `auth`.
