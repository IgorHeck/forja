---
paths:
  - "**/src/test/**/*.kt"
  - "**/*Test.kt"
---
# Kotlin testing

> Extends `../common/testing.md` and `../java/testing.md` (same Spring slices and Testcontainers advice).

- JUnit 5 (or Kotest specs if the project uses them); backtick names read as sentences: ``fun `recusa agendamento em horário ocupado`()``.
- MockK (`mockk`, `every`, `coEvery`, `verify`) instead of Mockito for Kotlin classes (final by default); `springmockk` for `@MockkBean` in Spring slices.
- Coroutines with `kotlinx-coroutines-test` (`runTest`, `StandardTestDispatcher`, virtual time); Turbine for `Flow`.
- Assertions with Kotest matchers or AssertJ; data classes compared by value; fixed `Clock` injected for time.
- Coverage with Kover or JaCoCo; same thresholds as the Java rules.
