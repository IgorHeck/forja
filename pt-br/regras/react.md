> Versão de leitura em português das regras `rules/react/*.md`. As regras instaladas (em inglês) são as que o Claude carrega, só para arquivos `.tsx`/`.jsx`; este texto nunca é carregado.

# Regras React / Next.js

## 1. Estilo (`coding-style.md`) — estende `../typescript/coding-style.md`. Skills: `react-boas-praticas` (catálogo completo), `design-ui`, `shadcn`. Agente revisor: `revisor-react`.

### Componentes
- Só componentes de função; um componente exportado por arquivo, com o nome do arquivo (`AgendaLista.tsx`).
- Props tipadas com `interface`/`type` nomeado; callbacks tipados explicitamente; nada de `React.FC`, a menos que o projeto use.
- Componentes pequenos: extraia um filho ou um hook próprio quando o componente mistura carregamento de dados, lógica de estado e uma árvore JSX longa.
- Calcule valores durante a renderização em vez de guardá-los em estado; nunca copie props para o estado (a menos que seja um valor inicial intencional, chamado `initialX`).
- Listas: `key` estável vindo dos dados (`id`), nunca o índice do array em listas reordenáveis ou editáveis.
- Renderização condicional com retornos antecipados ou `&&` em booleanos (não números: `{count > 0 && ...}`).

### Hooks
- Siga as Regras dos Hooks (nível de topo, mesma ordem a cada renderização); o plugin `react-hooks` do ESLint fica ligado.
- `useEffect` só para sincronizar com algo fora do React (inscrições, APIs do DOM, widgets não React). Não para estado derivado, não para reagir a eventos (faça no handler), não para buscar dados quando existe uma biblioteca de dados.
- Efeitos declaram todas as dependências; limpe inscrições, timers e requisições (`AbortController`).
- `useMemo`/`useCallback` só depois de medir um custo real, ou quando o React Compiler não está ligado e um filho memorizado precisa de props estáveis.
- Hooks próprios começam com `use`, devolvem um objeto ou tupla pequenos e encapsulam uma preocupação (`useAgenda(clinicaId)`).

### Dados e estado
- Estado do servidor com TanStack Query/SWR ou os dados de servidor do framework (Server Components do Next.js, loaders de rota) — não com `useEffect` + `useState` escritos à mão.
- Estado local primeiro; suba só até onde precisa; Context para valores que mudam pouco (tema, sessão), não para estado de alta frequência; uma store (Zustand, Redux Toolkit) só para estado de cliente realmente compartilhado entre árvores.
- Formulários: React Hook Form + resolver do Zod (ou a escolha do projeto); valide no servidor também.

### Next.js (App Router)
- Server Components por padrão; `'use client'` só nas folhas que precisam de interatividade ou APIs do navegador.
- Server Actions e route handlers validam a entrada e checam autorização em toda chamada — são endpoints públicos.
- Nenhum segredo em componentes de cliente; só variáveis `NEXT_PUBLIC_` chegam ao navegador.

### Estilo e acessibilidade
- Use o sistema de estilos do projeto (Tailwind, CSS Modules, componentes do design system); nada de objetos de estilo inline para estilos estáticos.
- Elementos semânticos primeiro (`button`, `a`, `label`, `nav`); todo elemento interativo alcançável e usável pelo teclado; imagens com `alt`. Veja `../web/accessibility.md`.

## 2. Padrões (`patterns.md`) — estende `../typescript/patterns.md`. Skill: `react-boas-praticas` (catálogo de regras com impacto de performance).

### Composição
- Composição em vez de configuração: passe `children` e slots em vez de acrescentar props booleanas para cada variação; componentes compostos (`<Tabs><Tabs.List/>...`) para partes relacionadas.
- Divisão contêiner/apresentação em telas complexas: um contêiner busca dados e trata mutações, um componente de apresentação renderiza props e é fácil de testar e de pôr no Storybook.
- Pastas por funcionalidade (`features/agenda/{components,hooks,api,types}`), UI compartilhada em `components/ui`.

### Busca de dados
- Um módulo de API por funcionalidade (`features/agenda/api.ts`) com funções tipadas e chaves de query (`['agenda', clinicaId, data]`); componentes chamam hooks (`useAgendaDoDia`), nunca `fetch` direto.
- Mutações invalidam ou atualizam exatamente as chaves de query que afetam; atualizações otimistas desfazem no erro.
- Evite cascatas: inicie requisições independentes em paralelo (`Promise.all`, queries paralelas, Server Components buscando lado a lado), pré-carregue no hover/carregamento da rota.

### Performance
- Meça com o React Profiler antes de otimizar. Correções típicas: descer o estado, dividir o context, virtualizar listas longas (TanStack Virtual), carregar rotas e componentes pesados sob demanda (`React.lazy`, `next/dynamic`), não criar componentes dentro de componentes.
- Imagens pelo componente do framework (`next/image`) ou com largura/altura explícitas e carregamento preguiçoso.

### Erros e carregamento
- Error boundaries por rota/funcionalidade com um fallback útil e um relato ao rastreador de erros; fronteiras de `Suspense` com skeletons que imitam o layout final.
- Toda tela assíncrona trata carregando, vazio, erro e sucesso.

## 3. Testes (`testing.md`) — estende `../typescript/testing.md`. Skills: `tdd`, `testar-webapp`.

- React Testing Library com o executor do projeto (Vitest + jsdom/happy-dom, ou Jest). Teste o que o usuário vê e faz: `screen.getByRole('button', { name: /salvar/i })`, `userEvent.setup()` e depois `await user.click(...)`.
- Prioridade de consulta: `getByRole` → `getByLabelText` → `getByText` → `getByTestId` (último recurso). Nunca consulte por classes ou internals do componente.
- Interface assíncrona: `await screen.findByText(...)`/`waitFor` numa asserção; nada de envolver com `act` à mão quando a Testing Library já faz; nada de sleeps fixos.
- Rede: handlers do MSW para a API (os mesmos nos testes e no Storybook); verifique os estados carregando, sucesso, vazio e erro.
- Envolva as renderizações num helper `renderWithProviders` que define QueryClient (com `retry: false`), roteador e tema; um QueryClient novo por teste.
- Hooks próprios: `renderHook` só para hooks reutilizáveis com lógica real; senão teste pelo componente.
- Server Components e Server Actions: teste a lógica como funções assíncronas comuns; cubra a página com Playwright.
- Nada de snapshot de componentes inteiros; só snapshots inline pequenos de saída serializada estável que você leu.
- Checagens de acessibilidade com `jest-axe`/`vitest-axe` ou Playwright + axe nas páginas principais.

## 4. Segurança (`security.md`) — estende `../typescript/security.md`. Skill: `seguranca`.

- O JSX escapa texto por padrão. `dangerouslySetInnerHTML` só com HTML sanitizado pelo DOMPurify (ou produzido por você), com comentário dizendo por quê.
- Nunca ponha entrada do usuário em `href`/`src` sem conferir o esquema (bloqueie `javascript:` e `data:` em links); nunca monte conteúdo de `<script>` a partir de dados.
- Segredos nunca em código ou bundles de cliente: só `NEXT_PUBLIC_*`/`VITE_*` chegam ao navegador, então nada privado leva esse prefixo.
- Server Actions e route handlers são endpoints HTTP públicos: valide a entrada com schema, autentique, autorize o registro (tenant/posse) em toda chamada; não confie na interface escondendo um botão.
- Não passe objetos inteiros do banco de Server Components para Client Components; selecione os campos que a interface precisa (eles são serializados na página).
- O middleware não é a única camada de autenticação; confira de novo onde os dados são lidos ou gravados.
- Tokens de autenticação em cookies `HttpOnly`; nada de tokens no `localStorage` em apps com dados sensíveis.
- Configure CSP (nonces com o middleware do Next.js), `frame-ancestors`, HSTS e os outros cabeçalhos de segurança.
- Scripts de terceiros (analytics, widgets de chat) só carregam depois do consentimento quando coletam dados pessoais (LGPD); mantenha-os fora de páginas com dados de saúde.
