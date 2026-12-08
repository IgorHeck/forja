---
paths:
  - "**/*.kt"
  - "**/*.kts"
---
# Kotlin coding style

> Extends `../common/coding-style.md`; on the JVM, `../java/patterns.md` and `../java/security.md` also apply (Spring, JPA, injection). Skill: `java-spring`. Reviewer agent: `revisor-java`.

- Official Kotlin coding conventions; ktlint or detekt as configured (do not loosen their config to pass).
- `val` by default, `var` only when reassigned; read-only collections (`List`, `Map`) in APIs, mutable ones local.
- Null safety: nullable types only where absence is meaningful; no `!!` (use `?:`, `requireNotNull(x) { "msg" }`, `checkNotNull`); `lateinit` only for framework-injected fields.
- `data class` for DTOs and value objects, `@JvmInline value class` for typed ids (`ClinicaId`), `sealed interface` + exhaustive `when` for results and states, `enum class` for closed sets.
- Prefer expression bodies and `when` over `if` chains; extension functions for helpers on types you do not own, kept close to their use.
- Scope functions (`let`, `apply`, `also`, `run`, `with`) only when they make the code clearer; never nest them.
- Errors: exceptions for exceptional cases, `Result`/sealed types for expected failures; `runCatching` only when you handle the failure (it also catches `CancellationException`).
- Coroutines: structured concurrency (no `GlobalScope`), `suspend` functions for I/O, `withContext(Dispatchers.IO)` around blocking calls, `Flow` for streams; propagate `CancellationException`.
- Spring + Kotlin: constructor injection via primary constructor, `kotlin-spring` (all-open) and `kotlin-jpa` (no-arg) plugins; JPA entities are not `data class`.
- Tests: JUnit 5 + Kotest assertions or AssertJ, MockK for mocks, `runTest` for coroutines, Testcontainers for databases.
