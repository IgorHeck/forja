---
paths:
  - "**/*.tsx"
  - "**/*.jsx"
---
# React patterns

> Extends `../typescript/patterns.md`. Skill: `react-boas-praticas` (rules catalog with performance impact).

## Composition
- Composition over configuration: pass `children` and slots instead of adding boolean props for every variant; compound components (`<Tabs><Tabs.List/>...`) for related parts.
- Container/presentational split for complex screens: a container fetches and handles mutations, a presentational component renders props and is easy to test and to put in Storybook.
- Feature folders (`features/agenda/{components,hooks,api,types}`), shared UI in `components/ui`.

## Data fetching
- One API module per feature (`features/agenda/api.ts`) with typed functions and query keys (`['agenda', clinicaId, data]`); components call hooks (`useAgendaDoDia`), never `fetch` directly.
- Mutations invalidate or update the exact query keys they affect; optimistic updates roll back on error.
- Avoid waterfalls: start independent requests in parallel (`Promise.all`, parallel queries, Server Components fetching side by side), prefetch on hover/route load.

## Performance
- Measure with the React Profiler before optimising. Typical fixes: move state down, split context, virtualise long lists (TanStack Virtual), lazy-load routes and heavy components (`React.lazy`, `next/dynamic`), avoid creating components inside components.
- Images through the framework component (`next/image`) or with explicit width/height and lazy loading.

## Errors and loading
- Error boundaries per route/feature with a useful fallback and a report to the error tracker; `Suspense` boundaries with skeletons that match the final layout.
- Every async view handles loading, empty, error and success.
