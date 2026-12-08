---
name: java-spring
description: "Java/Kotlin backends with Spring Boot or Quarkus: layers, JPA/MyBatis without N+1, Flyway, Problem Details, security per tenant, JUnit 5 + Testcontainers + JaCoCo. Triggers: java, spring, spring boot, quarkus, jpa, hibernate, mybatis, maven, gradle."
license: MIT
metadata:
  department: stacks
  argument-hint: "[review|plan] <what to build, or path to review>"
  forja-version: "0.3.0"
---

# Java and Spring Boot

This department owns how Java (and Kotlin) services are built in forja projects. The outcome it guarantees: a service organised by feature, with thin controllers, transactional services, data access without N+1, consistent errors, security checked per record and tenant, and a fast, trustworthy test suite — on the Java version and framework the project already uses.

## When to use
- Creating or changing a Spring Boot (or Quarkus) service, endpoint, job or integration.
- Reviewing Java/Kotlin backend code or planning a new Java service.
- Working in large legacy Java codebases (public sector, ERP-style), where consistency with existing patterns matters most.

**Not for:** schema and index design (`modelar-banco`) and migration mechanics (`migracoes-banco`); a red build (`corrigir-build`, agent `resolvedor-build`); API contract style (`api-design`); front-ends (`angular`, `react-boas-praticas`).

## Modes
- **build** — implements the feature in the project's style, test-first, and runs `./mvnw verify` / `./gradlew check`
- **review** — audits the Java backend; output follows the Review Report in `../diretor/references/contract.md` (the `revisor-java` agent does the line-level review of a diff)
- **plan** — as head of the Java backend for a new project; output follows the Department Plan in the same contract

## Core principles
1. **Match the codebase first.** Java version, framework, Lombok or not, MapStruct or manual mapping, package layout: follow what is there. Consistency beats the "modern" way in a 500k-line system.
2. **Thin edges, rich services.** Controllers translate HTTP; services hold rules and transactions; repositories only access data.
3. **The database is part of the code.** Queries are designed, measured and migrated like code; ORMs are not allowed to guess.
4. **Fail loudly and specifically.** Domain exceptions with context, one place that maps them to HTTP, nothing swallowed.
5. **Fast feedback.** The smallest test slice that proves the behaviour; Testcontainers instead of H2 for real SQL.

## Workflow (build)
1. **Read the project.** `pom.xml`/`build.gradle*`: Java version, Spring Boot/Quarkus version, starters, Lombok, MapStruct, test libraries, plugins (JaCoCo, Checkstyle, SpotBugs, Spotless). Find one existing feature end to end (controller → service → repository → test) and copy its shape.
2. **Rules.** If `.claude/rules/forja/java/` is missing, suggest `/forja:regras instalar` once.
3. **Design the slice.** Request/response records, the service method signature, the exceptions, the query (and the index it needs), the transaction boundary. Database change → `migracoes-banco` first.
4. **Test first** (`tdd`): service unit test with Mockito for boundaries; `@WebMvcTest` for the controller contract; `@DataJpaTest` + Testcontainers for non-trivial queries.
5. **Implement** following the Rules below; run the narrow tests, then `./mvnw -B verify` (or `./gradlew check`).
6. **Review** with the `revisor-java` agent (and `revisor-banco` for queries/migrations), then `verificar`.

## Rules

### Structure
1. Package by feature: `br.com.<org>.<sistema>.<feature>` with `XController`, `XService`, `XRepository`, `dto/`, `X` entity; shared infrastructure in `config/`, `common/` only for truly shared code.
2. Controllers: `@Valid` on every `@RequestBody`, DTOs as `record`s, call one service method, return `ResponseEntity` with the right status (201 + `Location` on create, 204 on delete, 404 via exception).
3. Services: constructor injection, `@Transactional` on public methods that write, `@Transactional(readOnly = true)` on queries; never call a `@Transactional` method of the same class expecting a new transaction (self-invocation bypasses the proxy).
4. Configuration in `@ConfigurationProperties` records with `@Validated`; secrets only from environment/secret manager; one profile per environment, `prod` with no debug tooling.

### Data access
5. `spring.jpa.open-in-view=false`; collections `LAZY`; fetch what a use case needs with `JOIN FETCH`, `@EntityGraph` or interface/record projections.
6. Every list is paginated (`Pageable`, max page size enforced with `spring.data.web.pageable.max-page-size`).
7. Writes that race (appointments, balances, sequence numbers) use `@Version` or `PESSIMISTIC_WRITE` locks, plus a unique constraint as the last line of defence.
8. Schema only via Flyway/Liquibase; `spring.jpa.hibernate.ddl-auto=validate` (or `none`) outside local dev.
9. MyBatis: `#{}` bindings only; `${}` only for allow-listed identifiers; result maps for joins.
10. Log SQL counts in tests of critical endpoints (Hibernate statistics or a datasource proxy) to catch N+1 regressions.

### Errors and API
11. One `@RestControllerAdvice` returning `ProblemDetail` (RFC 9457): `type`, `title`, `status`, `detail` (safe text), plus `errors[]` for validation; never stack traces or SQL messages.
12. Domain exceptions per case (`ConsultaConflitanteException`) mapped to 409, not-found to 404, validation to 400/422.
13. Idempotency key on externally triggered side effects (payments, webhooks); store the key with the result.

### Security (with `seguranca`, `auth`, `multi-tenant`)
14. Deny by default in `SecurityFilterChain`; method security for roles; every service that loads by id checks ownership by the principal's tenant/entity.
15. Passwords with the delegating encoder (bcrypt/Argon2); JWT resource server validating issuer, audience and expiry; CORS explicit; Actuator restricted.

### Integrations, jobs, observability
16. HTTP clients (`RestClient`/`WebClient`/OpenFeign) with connect/read timeouts and Resilience4j retries only for idempotent calls (backoff + jitter), circuit breaker for unstable partners.
17. `@Scheduled` jobs idempotent and locked for multi-instance (ShedLock); long jobs in a queue (`jobs-filas`).
18. Actuator health with liveness/readiness, Micrometer metrics, structured JSON logs with a correlation id (MDC); no personal data in logs.

### Tests
19. Smallest slice: plain JUnit for rules, `@WebMvcTest` for controllers, `@DataJpaTest` + Testcontainers (`@ServiceConnection`) for queries, few `@SpringBootTest` for critical journeys.
20. Fixed `Clock` bean in tests; AssertJ; Awaitility for async; no `Thread.sleep`.
21. JaCoCo gate on service/domain packages (default 80% lines on changed code); PIT for money and permission rules when the team agrees (`cobertura-testes`).

### Quarkus specifics
22. `@ApplicationScoped` beans, constructor or `@Inject` injection, Panache repository or active record (one style per bounded context), `@Transactional` on mutating calls, `@Blocking` for blocking work on reactive endpoints, Dev Services + `@QuarkusTest` for integration tests.

## Review and plan modes
In **review** or **plan** mode, read `references/revisao-e-plano.md` (checklist with severities and the deliverables per phase). Do not load it for build work.

## Anti-patterns
- Anemic copy-paste layers where every class forwards to the next — keep layers only where they add a rule or a boundary.
- `@Transactional` everywhere "to be safe" (long transactions, locks) — put it on the service method that needs it.
- H2 in tests for PostgreSQL/Oracle-specific SQL — use Testcontainers.
- Catch-log-rethrow at every layer (duplicate logs) — log once at the boundary.
- Returning `null` from services — `Optional` or a specific exception.

## Handoffs
- `modelar-banco`, `migracoes-banco` — schema and migration of each change; agent `revisor-banco`.
- `api-design` — endpoint contract; `auth`, `seguranca`, `multi-tenant` — security model.
- `tdd`, `testes-integracao`, `cobertura-testes` — test strategy; agent `testador`.
- `corrigir-build` / agent `resolvedor-build` — red builds.
- Agent `revisor-java` — diff review; `verificar` — final gate (`node scripts/forja-check.mjs`).
- `angular` — the front-end that usually pairs with these services.

## Sources
Listed in `references/fontes.md` (for maintainers).
