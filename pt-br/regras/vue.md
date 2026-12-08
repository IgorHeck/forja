> Versão de leitura em português das regras `rules/vue/*.md`. As regras instaladas (em inglês) são as que o Claude carrega, só para arquivos Vue/Nuxt; este texto nunca é carregado.

# Regras Vue / Nuxt

## 1. Estilo (`coding-style.md`) — estende `../typescript/coding-style.md`. Agente revisor: `revisor-vue`.

- Vue 3 com `<script setup lang="ts">` e Composition API em código novo; siga a Options API em arquivos legados em vez de misturar estilos dentro de um componente.
- Props com `defineProps<{...}>()` e `withDefaults`; emits com `defineEmits<{ (e: 'salvar', id: string): void }>()` tipado; `defineModel()` para v-model (3.4+). Nunca altere props.
- `ref` para primitivos e valores substituídos, `reactive` só para objetos que você nunca reatribui; `computed` para estado derivado (sem efeitos colaterais); `watch`/`watchEffect` só para efeitos colaterais, com limpeza (`onWatcherCleanup` ou o argumento `onCleanup`).
- Não desestruture `reactive`/props sem `toRefs` (perde a reatividade).
- Lógica reutilizável em composables (`useAgenda`), devolvendo refs; uma preocupação cada.
- Estado compartilhado entre rotas em stores Pinia no estilo setup; dados do servidor pelo framework (`useFetch`/`useAsyncData` no Nuxt) ou TanStack Query.
- Templates: `v-for` sempre com `:key` vindo dos dados; nunca `v-if` e `v-for` no mesmo elemento; nada de expressões pesadas no template (use `computed`).
- Componentes de arquivo único em PascalCase, com várias palavras (`AgendaLista.vue`); props em camelCase no script, kebab-case nos templates.
- Nuxt: rotas de servidor em `server/api` validam a entrada (`readValidatedBody` do h3 com Zod) e checam autenticação; `runtimeConfig.public` vai para o navegador — segredos só no `runtimeConfig` privado.
- Segurança: nada de `v-html` com conteúdo não confiável (sanitize com DOMPurify antes); nada de entrada do usuário em `:href` dinâmico sem checar o esquema.

## 2. Testes (`testing.md`) — estende `../typescript/testing.md`. Skills: `tdd`, `testar-webapp`.

- Vitest + Vue Test Utils (`mount`) ou Vue Testing Library (`render`, `screen.getByRole`); Nuxt com `@nuxt/test-utils` (`mountSuspended`) e o ambiente `nuxt` do Vitest para componentes que usam composables do Nuxt.
- Teste pela saída renderizada e pelos eventos emitidos (`wrapper.emitted('salvar')`), não por refs internas.
- `await flushPromises()`/`await nextTick()` depois de ações que atualizam o DOM; nada de sleeps fixos.
- Pinia: `createTestingPinia({ createSpy: vi.fn })` para componentes; teste as stores direto com `setActivePinia(createPinia())`.
- Fronteira da API simulada com MSW; `registerEndpoint` do Nuxt para rotas de servidor em testes de componente.
- E2E com Playwright contra `nuxi build && nuxi preview` (ou o servidor de desenvolvimento no CI com porta fixa).
