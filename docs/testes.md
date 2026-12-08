# Testes

> 🇧🇷 Português · [🇺🇸 English](testes.en.md) · [← README](../README.md)

Duas partes: **(1)** como a forja ajuda a testar o *seu* sistema, por camada e por stack; **(2)** como a *própria* forja é testada.

## Parte 1 — testando o seu sistema

### A pirâmide e quem cuida de cada camada

```mermaid
flowchart TB
    E2E["E2E — jornadas críticas<br/>skill testar-webapp · agente executor-e2e"]
    INT["Integração e contrato — banco real, parceiros simulados, API<br/>skill testes-integracao"]
    UNI["Unitários — regras de negócio, teste primeiro<br/>skill tdd · agente testador"]
    E2E --> INT --> UNI
    COV["Cobertura e mutação<br/>skill cobertura-testes · agente analista-testes"] -.mede.-> UNI & INT
    CARGA["Carga<br/>skill testes-carga"] -.complementa.-> E2E
    DADOS["Dados de teste<br/>skill dados-teste"] -.alimenta.-> UNI & INT & E2E
```

| Camada | Pergunta que responde | Skill | Agente |
| --- | --- | --- | --- |
| Unitário | a regra de negócio está certa? | `tdd` | `testador` |
| Integração | a consulta, a transação, a migração e a API funcionam de verdade? | `testes-integracao` | `testador` |
| Contrato | o front e a API (ou dois serviços) concordam? | `testes-integracao` | — |
| E2E | o usuário consegue completar a jornada? | `testar-webapp` | `executor-e2e` |
| Carga | quantos usuários aguenta, com que latência? | `testes-carga` | `otimizador-performance` |
| Qualidade da suíte | os testes pegariam um bug? | `cobertura-testes` | `analista-testes` |
| Aceite do cliente | o cliente homologa? | `homologacao` | — |

### Regras que valem para todas as stacks
(do conjunto `common/testing.md`, instalado com `/forja:regras`)

- Toda mudança de comportamento vem com um teste que falha sem ela; todo bug corrigido vem com teste de regressão.
- Teste pelo que é público; simule só as fronteiras (rede, relógio, parceiros); use banco real nos testes de integração.
- Determinístico: relógio injetado, sem sleeps, sem dependência de ordem.
- Cobertura é sinal: gate de 80% no código alterado; mutação nos módulos críticos (dinheiro, permissão, tenant, saúde).
- Teste instável é bug; nunca pule teste sem avisar.

### Ferramentas por stack

| Stack | Unitário | Integração | HTTP parceiro | E2E | Cobertura | Mutação |
| --- | --- | --- | --- | --- | --- | --- |
| Java/Spring | JUnit 5 + AssertJ + Mockito | `@DataJpaTest`/`@SpringBootTest` + Testcontainers | WireMock | Playwright | JaCoCo | PIT |
| Kotlin | JUnit 5/Kotest + MockK | idem Java | WireMock | Playwright | Kover/JaCoCo | PIT |
| Angular | Karma/Jasmine, Jest ou Vitest + TestBed | `HttpTestingController` | — | Playwright/Cypress | Istanbul | Stryker |
| Node/TS | Vitest/Jest | Supertest + Testcontainers | MSW/nock | Playwright | v8/Istanbul | Stryker |
| React | Vitest + Testing Library | MSW | MSW | Playwright | v8 | Stryker |
| Python | pytest | pytest + Testcontainers/banco do Django | respx/responses | Playwright | coverage.py | mutmut |
| Go | `testing` (tabela) | Testcontainers for Go | `httptest.Server` | Playwright | `go test -cover` | go-mutesting |
| .NET | xUnit | WebApplicationFactory + Testcontainers | WireMock.Net | Playwright | coverlet | Stryker.NET |

Comandos exatos para rodar um teste e a suíte relacionada por stack: `skills/tdd/references/stacks.md`.

### O loop de verificação

`/forja:verificar` (ou `node scripts/forja-check.mjs`) roda as fases com os comandos do **seu** projeto, módulo a módulo:

```text
build → tipos → lint → testes [→ cobertura] → segredos → depuração → diff
```

| Resultado | Significado |
| --- | --- |
| PASSOU | o comando rodou nesta sessão e saiu com 0 |
| FALHOU | saiu com erro (a evidência mostra as últimas linhas) |
| NÃO VERIFICADO | não há comando para a fase, ou uma fase anterior falhou — **nunca conta como aprovado** |
| ATENÇÃO | achados não bloqueantes (restos de depuração) |

Opções: `--simular` (só mostra o plano), `--fases build,testes`, `--cobertura`, `--continuar` (não para no primeiro vermelho), `--json`.

### Fluxo típico numa mudança

1. `tdd` escreve o teste vermelho de cada tarefa (agente `testador`).
2. A implementação deixa verde; `testes-integracao` cobre consultas e parceiros.
3. `revisar` chama `analista-testes` para conferir se os testes provam a mudança.
4. `verificar` roda tudo; `cobertura-testes --cobertura` quando a mudança é crítica.
5. Jornadas afetadas rodam no `executor-e2e` antes do release.

## Parte 2 — testando a própria forja

```text
npm run validate   # scripts/ci/validate.mjs
npm test           # node --test tests/*.test.mjs
```

| O quê | Onde | O que garante |
| --- | --- | --- |
| Validador | `scripts/ci/validate.mjs` | orçamentos de tokens (descrições, regras common, tamanho das skills), front matter de skills/agentes/regras contra `schemas/`, versão igual ao plugin, par `pt-br/`, referências existentes, registro ↔ pastas, catálogo pt/en cita tudo, docs com par em inglês, links relativos, hooks ligados ↔ metadados, sintaxe dos hooks |
| Testes dos hooks | `tests/hooks.test.mjs` | cada hook responde certo em cada perfil (nega segredo, pergunta antes de `rm -rf /`, avisa depuração, não entra em laço no Stop...) com repositórios git temporários |
| Testes das bibliotecas | `tests/lib.test.mjs` | parser de front matter, validador de schema, padrões de segredo/depuração, detecção de stack (monorepo Java + Angular), leitura de mudanças |
| Nível de gasto e economia | `tests/nivel.test.mjs` | precedência do nível (tarefa > sessão > pessoal > projeto > usuário), `forja-nivel`, anúncio no `session-start` e no roteador, `output-trim` por nível mantendo o código de saída, custo fixo abaixo do orçamento |
| Testes dos scripts | `tests/scripts.test.mjs` | instalador de regras (instala, preserva edição, remove), `forja-check` (plano por módulo, NÃO VERIFICADO honesto), status e doctor |
| CI | `.github/workflows/ci.yml` | validate + test em Ubuntu e Windows, Node 18/20/22 |

Sem dependências: tudo usa `node:test`, `node:assert` e o próprio Node. Para testar um hook novo, use `runHook()` de `tests/helpers.mjs`.
