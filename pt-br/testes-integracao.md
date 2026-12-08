> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/testes-integracao/SKILL.md`; este texto nunca é carregado pelo Claude.

# Testes de integração e de contrato

Este departamento é dono do meio da pirâmide de testes: testes que rodam o seu código contra infraestrutura real (banco, broker, cache) e simulações realistas do mundo externo. O resultado garantido: consultas, transações, migrações, serialização, filtros de segurança e integrações com parceiros são provados antes da produção, numa suíte que continua rápida e determinística.

## Quando usar
- Um repository, consulta, migração ou transação precisa ser provado contra o motor de banco real.
- Um endpoint precisa ser testado pelo framework (validação, segurança, JSON, códigos de status).
- O sistema chama parceiros (pagamentos, NFS-e, WhatsApp, APIs do setor público) ou consome/produz mensagens.
- Dois serviços (ou front e back) precisam de um contrato que quebre o build quando um lado muda.

**Não serve para:** o ciclo vermelho-verde de uma unidade (`tdd`); jornadas no navegador (`testar-webapp`); carga e estresse (`testes-carga`); factories e desenho de dados de seed (`dados-teste`); medir cobertura (`cobertura-testes`).

## Modos
- **build** — escreve os testes de integração/contrato e a infraestrutura de teste (contêineres, simulações, fixtures)
- **review** — audita a camada de integração; a saída segue o Relatório de Revisão em `../diretor/references/contract.md`
- **plan** — como chefe dos testes de integração de um projeto novo; a saída segue o Plano do Departamento no mesmo contrato

## Princípios centrais
1. **Mesmo motor da produção.** Comportamento de PostgreSQL se prova em PostgreSQL, não em H2 ou SQLite.
2. **Simule o mundo, não você.** Parceiros são simulados no nível HTTP; o seu código roda de verdade.
3. **Cada teste é dono dos seus dados.** Isolamento por rollback de transação, truncate ou tenants únicos — nunca dependência de ordem.
4. **Rápido o bastante para rodar em todo PR.** Contêineres reaproveitados; a suíte roda em paralelo.
5. **Contratos quebram o build do produtor.** Uma mudança incompatível é pega antes do deploy, não pelo consumidor em produção.

## Fluxo (build)
1. Faça o inventário das fronteiras: banco(s), cache, broker, armazenamento de objetos, cada parceiro HTTP, cada consumidor da sua API. Marque quais já têm testes.
2. Escolha por fronteira (tabela nas Regras); confirme que há Docker localmente e no CI (o `ubuntu-latest` do GitHub Actions tem Docker).
3. Monte o arcabouço uma vez: uma classe base/fixture que sobe os contêineres (reaproveitados na execução), aplica as migrações, fornece os clientes e limpa os dados.
4. Escreva testes para comportamentos que só aparecem integrados: violações de constraint, transações e rollbacks, locks/concorrência, paginação e ordenação, contrato JSON, filtros de autenticação, erros de parceiros (timeouts, 4xx, 5xx, corpos malformados), retries e idempotência.
5. Rode-os no CI como etapa ou marcação separada (`*IT.java` com Failsafe, `//go:build integration`, marcador `integration` do pytest, projeto `integration` do Vitest), em paralelo onde for seguro.

## Regras

### Ferramentas por stack
| Stack | Banco/broker | Simulação de parceiro HTTP | Sua API |
| --- | --- | --- | --- |
| Java/Kotlin | Testcontainers + `@ServiceConnection` (Spring Boot 3.1+) ou Dev Services do Quarkus | WireMock | `MockMvc`/`MockMvcTester`, `WebTestClient`, REST Assured |
| Node/TS | `@testcontainers/postgresql` etc. | MSW (`msw/node`) ou nock | Supertest, `fastify.inject`, `Test.createTestingModule` do Nest |
| Python | `testcontainers` (`PostgresContainer`) ou o banco de teste do Django | `respx` (httpx), `responses` (requests) | `TestClient`/`httpx.AsyncClient` do FastAPI, `APIClient` do DRF |
| Go | Testcontainers for Go | `httptest.Server` | `httptest.NewRecorder` com o roteador real |
| .NET | `Testcontainers.PostgreSql`/`MsSql` + Respawn | WireMock.Net ou um `HttpMessageHandler` falso | `WebApplicationFactory<Program>` |

### Testes de banco
1. Aplique as migrações reais (Flyway, Liquibase, Prisma, Alembic, EF) no contêiner ao iniciar — isso também testa as migrações.
2. Isolamento: envolva cada teste numa transação desfeita no fim, ou faça truncate das tabelas tocadas, ou dê a cada teste um tenant próprio. Nunca dependa da ordem dos testes.
3. Reaproveite contêineres entre testes (contêineres estáticos/singleton, reuse do Testcontainers localmente); um contêiner por motor por execução.
4. Teste o que testes unitários não alcançam: unique constraints (agendamento duplicado → conflito), chaves estrangeiras, `SELECT ... FOR UPDATE`/lock otimista com duas transações concorrentes, estabilidade da paginação, isolamento de tenant (usuário do tenant A não lê o B).
5. Use dados realistas, mas sintéticos (`dados-teste`); nunca dumps de produção sem anonimização.

### Simulação de parceiros
6. Simule na fronteira HTTP com respostas gravadas ou escritas à mão que batam com a documentação do parceiro; inclua os modos de falha: timeout, 429 com `Retry-After`, 500, JSON inválido, webhook duplicado.
7. Verifique o que você enviou (método, caminho, cabeçalhos como chaves de idempotência, corpo) quando a requisição é o comportamento.
8. Mantenha um conjunto pequeno de testes opcionais contra o sandbox do parceiro (marcados, fora de todo PR) para detectar mudanças.

### Testes de API
9. Passe pelo roteamento, validação, serialização e filtros de segurança reais; verifique status, cabeçalhos (`Location`, cache) e formato do corpo; inclua os casos não autenticado (401), proibido (403) e de outro tenant (404/403).

### Mensagens e jobs
10. Rode o broker real (Kafka, RabbitMQ, Redis) num contêiner ou o binder de teste em memória só quando for o jeito suportado pelo framework; verifique o efeito colateral, não a chamada interna; teste reentrega/idempotência e o caminho de dead-letter.

### Contratos
11. Contratos guiados pelo consumidor (Pact) quando equipes/repositórios diferentes são donos do consumidor e do produtor: os testes do consumidor geram o pact, o produtor o verifica no CI, `can-i-deploy` controla a liberação. Para uma única equipe com um front e uma API, um schema OpenAPI conferido nos dois builds muitas vezes basta (`api-design`).

### Velocidade e CI
12. Testes de integração rodam em todo PR; alvo de até ~5 minutos no total; divida com marcações/shards quando crescer. Faça cache das imagens de contêiner no CI quando possível.
13. Teste de integração instável é bug: encontre o estado compartilhado ou a corrida; não acrescente sleeps nem retries cegos.

## Checklist de revisão
| # | Checagem | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | SQL específico do banco testado no motor real | config de teste (H2/SQLite × contêiner) | alta |
| 2 | Migrações aplicadas nos testes | setup do arcabouço | média |
| 3 | Testes isolados (rollback/truncate/tenant) | fixtures | alta |
| 4 | Isolamento de tenant provado por um teste | procurar casos entre tenants | crítica (multi-tenant) |
| 5 | Modos de falha dos parceiros testados | simulações de timeout/4xx/5xx | alta |
| 6 | Nenhuma chamada real a parceiro na suíte padrão | config de rede, simulações | alta |
| 7 | Testes de API cobrem 401/403/validação | testes de endpoint | média |
| 8 | Testes de integração rodam no CI | workflow | alta |
| 9 | Tempo da suíte aceitável (< ~5 min) | tempos do CI | baixa |
| 10 | Contratos verificados quando as equipes são separadas | checagens Pact/OpenAPI | média |

## Plano: o que este departamento entrega
- **Fundação:** arcabouço por stack (contêineres, migrações, limpeza), biblioteca de simulações de parceiros, job de CI com Docker.
- **MVP:** testes de integração para todo repository com SQL próprio, caminhos de autenticação e validação de cada endpoint, modos de falha de cada parceiro.
- **Crescimento:** testes de contrato entre equipes, testes de broker, checagens de mudança contra sandbox, shards.
- **Decisões para o usuário:** Testcontainers ou banco de teste compartilhado; Pact ou contratos só por schema.
- **Depende de:** `dados-teste` (factories), `api-design` (schemas), `containers-ambientes` (Docker no CI), `integracoes-webhooks` (comportamento dos parceiros).

## Antipadrões
- H2 em "modo PostgreSQL" provando consultas de PostgreSQL — ele mente sobre locks, JSON, funções e constraints.
- Mockar o ORM ou o repository num teste "de integração".
- Um banco gigante com seed compartilhado por todos os testes.
- Testar um parceiro só no caminho feliz.

## Passagens
- `tdd` — ciclo unitário; `testar-webapp` — jornadas; `cobertura-testes` — medir as lacunas.
- `dados-teste` — factories e dados anonimizados; `migracoes-banco` — migrações sob teste.
- Skills de stack `java-spring`, `node-typescript`, `python-backend`, `go-backend`, `dotnet` — particularidades do framework.
- Agentes `testador` (escreve os testes), `analista-testes` (encontra lacunas), `verificador`.

## Fontes
- [Testcontainers](https://testcontainers.com/) e [Testcontainers para Java](https://java.testcontainers.org/) — contêineres por linguagem, reuso, módulos.
- [Spring Boot: suporte a Testcontainers](https://docs.spring.io/spring-boot/reference/testing/testcontainers.html) — `@ServiceConnection`.
- [Documentação do WireMock](https://wiremock.org/docs/) — stubs, simulação de falhas, verificação de requisições.
- [Mock Service Worker](https://mswjs.io/docs/) — simulação no nível de rede em Node.
- [Documentação do Pact](https://docs.pact.io/) — contratos guiados pelo consumidor, verificação no produtor, can-i-deploy.
- [Testes de integração no ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/test/integration-tests) — `WebApplicationFactory`.
- [Martin Fowler: The Practical Test Pyramid](https://martinfowler.com/articles/practical-test-pyramid.html) — camadas de integração e contrato.
- [ECC: springboot-tdd, python-testing, golang-testing, csharp-testing, contract-first](https://github.com/affaan-m/ECC) (MIT) — práticas por stack; parafraseado.
