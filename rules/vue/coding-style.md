---
paths:
  - "**/*.vue"
  - "**/nuxt.config.*"
  - "**/stores/**/*.ts"
  - "**/composables/**/*.ts"
---
# Vue / Nuxt coding style

> Extends `../typescript/coding-style.md`. Reviewer agent: `revisor-vue`.

- Vue 3 with `<script setup lang="ts">` and the Composition API for new code; match Options API in legacy files instead of mixing styles inside one component.
- Props with `defineProps<{...}>()` and `withDefaults`; emits with typed `defineEmits<{ (e: 'salvar', id: string): void }>()`; `defineModel()` for v-model (3.4+). Never mutate props.
- `ref` for primitives and replaced values, `reactive` only for objects you never reassign; `computed` for derived state (no side effects); `watch`/`watchEffect` only for side effects, with cleanup (`onWatcherCleanup` or the `onCleanup` argument).
- Do not destructure `reactive`/props without `toRefs` (loses reactivity).
- Reusable logic in composables (`useAgenda`), returning refs; one concern each.
- State shared across routes in Pinia setup stores; server data through the framework (`useFetch`/`useAsyncData` in Nuxt) or TanStack Query.
- Templates: `v-for` always with `:key` from data; never `v-if` and `v-for` on the same element; no heavy expressions in templates (use `computed`).
- Single-file components named in PascalCase, multi-word (`AgendaLista.vue`); props camelCase in script, kebab-case in templates.
- Nuxt: server routes in `server/api` validate input (h3 `readValidatedBody` with Zod) and check auth; `runtimeConfig.public` is shipped to the browser — secrets only in private `runtimeConfig`.
- Security: no `v-html` with untrusted content (sanitize with DOMPurify first); no user input in dynamic `:href` without scheme checks.
