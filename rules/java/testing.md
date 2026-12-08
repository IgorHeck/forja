---
paths:
  - "**/src/test/**/*.java"
  - "**/*Test.java"
  - "**/*Tests.java"
  - "**/*IT.java"
  - "**/pom.xml"
  - "**/build.gradle*"
---
# Java testing

> Extends `../common/testing.md`. Skills: `tdd`, `testes-integracao`, `cobertura-testes`, `java-spring`.

## Stack
- JUnit 5 (`@Test`, `@ParameterizedTest`, `@Nested`, `@DisplayName`), AssertJ for assertions, Mockito (`@ExtendWith(MockitoExtension.class)`) for boundaries, Awaitility for async, Testcontainers for real databases and brokers, WireMock (or MockWebServer) for external HTTP.
- Do not add a second assertion or mocking library to a project that already has one.

## Where tests go
- Mirror `src/main/java` packages in `src/test/java`. Unit tests `*Test.java` (Surefire), integration tests `*IT.java` (Failsafe, `mvn verify`) or a separate Gradle source set.

## Choose the smallest slice
| What | Annotation | Notes |
| --- | --- | --- |
| Domain / service logic | none (plain JUnit + Mockito) | milliseconds; mock repositories and gateways only |
| Controller | `@WebMvcTest(XController.class)` + `MockMvc`/`MockMvcTester` | validation, status codes, JSON, security filters |
| Repository / queries | `@DataJpaTest` + Testcontainers (`@ServiceConnection`) | real PostgreSQL/Oracle image, not H2, for non-trivial SQL |
| Full flow | `@SpringBootTest(webEnvironment = RANDOM_PORT)` | few, for critical journeys |
| Quarkus | plain JUnit for units; `@QuarkusTest` + Dev Services/`@QuarkusTestResource` for integration; REST Assured for HTTP |

- `@SpringBootTest` for a unit test is a smell (slow, hides dependencies). Reuse contexts: avoid `@DirtiesContext` and per-test `@MockBean`/`@MockitoBean` variations.

## Style
- Names: `deveRecusarAgendamento_quandoHorarioOcupado()` or `@DisplayName("recusa agendamento em horário ocupado")`.
- Given/when/then blocks; builders or Object Mothers for entities; `assertThat(result).extracting(...)` over many getters.
- Money with `isEqualByComparingTo`; time with an injected fixed `Clock`.
- `assertThatThrownBy(...).isInstanceOf(X.class).hasMessageContaining(id)` for errors.
- No `Thread.sleep`; Awaitility `await().atMost(5, SECONDS).untilAsserted(...)`.
- Verify interactions (`verify(...)`) only for boundary side effects (e-mail sent, event published), not for internal calls.

## Coverage and quality gates
- JaCoCo report (`mvn verify` → `target/site/jacoco/index.html`); fail the build below the agreed threshold on the service/domain packages (`jacoco:check`). Exclude generated code, DTO records and configuration.
- PIT (`pitest-maven`) for money, rules and permission code when the team wants a stronger signal.
- Commands: `./mvnw test` (unit), `./mvnw verify` (unit + IT + coverage + static analysis), `./gradlew test`/`check`.
