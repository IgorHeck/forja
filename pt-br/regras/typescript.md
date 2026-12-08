> Versão de leitura em português das regras `rules/typescript/*.md`. As regras instaladas (em inglês) são as que o Claude carrega, só para arquivos `.ts`/`.js` e configs do projeto; este texto nunca é carregado.

# Regras TypeScript / JavaScript

## 1. Estilo (`coding-style.md`) — estende `../common/coding-style.md`. Skills: `node-typescript` (backend), `react-boas-praticas`, `angular`. Agente revisor: `revisor-typescript`.

### Ferramentas
- Use o gerenciador de pacotes do projeto (o lockfile decide: `pnpm-lock.yaml` → pnpm, `yarn.lock` → yarn, senão npm) e os scripts dele (`npm run lint`, `typecheck`, `test`). Nunca misture lockfiles.
- TypeScript `strict: true` (mais `noUncheckedIndexedAccess` em projetos novos). Não afrouxe o `tsconfig` nem acrescente `// @ts-ignore` para calar um erro; `@ts-expect-error` com motivo só quando inevitável.
- ESLint + Prettier (ou Biome) como configurados; ESM (`import`/`export`) em código novo; Node LTS (≥ 20).

### Tipos
- Tipos explícitos de parâmetro e retorno em funções exportadas e métodos públicos; deixe a inferência cuidar das variáveis locais.
- `interface` para formatos de objeto que são estendidos ou implementados; `type` para uniões, interseções, tipos mapeados e utilitários.
- Uniões de literais (`'agendada' | 'cancelada'`) ou objetos `as const` em vez de `enum` (a menos que a interoperabilidade exija).
- Nada de `any`. Dado externo é `unknown` e passa por um schema (Zod, Valibot, class-validator no Nest) na fronteira; derive o tipo do schema (`z.infer`).
- Uniões discriminadas para resultados e estados; `switch` com checagem exaustiva `never`.
- Evite asserções de não nulo (`!`); estreite o tipo. Evite asserções de tipo (`as X`) em dados não confiáveis.

### Código
- `const` por padrão, `let` quando reatribuído, nunca `var`. Atualizações imutáveis com spread / `structuredClone`; não altere argumentos de função.
- `async`/`await` com `try/catch` onde o erro pode ser tratado; nunca uma promise solta (regra de lint `no-floating-promises`); `Promise.all` para trabalho independente, `Promise.allSettled` quando falha parcial é aceitável.
- Erros: lance subclasses de `Error` com `cause`; estreite o `unknown` no `catch` (`if (err instanceof X)`).
- Datas: guarde e envie ISO-8601 em UTC; formate com `Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo' })`; use uma biblioteca de datas (date-fns, polyfill do Temporal) para aritmética. Dinheiro em centavos inteiros ou biblioteca decimal, nunca ponto flutuante.
- Igualdade com `===`; encadeamento opcional e `??` em vez de `||` para padrões que podem ser `0`/`''`.
- Nada de `console.log` no código da aplicação — use o logger do projeto (pino, winston, `Logger` do Nest).
- Imports: nada de cadeias relativas fundas (`../../../`); use os aliases configurados. Sem imports circulares entre funcionalidades.

### Arquivos JavaScript
- Em projetos `.js` que não vão migrar, acrescente tipos JSDoc e `// @ts-check` onde ajudar; mantenha o JSDoc em sincronia com o código.

## 2. Padrões (`patterns.md`) — estende `../common/coding-style.md` e `../common/performance.md`. Skill: `node-typescript`. Frameworks de interface têm regras próprias (`../angular`, `../react`, `../vue`).

### Estrutura do backend
- Rota/controller → service → repository. Handlers validam a entrada (schema), chamam um service, mapeiam o resultado; regras de negócio nos services; acesso a dados nos repositories (Prisma, Drizzle, TypeORM, Knex).
- NestJS: módulos por funcionalidade, DTOs com `class-validator` + `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })` global, guards para autenticação, interceptors para preocupações transversais, exception filters para mapear erros.
- Express/Fastify: middleware assíncrono de tratamento de erros (o Express 5 trata promises rejeitadas; no Express 4 envolva os handlers); schemas do Fastify para validação e serialização.
- Configuração lida uma vez na inicialização a partir do ambiente e validada com schema (falhe rápido); nada de `process.env` espalhado pelo código.
- Injeção de dependências por construtores ou funções fábrica; nada de singletons no nível do módulo guardando estado de requisição.

### Erros e respostas da API
- Uma hierarquia de tipos de erro (`NotFoundError`, `ConflictError`, `ValidationError`) mapeada num único lugar para status HTTP e Problem Details da RFC 9457.
- Formatos de resposta consistentes; listas paginadas devolvem `{ items, nextCursor }` ou `{ items, page, total }`.

### Acesso a dados
- Prisma/Drizzle/TypeORM: selecione só os campos necessários, `include` com cuidado (N+1 por laços de `findUnique`), transações (`$transaction`) para escritas em várias etapas, migrações versionadas e aplicadas pelo deploy, nunca `db push` em produção.
- SQL cru só por template marcado / bind de parâmetros (`Prisma.sql`, `sql\`\``) — nunca concatenação de texto.
- Toda consulta de dados de tenant filtra pelo id do tenant vindo da sessão.

### Assíncrono e resiliência
- Timeouts no `fetch` (`AbortSignal.timeout(10_000)`), retries com backoff + jitter só para chamadas idempotentes.
- Trabalho longo para uma fila (BullMQ, pg-boss) — skill `jobs-filas`.
- Desligamento gracioso: trate `SIGTERM`, pare de aceitar requisições, termine o trabalho em andamento, feche os pools.

### Módulos e pacotes
- Pastas por funcionalidade (`src/agendamentos/{controller,service,repository,schema}.ts`), arquivos barrel só nas fronteiras de funcionalidade.
- Antes de acrescentar uma dependência: confira se é mantida, tipada, com licença (MIT/Apache/BSD) e se não duplica algo do repositório (skill `pesquisar-antes`).

## 3. Testes (`testing.md`) — estende `../common/testing.md`. Skills: `tdd`, `testes-integracao`, `cobertura-testes`, `testar-webapp`. Agentes: `testador`, `executor-e2e`, `analista-testes`.

### Executores
- Use o executor que o projeto tem: Vitest (padrão em projetos novos Vite/Node), Jest, `node:test`, Karma/Jasmine ou Jest/Vitest no Angular, Playwright para e2e. Nunca acrescente um segundo executor unitário.
- Rode uma vez, sem interação: `vitest run`, `jest --ci`, `ng test --watch=false`.

### Unitário e integração
- Testes junto do código (`agenda.service.test.ts` ao lado de `agenda.service.ts`) ou espelhados em `tests/` — siga o repositório.
- Simule o tempo com `vi.useFakeTimers()` / `jest.useFakeTimers()` e restaure; fixe o fuso no comando de teste (`TZ=America/Sao_Paulo`) quando datas importam.
- Fronteiras HTTP: MSW (`msw/node`) ou `nock` para chamadas de saída; Supertest (ou `inject` do Fastify) para as suas rotas.
- Banco: Testcontainers (`@testcontainers/postgresql`) ou um banco de teste descartável com as migrações aplicadas; limpe o estado por teste (rollback de transação ou truncate).
- Mocks: `vi.fn()`/`vi.spyOn` só nas fronteiras; restaure com `restoreMocks: true` na config.
- Testes de nível de tipo para genéricos complicados: `expectTypeOf` (Vitest) ou `tsd`.

### Ponta a ponta (Playwright)
- Localizadores voltados ao usuário (`getByRole`, `getByLabel`, `getByText`), asserções web-first (`await expect(locator).toBeVisible()`), nada de `waitForTimeout` fixo.
- Um storage state por papel vindo de um projeto de setup; dados de teste criados pela API, não pela interface.
- Traces na primeira repetição, screenshots na falha; rode em shards no CI.

### Cobertura
- `vitest run --coverage` (v8) ou `jest --coverage`; limites na config para código alterado e central; Stryker para teste de mutação em módulos críticos.

## 4. Segurança (`security.md`) — estende `../common/security.md`. Skills: `seguranca`, `auth`, `segredos-config`.

- Valide todo body, query, params e cabeçalhos de requisição com schema (Zod/Valibot/class-validator) e descarte chaves desconhecidas; nunca espalhe `req.body` numa chamada ao banco (mass assignment).
- SQL só com bind de parâmetros; nada de `eval`, `new Function`, `vm` com entrada do usuário; `child_process` com `execFile`/`spawn` e lista de argumentos, nunca `exec` com template string.
- Prototype pollution: nunca faça merge profundo de objetos não confiáveis em objetos existentes; rejeite as chaves `__proto__`, `constructor`, `prototype`; prefira `Object.create(null)`/`Map` para dicionários com chave vinda da entrada.
- Caminhos: `path.resolve(base, nome)` e confira se continua dentro de `base`.
- Segredos só no ambiente (`.env` no git-ignore, `.env.example` com nomes e sem valores); nunca em bundles de front-end — tudo com `NEXT_PUBLIC_`, `VITE_`, `NG_APP_` é público.
- Cookies `httpOnly`, `secure`, `sameSite`; tokens nunca no `localStorage` em apps sensíveis.
- Express: `helmet`, limite de tamanho do body, `express-rate-limit` (ou equivalente) nas rotas de autenticação, `app.disable('x-powered-by')`, CORS com origens explícitas.
- SSRF: lista de hosts permitidos antes de buscar URLs vindas do usuário; bloqueie faixas de IP privadas.
- Dependências: lockfile versionado; `npm audit --omit=dev` (ou `pnpm audit`) no CI; revise scripts de instalação de pacotes novos; fixe GitHub Actions por SHA.
- JWT: verifique a assinatura com o algoritmo esperado (nunca aceite `none`), issuer, audience, expiração.
