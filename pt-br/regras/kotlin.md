> Versão de leitura em português das regras `rules/kotlin/*.md`. As regras instaladas (em inglês) são as que o Claude carrega, só para arquivos `.kt`/`.kts`; este texto nunca é carregado.

# Regras Kotlin

## 1. Estilo (`coding-style.md`) — estende `../common/coding-style.md`; na JVM, `../java/patterns.md` e `../java/security.md` também valem (Spring, JPA, injeção). Skill: `java-spring`. Agente revisor: `revisor-java`.

- Convenções oficiais de código Kotlin; ktlint ou detekt como configurados (não afrouxe a config deles para passar).
- `val` por padrão, `var` só quando reatribuído; coleções somente leitura (`List`, `Map`) nas APIs, mutáveis só localmente.
- Segurança de nulo: tipos anuláveis só onde a ausência tem significado; nada de `!!` (use `?:`, `requireNotNull(x) { "msg" }`, `checkNotNull`); `lateinit` só em campos injetados pelo framework.
- `data class` para DTOs e objetos de valor, `@JvmInline value class` para ids tipados (`ClinicaId`), `sealed interface` + `when` exaustivo para resultados e estados, `enum class` para conjuntos fechados.
- Prefira corpos de expressão e `when` a cadeias de `if`; funções de extensão para helpers em tipos que não são seus, perto de onde são usadas.
- Funções de escopo (`let`, `apply`, `also`, `run`, `with`) só quando deixam o código mais claro; nunca aninhadas.
- Erros: exceções para casos excepcionais, `Result`/tipos selados para falhas esperadas; `runCatching` só quando você trata a falha (ele também captura `CancellationException`).
- Coroutines: concorrência estruturada (nada de `GlobalScope`), funções `suspend` para I/O, `withContext(Dispatchers.IO)` em volta de chamadas bloqueantes, `Flow` para fluxos; propague `CancellationException`.
- Spring + Kotlin: injeção pelo construtor primário, plugins `kotlin-spring` (all-open) e `kotlin-jpa` (no-arg); entidades JPA não são `data class`.
- Testes: JUnit 5 + asserções do Kotest ou AssertJ, MockK para mocks, `runTest` para coroutines, Testcontainers para bancos.

## 2. Testes (`testing.md`) — estende `../common/testing.md` e `../java/testing.md` (mesmas fatias do Spring e mesmo conselho de Testcontainers).

- JUnit 5 (ou specs do Kotest se o projeto usa); nomes com crase que se leem como frases: ``fun `recusa agendamento em horário ocupado`()``.
- MockK (`mockk`, `every`, `coEvery`, `verify`) em vez de Mockito para classes Kotlin (final por padrão); `springmockk` para `@MockkBean` nas fatias do Spring.
- Coroutines com `kotlinx-coroutines-test` (`runTest`, `StandardTestDispatcher`, tempo virtual); Turbine para `Flow`.
- Asserções com matchers do Kotest ou AssertJ; data classes comparadas por valor; `Clock` fixo injetado para o tempo.
- Cobertura com Kover ou JaCoCo; os mesmos limites das regras Java.
