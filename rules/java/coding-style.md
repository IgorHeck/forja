---
paths:
  - "**/*.java"
  - "**/pom.xml"
  - "**/build.gradle"
  - "**/build.gradle.kts"
---
# Java coding style

> Extends `../common/coding-style.md`. Skill: `java-spring`. Reviewer agent: `revisor-java`.

## Version and tooling
- Check the Java version first (`<java.version>`/`maven.compiler.release` in `pom.xml`, `toolchain` in Gradle) and only use features it supports. Default for new code: Java 21 LTS.
- Use the wrapper (`./mvnw`, `./gradlew`), never a global Maven/Gradle with another version.
- Formatting is the project's (Spotless with google-java-format or palantir, Checkstyle, or the IDE profile in the repo). Do not reformat files you did not change.
- Static analysis when configured: Checkstyle, PMD, SpotBugs, Error Prone. Fix the code; never add suppressions without a reason comment.

## Language features
- `record` for DTOs, value objects and query projections; `final` fields by default; no setters on domain objects unless the framework demands it.
- `sealed` interfaces + pattern matching `switch` for closed hierarchies (results, events, statuses) — the compiler checks exhaustiveness.
- `var` only when the type is obvious from the right-hand side.
- Text blocks for SQL/JSON in code; switch expressions with `->`.
- Return defensive copies or unmodifiable views from public APIs (`List.copyOf`).
- Money is `BigDecimal` (compare with `compareTo`, scale and `RoundingMode` explicit) or integer cents — never `double`/`float`.
- Dates: `java.time` only (`Instant` for moments, `LocalDate` for calendar dates, `ZonedDateTime` with `ZoneId.of("America/Sao_Paulo")` for display). Never `java.util.Date`/`Calendar` in new code. Inject a `Clock` for testability.

## Null and Optional
- `Optional<T>` as the return type of finders that may find nothing; never as a field, parameter or collection element.
- Never call `Optional.get()`; use `orElseThrow(() -> new XNotFoundException(id))`, `map`, `orElse`.
- Validate required arguments early (`Objects.requireNonNull` or Bean Validation at the boundary).

## Exceptions
- Domain errors are unchecked, specific and carry context: `new PacienteNaoEncontradoException(id)`.
- No `catch (Exception e)` except at the top-level handler; never an empty `catch`; never `e.printStackTrace()` — log with SLF4J and keep the cause (`throw new X("...", e)`).
- Use try-with-resources for anything `AutoCloseable`.

## Naming and structure
- `PascalCase` types, `camelCase` members, `UPPER_SNAKE_CASE` constants, lowercase packages by feature (`br.com.empresa.agenda.consulta`), not by layer only.
- One public top-level type per file; member order: constants, fields, constructors, public, then private methods.
- Streams for clear transformations (≤ 4 operations, no side effects); a loop is better than a clever stream.
- Logging: SLF4J with placeholders (`log.info("consulta {} criada", id)`), never string concatenation; no PII or tokens in logs.
