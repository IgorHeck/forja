---
name: react-boas-praticas
description: "React and Next.js (App Router) performance and composition rules applied while writing or reviewing code: eliminating request waterfalls (parallel fetches, Suspense streaming, preloading), shrinking the client bundle (Server Components by default, narrow use client boundaries, direct imports, lazy loading), server-side safety and caching (React.cache, minimal props, authenticated Server Actions, after()), avoiding needless re-renders, and component composition instead of boolean props. Triggers: boas práticas react, next.js lento, bundle grande, cascata de requisições, waterfall, server component, use client, re-render, useEffect desnecessário, composição de componentes, react best practices, slow page, performance next. Not for: visual design (design-ui), shadcn usage (shadcn), end-to-end tests (testar-webapp), general load or Lighthouse audits (performance)."
license: MIT
metadata:
  department: frontend-design
  argument-hint: "[review|plan] <component, route or path>"
  forja-version: "0.2.0"
---

# React and Next.js Best Practices

This department owns how React code is structured and fetched in a Next.js App Router project: what runs on the server, what ships to the browser, what waits for what, and when a component re-renders. The outcome it guarantees is a route that starts streaming early, sends little JavaScript, never leaks server data to the client, and has components composed instead of configured with piles of boolean props.

## When to use
- Writing or refactoring pages, layouts, Server Components, Client Components, Server Actions or data loaders.
- Reviewing a slow route, a large bundle, hydration problems or jittery inputs.
- Designing component APIs (compound components, variants) for a shared UI.

**Not for:** visual design, tokens and accessibility (`design-ui`); shadcn component rules (`shadcn`); measuring real-user or load performance (`performance`, `testes-carga`); tests (`testar-webapp`, `tdd`); database indexes (`modelar-banco`). The long rule catalog is in `references/rules-catalog.md`; read it when you need the detail or a code pattern.

## Modes
- **build** — writes or refactors React/Next.js code following the rules, and states which rules shaped the result
- **review** — audits a route, component tree or repo for these rules; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of front-end architecture for a new project; output follows the Department Plan in the same contract

## Core principles
1. Fix in order of impact: waterfalls first, then bundle size, then server cost, then re-renders, then micro-optimizations. A re-render fix is wasted effort while a route awaits three requests in sequence.
2. Server by default, client by exception. A Server Component adds no component JavaScript to the browser; mark `"use client"` only on the smallest interactive leaf.
3. Start work early, await late. Begin independent requests at the same time and resolve them where the data is used.
4. Measure before memoizing. Profile or check the React Compiler first; manual memoization is for proven hot spots.
5. Everything crossing the server/client boundary is public. Props, Server Action arguments and return values are serialized and visible; treat them as an API.

## Workflow (build)
1. Read the Project Profile and `package.json`: Next.js and React versions (rules about `use`, `Activity`, `after`, `proxy.ts` depend on them), Tailwind/UI lib, React Compiler on or off (`next.config`), data layer (Prisma, fetch).
2. For each route, draw the data dependencies: what needs what. Independent items load in parallel; dependent ones are chained inside separate Suspense boundaries.
3. Decide the server/client split: list every interactive piece; everything else stays a Server Component.
4. Write the data access in a server-only data layer (`import 'server-only'`) returning minimal DTOs; wrap repeated reads in `React.cache`.
5. Add loading UI: `loading.tsx` for the whole route and `<Suspense>` close to the slow data.
6. Check bundle impact of every new dependency (direct imports, lazy loading for heavy or rare UI).
7. Review re-render hot spots only where profiling or obvious input lag shows them.
8. Verify: `next build` output sizes, the Network panel (no sequential chains), and React DevTools Profiler on the interaction in question.

## Rules
The numbered rules below are the contract; `references/rules-catalog.md` has the full list with incorrect/correct snippets.

### Data fetching and waterfalls (impact: critical)
1. Never `await` independent requests one after another in a Server Component; start them together (`const a = getA(); const b = getB(); await Promise.all([a, b])`). Use `Promise.allSettled` when one failure must not break the rest.
2. Fetch where the data is used, not in a parent that passes it down just to avoid duplicates: identical `fetch` calls in one render are memoized, and for ORM calls wrap the function in `React.cache`.
3. Put `<Suspense fallback={...}>` around the slowest component instead of awaiting it in the page, so the shell streams first. Add `loading.tsx` for navigation. Do not leave uncached or request-time reads (`cookies()`, `headers()`) in a layout without their own Suspense boundary, because the layout then blocks navigation.
4. When a request depends on earlier data, chain it inside a child component under its own Suspense; keep the first request fast or cache it.
5. Preload when you know you will need data after a blocking step: call the (deduplicated) loader without `await` before the blocking work.
6. Check cheap synchronous conditions before awaiting remote ones; move an `await` into the branch that uses it.
7. In Route Handlers and Server Actions, start promises early and await them late; never fetch inside loops one by one (batch with `Promise.all` or a single query with `IN`).
8. In Client Components prefer a request-dedup library (SWR or TanStack Query) over `useEffect + fetch`, or pass a promise from the server and read it with `use()` under Suspense.

### Server Components and the boundary (impact: high)
9. Keep pages, layouts and data-heavy parts as Server Components. Add `"use client"` only to files that need state, effects, event handlers or browser APIs; imports and directly rendered children of that file join the client bundle.
10. Pass Server Components to Client Components through `children`/props (slots) instead of importing them in the client file.
11. Pass Client Components only the fields they render, never whole database rows or user objects. Prefer DTOs from a data access layer.
12. Mark server-only modules with `import 'server-only'` so a client import fails the build; only `NEXT_PUBLIC_` variables reach the browser.
13. Wrap third-party client-only widgets in your own small `"use client"` file; render context providers as deep as possible and accept `children`.
14. Treat every Server Action as a public POST endpoint: validate input (Zod or similar), re-check authentication and authorization (ownership, not only "logged in") inside the action, and return only what the UI needs. A page-level check does not protect the action.
15. Use `after()` (`next/server`) for non-blocking work such as logging or analytics after the response; it is best-effort, so email sending or payments belong in a job queue (`jobs-filas`).
16. Never keep per-request mutable state in module scope on the server (it is shared across requests). Keep request data in function scope, `React.cache` or the request APIs.
17. Do not trigger mutations or set cookies while rendering; use Server Actions or Route Handlers.

### Bundle size (impact: critical)
18. Import from the file or package subpath you use; avoid barrel files and import-everything entries. For icon and utility libraries with huge export lists add them to `experimental.optimizePackageImports` (Next.js already covers `lucide-react`, `date-fns`, `recharts` and others by default; check the docs list, the option is marked experimental).
19. Lazy load heavy Client Components that are not visible on first paint (modals, charts, editors, maps) with `next/dynamic`, and load rarely used libraries with `import()` on interaction. Do not lazy load small or always-visible components: each one adds a request.
20. `ssr: false` is only allowed in Client Components (not in Server Components) and is for modules that read `window` or `document` on import.
21. Load analytics, chat widgets and logging after hydration, never in the critical path; use `next/script` strategies (`afterInteractive`, `lazyOnload`).
22. Preload code on intent (hover or focus on the trigger) for UI that users probably open next.
23. Run the bundle analyzer (`@next/bundle-analyzer`, or the built-in analyzer of your Next.js version if available) before and after adding a dependency; set a budget in review, for example no new dependency over 30 kB gzip without a reason.

### Re-renders and state (impact: medium)
24. Derive values during render; do not mirror props or state in extra state with a `useEffect` to sync them. Reset state with a `key` instead of an effect.
25. Put interaction logic in event handlers, not in effects that watch state.
26. Keep state as low as possible and split context by update frequency so a fast-changing value does not re-render unrelated consumers; subscribe to derived booleans, not raw objects.
27. Use the functional form of `setState` when the new value depends on the old one, and a lazy initializer (`useState(() => expensive())`) for costly initial values.
28. Use `startTransition` / `useDeferredValue` for non-urgent updates (filtering large lists) so typing stays responsive.
29. Use refs for transient values that must not trigger renders (scroll position, timers, last pointer position).
30. Never define a component inside another component; it remounts on every render and loses state.
31. Memoization: with React Compiler enabled (stable; Next.js 15.3.1 or later), do not add `useMemo`, `useCallback` or `memo` by default; without it, add them only where the profiler shows a cost, and keep effect dependencies primitive or stable.
32. Use a ternary (`cond ? <X/> : null`) rather than `cond && <X/>` when `cond` can be `0` or an empty string.

### Rendering and JavaScript details (impact: low to medium)
33. Virtualize or use `content-visibility: auto` for long lists; hoist static JSX and constants out of components.
34. Avoid hydration flicker for client-only data (theme, locale) with a tiny inline script or a cookie read on the server, not an effect that flips the UI after paint.
35. Build a `Map`/`Set` for repeated lookups, combine chained `filter().map()` passes in hot paths, use `toSorted()` instead of mutating sorted arrays, and hoist `RegExp` creation out of loops. Do this only in code that measurably runs often.
36. Use passive listeners for scroll and touch, and deduplicate global listeners.

### Component composition (impact: high for libraries)
37. Do not add a boolean prop per variation (`isCompact`, `showFooter`, `withIcon`); expose explicit variants or compose parts (`Card`, `Card.Header`, `Card.Body`) that share state through context.
38. Prefer `children` over `renderHeader`-style props; make the provider the only place that knows how state is stored, and give consumers a small interface (`state`, `actions`).
39. In React 19 code use `ref` as a prop instead of `forwardRef`, and `use(Context)` where it simplifies; check the project's React version first.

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

## Anti-patterns
- `"use client"` at the top of `page.tsx` "to make it work"; extract the interactive leaf.
- `useEffect(() => { fetch(...) }, [])` for data the server could render; fetch on the server or use a dedup library.
- Passing a whole `patient` object to a Client Component that shows the name; pass `{ name }`.
- `useMemo` and `useCallback` everywhere with wrong dependencies; remove or rely on the compiler.
- A single global context holding everything; split it or colocate state.
- Barrel `index.ts` re-exports of a large icon set imported in a layout.
- Server Action protected only by hiding the button.
- Awaiting auth, then permissions, then data in a row when two of them are independent.

## Handoffs
- To `design-ui`: loading, empty and error states for each Suspense boundary; skeleton design.
- To `shadcn`: which primitives are client components and how they compose in server pages.
- To `performance`: routes and interactions to measure with Lighthouse or traces; this skill supplies the code-level fixes.
- To `seguranca` and `auth`: Server Action and data-layer authorization review.
- To `testar-webapp`: critical flows to cover after a refactor.
- From `modelar-banco` and `api-design`: query shapes and DTOs the data layer exposes.

## Sources
- [Next.js docs: Fetching data](https://nextjs.org/docs/app/getting-started/fetching-data) — parallel and sequential fetching, streaming with Suspense and `loading.js`, `React.cache`, preloading, `use()` with promises.
- [Next.js docs: Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components) — `"use client"` boundary and bundle impact, passing minimal props, children slots, providers, `server-only`.
- [Next.js docs: Lazy loading](https://nextjs.org/docs/app/guides/lazy-loading) — `next/dynamic`, `ssr: false` restrictions, loading on interaction, preload on intent.
- [Next.js docs: Data security](https://nextjs.org/docs/app/guides/data-security) — data access layer, DTOs, Server Action authn/authz, return values, audit list.
- [Next.js docs: after](https://nextjs.org/docs/app/api-reference/functions/after) — non-blocking work, best-effort durability, stable since v15.1.0.
- [Next.js docs: optimizePackageImports](https://nextjs.org/docs/app/api-reference/config/next-config-js/optimizePackageImports) — option marked experimental, default optimized package list.
- [React docs: React Compiler introduction](https://react.dev/learn/react-compiler/introduction) — automatic memoization, stable status, manual memoization guidance, Next.js 15.3.1 or later.
- [vercel-labs/agent-skills react-best-practices and composition-patterns](https://github.com/vercel-labs/agent-skills) — idea only, no licence file in the local clone (`/home/claude/novos/vercel-labs_agent-skills`); category list and rule topics used as a checklist of ideas, all text written in own wording and facts taken from the Next.js and React docs above.
