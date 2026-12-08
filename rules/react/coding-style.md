---
paths:
  - "**/*.tsx"
  - "**/*.jsx"
  - "**/next.config.*"
---
# React coding style

> Extends `../typescript/coding-style.md`. Skills: `react-boas-praticas` (full catalog), `design-ui`, `shadcn`. Reviewer agent: `revisor-react`.

## Components
- Function components only; one exported component per file, named like the file (`AgendaLista.tsx`).
- Props typed with a named `interface`/`type`; callbacks typed explicitly; no `React.FC` unless the project uses it.
- Keep components small: extract a child component or a custom hook when a component mixes data loading, state logic and a long JSX tree.
- Derive values during render instead of storing them in state; never copy props into state (unless it is an intentional initial value, named `initialX`).
- Lists: stable `key` from the data (`id`), never the array index for reorderable or editable lists.
- Conditional rendering with early returns or `&&` on booleans (not numbers: `{count > 0 && ...}`).

## Hooks
- Follow the Rules of Hooks (top level, same order every render); the `react-hooks` ESLint plugin stays on.
- `useEffect` only to synchronise with something outside React (subscriptions, DOM APIs, non-React widgets). Not for derived state, not for reacting to events (do it in the handler), not for fetching when a data library exists.
- Effects declare every dependency; clean up subscriptions, timers and requests (`AbortController`).
- `useMemo`/`useCallback` only after measuring a real cost, or when the React Compiler is not enabled and a memoized child needs stable props.
- Custom hooks start with `use`, return a small object or tuple, and encapsulate one concern (`useAgenda(clinicaId)`).

## Data and state
- Server state with TanStack Query/SWR or the framework's server data (Next.js Server Components, route loaders) — not hand-written `useEffect` + `useState` fetching.
- Local state first; lift it only as far as needed; Context for rarely changing values (theme, session), not high-frequency state; a store (Zustand, Redux Toolkit) only for real cross-tree client state.
- Forms: React Hook Form + Zod resolver (or the project's choice); validate on the server too.

## Next.js (App Router)
- Server Components by default; `'use client'` only on the leaves that need interactivity or browser APIs.
- Server Actions and route handlers validate input and check authorization on every call — they are public endpoints.
- No secrets in client components; only `NEXT_PUBLIC_` variables reach the browser.

## Styling and accessibility
- Use the project's styling system (Tailwind, CSS Modules, design-system components); no inline style objects for static styles.
- Semantic elements first (`button`, `a`, `label`, `nav`); every interactive element reachable and usable by keyboard; images with `alt`. See `../web/accessibility.md`.
