> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/node-typescript/SKILL.md`; este texto nunca é carregado pelo Claude.

# Backends em Node.js e TypeScript

Este departamento é dono do TypeScript/JavaScript do lado do servidor. O resultado garantido: código estritamente tipado onde toda entrada externa passa por um schema, lógica de negócio separada do transporte e do armazenamento, acesso a banco sem surpresas, chamadas externas resilientes e testes que rodam em segundos.

## Quando usar
- Construir ou alterar uma API, worker, CLI ou pacote TypeScript compartilhado em Node.js.
- Revisar ou planejar um backend Node; levar código JavaScript para TypeScript.

**Não serve para:** frameworks de interface (`react-boas-praticas`, `angular`, regras de Vue); convenções de contrato HTTP (`api-design`); desenho de schema (`modelar-banco`); build vermelho (`corrigir-build`).

## Modos
- **build** — implementa no framework do projeto, teste primeiro, com typecheck, lint e testes verdes
- **review** — audita o backend Node; a saída segue o Relatório de Revisão em `../diretor/references/contract.md` (revisão de diff: agente `revisor-typescript`)
- **plan** — como chefe do backend Node de um projeto novo; a saída segue o Plano do Departamento no mesmo contrato

## Princípios centrais
1. **Os tipos acabam na fronteira, a menos que você faça o parse.** Tudo que vem de fora é `unknown` até um schema dizer o contrário.
2. **Transporte, regras e armazenamento são separados.** Handlers traduzem, services decidem, repositories persistem.
3. **Assíncrono é onde os bugs se escondem.** Toda promise é aguardada ou tratada de propósito; toda chamada externa tem timeout.
4. **Configuração é código.** Lida e validada na inicialização; o processo se recusa a subir sem ela.
5. **Use a plataforma.** `fetch`, `node:test`, `AbortSignal.timeout`, `structuredClone` do Node antes de adicionar pacotes.

## Fluxo (build)
1. Leia `package.json` (framework, ORM, executor de testes, scripts, `type: module`?), `tsconfig.json`, config de lint e uma funcionalidade existente; copie a forma. Sugira `/forja:regras instalar` se `.claude/rules/forja/typescript/` não existir.
2. Defina o schema de entrada e saída (Zod ou a validação de DTO do framework), a função do service, os erros e a consulta.
3. Teste primeiro (`tdd`): testes unitários do service; testes de rota com Supertest/`fastify.inject`/módulo de testes do Nest; testes de repository contra banco real (Testcontainers) para consultas não triviais.
4. Implemente seguindo as Regras; `npm run typecheck`, `lint`, `test` verdes.
5. Revise com `revisor-typescript`; `verificar`.

## Regras

### TypeScript
1. `strict: true`; projetos novos acrescentam `noUncheckedIndexedAccess` e `exactOptionalPropertyTypes` quando a equipe aceitar. Nunca afrouxe para corrigir um erro.
2. Nada de `any`; `unknown` + parse por schema para dados externos; tipos derivados dos schemas (`z.infer<typeof Schema>`), não escritos duas vezes.
3. Uniões discriminadas para resultados e estados, `switch` exaustivo com checagem `never`.
4. ESM para código novo; aliases de caminho em vez de `../../..`; nada de export default em módulos compartilhados (refatoração e auto-import melhores).

### Estrutura
5. Pastas por funcionalidade: `src/<funcionalidade>/{<f>.routes|controller.ts, <f>.service.ts, <f>.repository.ts, <f>.schema.ts, <f>.test.ts}`; `src/shared/` para código realmente compartilhado; `src/config.ts` lê o ambiente uma vez.
6. NestJS: módulo por funcionalidade; `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })` global; guards para autenticação/autorização; exception filter mapeando erros de domínio; `ConfigModule` com validação.
7. Express: v5 (erros assíncronos tratados) ou handlers assíncronos encapsulados na v4; um middleware de erro no final; `helmet`, limite de tamanho do body, rate limit nas rotas de autenticação.
8. Fastify: JSON schemas (ou type provider do Zod) em toda rota para validação e serialização rápida; plugins encapsulados por funcionalidade.

### Erros
9. Uma hierarquia pequena (`AppError` → `NotFoundError`, `ConflictError`, `ForbiddenError`, `ValidationError`) com um código; um único mapeador para status HTTP + Problem Details; erros desconhecidos viram 500 com mensagem genérica e id de correlação registrado.
10. Erros mantêm o `cause`; nunca `catch` devolvendo um padrão em silêncio.

### Dados
11. Prisma/Drizzle: `select` só dos campos necessários; evitar consultas dentro de laços (use filtros `in` ou `include` de propósito); `$transaction` / `db.transaction` para escritas em várias etapas; migrações versionadas (`prisma migrate dev` localmente, `migrate deploy` no CI/CD); nada de `db push` em produção.
12. Filtro de tenant em toda consulta de dados de tenant, de preferência garantido num helper único de repository ou extensão do Prisma, mais testes provando o isolamento.
13. SQL cru só por template marcado (`Prisma.sql`, `sql\`\``).

### Resiliência e operação
14. `fetch(url, { signal: AbortSignal.timeout(10_000) })`; retries com backoff + jitter só para chamadas idempotentes (`p-retry` ou um helper pequeno).
15. Trabalho em segundo plano numa fila (BullMQ com Redis, pg-boss com Postgres) com jobs idempotentes e retries (`jobs-filas`).
16. Desligamento gracioso em `SIGTERM`/`SIGINT`: parar de aceitar, drenar, fechar pools de banco e filas dentro de um prazo.
17. Logs com pino (JSON, id da requisição via `AsyncLocalStorage`/suporte do framework), mascarando `authorization`, `password`, `cpf`; endpoints de health para liveness/readiness.

### Testes
18. Vitest (novo) ou o executor existente; Supertest/inject para HTTP; MSW ou nock para HTTP de saída; Testcontainers (`@testcontainers/postgresql`) para o banco; timers falsos restaurados depois de cada teste.
19. Cobertura via `vitest run --coverage` (v8) com limites nos services; Stryker para módulos críticos (`cobertura-testes`).

### Projetos em JavaScript
20. JS puro que vai viver muito: acrescente `// @ts-check` + tipos JSDoc arquivo por arquivo, ou migre para TS aos poucos (`allowJs`, `checkJs`), uma pasta por mudança, testes verdes depois de cada passo.

## Checklist de revisão
| # | Checagem | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Toda rota valida body/query/params com schema | ler rotas/DTOs | crítica |
| 2 | Autenticação + checagem de tenant em toda rota protegida | guards/middleware + services | crítica |
| 3 | Nenhum SQL concatenado; nenhum `exec` com template | grep | crítica |
| 4 | Nenhuma promise solta | regra de lint `no-floating-promises`, grep `forEach(async` | alta |
| 5 | Chamadas externas com timeout | grep `fetch(`, config do axios | alta |
| 6 | Mapeamento central de erros, sem stack trace para o cliente | middleware/filtro de erros | alta |
| 7 | Config validada na inicialização | `config.ts` | média |
| 8 | Sem N+1 / consultas sem limite | repositories | alta |
| 9 | TS `strict`, sem `any` se espalhando | `tsconfig.json`, grep `: any` | média |
| 10 | Desligamento gracioso | arquivo de bootstrap | média |
| 11 | Logs estruturados e mascarados | configuração do logger | alta |
| 12 | Testes rodam no CI com limite de cobertura | workflow de CI | média |
| 13 | Lockfile versionado; `npm audit` no CI | repositório + CI | média |

## Plano: o que este departamento entrega
- **Fundação:** escolha do framework, config do TS, convenções de pastas, leitura de config, modelo de erros, logger, acesso a banco + migrações, executor de testes, CI, Dockerfile.
- **MVP:** primeiras funcionalidades com testes; integração de autenticação; filas para trabalho lento.
- **Crescimento:** linhas de base de performance, cache (`cache`), observabilidade (`observabilidade`), divisão em pacotes num monorepo (pnpm/turborepo) só quando necessário.
- **Decisões para o usuário:** NestJS ou Express/Fastify, Prisma ou Drizzle ou TypeORM, backend de fila, monorepo ou não.
- **Depende de:** `api-design`, `modelar-banco`, `auth`, `jobs-filas`, `observabilidade`.

## Antipadrões
- Tipos escritos à mão para bodies que nunca são validados — faça o parse com schema.
- Lógica de negócio em handlers de rota ou chamadas do Prisma em controllers.
- `try { ... } catch { return [] }` — esconde quedas.
- Uma dependência nova para um helper — confira a plataforma e o repositório primeiro (`pesquisar-antes`).

## Passagens
- `api-design`, `auth`, `multi-tenant`, `seguranca` — contrato e segurança.
- `jobs-filas`, `integracoes-webhooks`, `observabilidade` — trabalho assíncrono, parceiros, telemetria.
- `tdd`, `testes-integracao`, `cobertura-testes`; agentes `testador`, `analista-testes`.
- Agente `revisor-typescript` — revisão do diff; `corrigir-build` — builds vermelhos; `verificar` — portão final.

## Fontes
- [Handbook do TypeScript e referência do tsconfig](https://www.typescriptlang.org/tsconfig/) — `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`.
- [Documentação do Node.js](https://nodejs.org/docs/latest/api/) — `fetch`, `AbortSignal.timeout`, `AsyncLocalStorage`, sinais do processo.
- [Documentação do NestJS](https://docs.nestjs.com/) — módulos, pipes e validação, guards, exception filters, configuração.
- [Guia de migração do Express 5](https://expressjs.com/en/guide/migrating-5.html) — tratamento de erros assíncronos.
- [Documentação do Fastify](https://fastify.dev/docs/latest/) — validação e serialização, encapsulamento.
- [Documentação do Prisma](https://www.prisma.io/docs) — select/include, transações, migrate deploy, consultas cruas.
- [Documentação do Zod](https://zod.dev/) — parse por schema e tipos inferidos.
- [Guia do Vitest](https://vitest.dev/guide/) e [MSW](https://mswjs.io/docs/) — testes, cobertura, simulação de rede.
- [Node.js Best Practices (goldbergyoni)](https://github.com/goldbergyoni/nodebestpractices) — lido só para ideias de checklist (CC BY-SA 4.0; nada copiado).
- [ECC: typescript-patterns, backend-patterns, nestjs-patterns, rules/typescript](https://github.com/affaan-m/ECC) (MIT) — prioridades de revisão; parafraseado.
