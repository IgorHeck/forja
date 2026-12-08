---
paths:
  - "**/*.java"
---
# Java patterns (Spring Boot, Quarkus, JPA)

> Extends `../common/coding-style.md` and `../common/performance.md`. Skill: `java-spring` (architecture, recipes). Database reviews: agent `revisor-banco`.

## Layers
- Controller/resource: HTTP only — validate (`@Valid` on `@RequestBody`), call one service method, map to a response DTO. No business rules, no repository calls.
- Service: business rules and transactions. `@Transactional` lives here (`readOnly = true` on queries), not on controllers or repositories.
- Repository: data access only. Prefer derived queries or JPQL with named parameters; native SQL only with bind parameters.
- Never return JPA entities from controllers: map to `record` DTOs (constructor or a static `from`), or use MapStruct when the project already does.

## Dependency injection
- Constructor injection only (final fields; Lombok `@RequiredArgsConstructor` if the project uses Lombok). No field `@Autowired`/`@Inject`.
- Configuration through `@ConfigurationProperties` records validated with `@Validated`, not `@Value` sprinkled through the code.
- Singletons (`@Service`, `@ApplicationScoped`) hold no mutable request state.

## JPA / Hibernate
- Collections `LAZY` by default; load what a use case needs with `JOIN FETCH`, `@EntityGraph` or a DTO projection. Watch for N+1 in loops and in `toString`/JSON serialization of entities.
- Enable `spring.jpa.open-in-view=false`; load data inside the service transaction.
- Paginate every list (`Pageable` → `Page`/`Slice`); never `findAll()` on a table that grows.
- `@Modifying` + `@Transactional` on update/delete queries; bulk updates bypass the persistence context — clear it or reload.
- Entity equality: by id only when the id is assigned, or by a natural business key; never default Lombok `@Data` on entities.
- Optimistic locking with `@Version` on records edited concurrently (appointments, balances).
- Schema changes only through migrations (Flyway `V<n>__desc.sql` or Liquibase), never `ddl-auto=update` outside local dev.

## MyBatis (common in public-sector codebases)
- Use `#{param}` (bound), never `${param}` with user input; `${}` only for allow-listed identifiers such as sort columns.
- Keep mappers thin; result maps for joins; paginate with `LIMIT/OFFSET` or keyset.

## HTTP API
- Errors: one `@RestControllerAdvice` (Quarkus: `ExceptionMapper`) mapping exceptions to RFC 9457 Problem Details (`ProblemDetail` in Spring 6+); 404 for missing, 409 for conflicts, 422/400 for validation, 201 + `Location` on create.
- Outbound HTTP with timeouts (`RestClient`/`WebClient` with connect and read timeouts), retries only for idempotent calls (Resilience4j or MicroProfile Fault Tolerance) with backoff + jitter.
- Idempotency key for payment and other side-effecting POSTs received from outside.

## Concurrency and async
- `@Async`/`CompletableFuture` with a bounded executor you define; virtual threads (Java 21, `spring.threads.virtual.enabled=true`) for blocking I/O-heavy workloads after a load test.
- `@Scheduled` jobs must be idempotent and safe to run on more than one instance (ShedLock or a database lock).
- Quarkus reactive: never block on the event loop; use `@Blocking` or worker pools.

## Domain modelling
- Sealed result types instead of `null` or boolean flags for outcomes (`AgendamentoResultado.Confirmado | Conflito`).
- State machines guard transitions explicitly (`CANCELADA → CONFIRMADA` is illegal and tested).
