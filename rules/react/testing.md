---
paths:
  - "**/*.test.tsx"
  - "**/*.spec.tsx"
  - "**/*.test.jsx"
  - "**/*.spec.jsx"
---
# React testing

> Extends `../typescript/testing.md`. Skills: `tdd`, `testar-webapp`.

- React Testing Library with the project's runner (Vitest + jsdom/happy-dom, or Jest). Test what the user sees and does: `screen.getByRole('button', { name: /salvar/i })`, `userEvent.setup()` then `await user.click(...)`.
- Query priority: `getByRole` → `getByLabelText` → `getByText` → `getByTestId` (last resort). Never query by class names or component internals.
- Async UI: `await screen.findByText(...)`/`waitFor` on an assertion; no manual `act` wrapping when Testing Library already handles it; no fixed sleeps.
- Network: MSW handlers for the API (same handlers in tests and Storybook); assert loading, success, empty and error states.
- Wrap renders in a `renderWithProviders` helper that sets QueryClient (with `retry: false`), router and theme; a fresh QueryClient per test.
- Custom hooks: `renderHook` only for reusable hooks with real logic; otherwise test them through the component.
- Server Components and Server Actions: test the logic as plain async functions; cover the page with Playwright.
- No snapshot tests of whole components; small inline snapshots only for stable serialised output you have read.
- Accessibility checks with `jest-axe`/`vitest-axe` or Playwright + axe on key pages.
