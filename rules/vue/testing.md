---
paths:
  - "**/*.spec.ts"
  - "**/*.test.ts"
  - "**/vitest.config.*"
---
# Vue / Nuxt testing

> Extends `../typescript/testing.md`. Skills: `tdd`, `testar-webapp`.

- Vitest + Vue Test Utils (`mount`) or Vue Testing Library (`render`, `screen.getByRole`); Nuxt with `@nuxt/test-utils` (`mountSuspended`) and the `nuxt` Vitest environment for components that use Nuxt composables.
- Test through the rendered output and emitted events (`wrapper.emitted('salvar')`), not internal refs.
- `await flushPromises()`/`await nextTick()` after actions that update the DOM; no fixed sleeps.
- Pinia: `createTestingPinia({ createSpy: vi.fn })` for components; test stores directly with `setActivePinia(createPinia())`.
- API boundary mocked with MSW; Nuxt `registerEndpoint` for server routes in component tests.
- E2E with Playwright against `nuxi build && nuxi preview` (or the dev server in CI with a fixed port).
