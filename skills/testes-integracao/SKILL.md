---
name: testes-integracao
description: "Integration and contract tests that prove the pieces work together: real databases and brokers with Testcontainers (Java, Node, Python, Go, .NET), HTTP partners faked with WireMock, MSW, nock, respx or httptest, API tests through the framework (MockMvc, Supertest, TestClient, WebApplicationFactory), message and job tests, consumer-driven contract tests with Pact, data isolation per test, and running them fast in CI. Builds, reviews and plans the integration layer of the test pyramid. Triggers: teste de integração, testcontainers, banco real nos testes, wiremock, msw, nock, teste de contrato, pact, testar API, testar repositório, testar fila, integration test, contract test, H2 vs postgres. Not for: unit test-first loop (tdd), browser journeys (testar-webapp), load (testes-carga), seed data design (dados-teste)."
license: MIT
metadata:
  department: qualidade
  argument-hint: "[review|plan] <module, endpoint or integration to test>"
  forja-version: "0.2.0"
---

# Integration and contract tests

This department owns the middle of the test pyramid: tests that run your code against real infrastructure (database, broker, cache) and realistic fakes of the outside world. The outcome it guarantees: queries, transactions, migrations, serialisation, security filters and partner integrations are proven before production, in a suite that stays fast and deterministic.

## When to use
- A repository, query, migration or transaction needs proof against the real database engine.
- An endpoint must be tested through the framework (validation, security, JSON, status codes).
- The system calls partners (payments, NFS-e, WhatsApp, public-sector APIs) or consumes/produces messages.
- Two services (or front and back) need a contract that breaks the build when one side changes.

**Not for:** the red-green loop for a unit (`tdd`); browser journeys (`testar-webapp`); load and stress (`testes-carga`); factories and seed data design (`dados-teste`); measuring coverage (`cobertura-testes`).

## Modes
- **build** — writes the integration/contract tests and the test infrastructure (containers, fakes, fixtures)
- **review** — audits the integration layer; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of integration testing for a new project; output follows the Department Plan in the same contract

## Core principles
1. **Same engine as production.** PostgreSQL behaviour is proven on PostgreSQL, not H2 or SQLite.
2. **Fake the world, not yourself.** Partners are faked at the HTTP level; your own code runs for real.
3. **Each test owns its data.** Isolation by transaction rollback, truncation or unique tenants — never order dependence.
4. **Fast enough to run on every PR.** Containers are reused; the suite parallelises.
5. **Contracts fail the producer's build.** A breaking change is caught before deploy, not by the consumer in production.

## Workflow (build)
1. Inventory boundaries: database(s), cache, broker, object storage, each HTTP partner, each consumer of your API. Mark which already have tests.
2. Choose per boundary (table in Rules); confirm Docker is available locally and in CI (GitHub Actions `ubuntu-latest` has Docker).
3. Build the harness once: a base class/fixture that starts containers (reused per run), applies migrations, provides clients and resets data.
4. Write tests for behaviours that only show up integrated: constraint violations, transactions and rollbacks, locking/concurrency, pagination and sorting, JSON contract, auth filters, partner errors (timeouts, 4xx, 5xx, malformed bodies), retries and idempotency.
5. Run them in CI as a separate step or tag (`*IT.java` with Failsafe, `//go:build integration`, pytest marker `integration`, Vitest project `integration`), in parallel where safe.

## Rules

### Tooling per stack
| Stack | Database/broker | HTTP partner fake | Own API |
| --- | --- | --- | --- |
| Java/Kotlin | Testcontainers + `@ServiceConnection` (Spring Boot 3.1+) or Quarkus Dev Services | WireMock | `MockMvc`/`MockMvcTester`, `WebTestClient`, REST Assured |
| Node/TS | `@testcontainers/postgresql` etc. | MSW (`msw/node`) or nock | Supertest, `fastify.inject`, Nest `Test.createTestingModule` |
| Python | `testcontainers` (`PostgresContainer`) or the Django test DB | `respx` (httpx), `responses` (requests) | FastAPI `TestClient`/`httpx.AsyncClient`, DRF `APIClient` |
| Go | Testcontainers for Go | `httptest.Server` | `httptest.NewRecorder` with the real router |
| .NET | `Testcontainers.PostgreSql`/`MsSql` + Respawn | WireMock.Net or a fake `HttpMessageHandler` | `WebApplicationFactory<Program>` |

### Database tests
1. Apply the real migrations (Flyway, Liquibase, Prisma, Alembic, EF) to the container at startup — this also tests the migrations.
2. Isolation: wrap each test in a transaction rolled back at the end, or truncate touched tables, or give each test its own tenant id. Never depend on test order.
3. Reuse containers across tests (static/singleton containers, Testcontainers reuse locally); one container per engine per run.
4. Test what unit tests cannot: unique constraints (duplicate booking → conflict), foreign keys, `SELECT ... FOR UPDATE`/optimistic locking under two concurrent transactions, pagination stability, tenant isolation (user of tenant A cannot read B).
5. Use realistic but synthetic data (`dados-teste`); never production dumps without anonymisation.

### Partner fakes
6. Stub at the HTTP boundary with recorded or hand-written responses that match the partner's documentation; include the failure modes: timeout, 429 with `Retry-After`, 500, invalid JSON, duplicate webhook.
7. Assert what you sent (method, path, headers like idempotency keys, body) when the request is the behaviour.
8. Keep a small set of opt-in tests against the partner's sandbox (tagged, not in every PR) for drift detection.

### API tests
9. Go through the real routing, validation, serialisation and security filters; assert status, headers (`Location`, cache) and body shape; include unauthorised (401), forbidden (403) and other-tenant (404/403) cases.

### Messages and jobs
10. Run the real broker (Kafka, RabbitMQ, Redis) in a container or the in-memory test binder only when it is the framework's supported way; assert the side effect, not the internal call; test redelivery/idempotency and the dead-letter path.

### Contracts
11. Consumer-driven contracts (Pact) when separate teams/repos own consumer and provider: consumer tests generate the pact, the provider verifies it in CI, `can-i-deploy` gates the release. For a single team with one front and one API, an OpenAPI schema checked in both builds is often enough (`api-design`).

### Speed and CI
12. Integration tests run on every PR; target under ~5 minutes total; split with tags/shards when larger. Cache container images in CI when possible.
13. A flaky integration test is a bug: find the shared state or race; do not add sleeps or blind retries.

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | DB-specific SQL tested on the real engine | test config (H2/SQLite vs container) | high |
| 2 | Migrations applied in tests | harness setup | medium |
| 3 | Tests isolated (rollback/truncate/tenant) | fixtures | high |
| 4 | Tenant isolation proven by a test | search tests for cross-tenant cases | critical (multi-tenant) |
| 5 | Partner failure modes tested | stubs for timeout/4xx/5xx | high |
| 6 | No real partner calls in the default suite | network config, stubs | high |
| 7 | API tests cover 401/403/validation | endpoint tests | medium |
| 8 | Integration tests run in CI | workflow | high |
| 9 | Suite time acceptable (< ~5 min) | CI timings | low |
| 10 | Contracts verified when teams are separate | Pact/OpenAPI checks | medium |

## Plan: what this department delivers
- **Foundation:** harness per stack (containers, migrations, reset), partner fake library, CI job with Docker.
- **MVP:** integration tests for every repository with custom SQL, every endpoint's auth and validation paths, each partner's failure modes.
- **Growth:** contract tests between teams, broker tests, sandbox drift checks, sharding.
- **Decisions for the user:** Testcontainers vs shared test database; Pact vs schema-only contracts.
- **Depends on:** `dados-teste` (factories), `api-design` (schemas), `containers-ambientes` (Docker in CI), `integracoes-webhooks` (partner behaviour).

## Anti-patterns
- H2 in "PostgreSQL mode" proving PostgreSQL queries — it lies about locking, JSON, functions and constraints.
- Mocking the ORM or repository in an "integration" test.
- One giant seeded database shared by all tests.
- Testing a partner only on the happy path.

## Handoffs
- `tdd` — unit loop; `testar-webapp` — journeys; `cobertura-testes` — measuring the gaps.
- `dados-teste` — factories and anonymised data; `migracoes-banco` — migrations under test.
- Stack skills `java-spring`, `node-typescript`, `python-backend`, `go-backend`, `dotnet` — framework specifics.
- Agents `testador` (writes the tests), `analista-testes` (finds gaps), `verificador`.

## Sources
- [Testcontainers](https://testcontainers.com/) and [Testcontainers for Java](https://java.testcontainers.org/) — containers per language, reuse, modules.
- [Spring Boot: Testcontainers support](https://docs.spring.io/spring-boot/reference/testing/testcontainers.html) — `@ServiceConnection`.
- [WireMock documentation](https://wiremock.org/docs/) — stubbing, fault simulation, request verification.
- [Mock Service Worker](https://mswjs.io/docs/) — network-level mocking in Node.
- [Pact documentation](https://docs.pact.io/) — consumer-driven contracts, provider verification, can-i-deploy.
- [ASP.NET Core integration tests](https://learn.microsoft.com/en-us/aspnet/core/test/integration-tests) — `WebApplicationFactory`.
- [Martin Fowler: The Practical Test Pyramid](https://martinfowler.com/articles/practical-test-pyramid.html) — integration and contract layers.
- [ECC: springboot-tdd, python-testing, golang-testing, csharp-testing, contract-first](https://github.com/affaan-m/ECC) (MIT) — per-stack practices; paraphrased.
