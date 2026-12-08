---
paths:
  - "**/*.cs"
  - "**/*.csproj"
  - "**/*.sln"
  - "**/appsettings*.json"
---
# C# / .NET coding style

> Extends `../common/coding-style.md`. Skill: `dotnet`. Reviewer agent: `revisor-csharp`.

## Tooling
- Current LTS .NET for new code; `<Nullable>enable</Nullable>`, `<TreatWarningsAsErrors>` on new projects; analyzers and `.editorconfig` as configured; `dotnet format --verify-no-changes` clean.
- Naming: `PascalCase` types, methods, properties and public members; `camelCase` locals and parameters; `_camelCase` private fields; interfaces `I`-prefixed; async methods end in `Async`.

## Language
- `record`/`record struct` for DTOs and value objects; `required` and `init` properties; file-scoped namespaces; primary constructors (C# 12) for DI-only classes when the project uses them.
- Nullable reference types respected: no `!` to silence warnings without a reason.
- Pattern matching and switch expressions for branching on type/state; `sealed` hierarchies for closed results.
- Money with `decimal`; dates with `DateTimeOffset` (moments) and `DateOnly`; inject `TimeProvider` (.NET 8+) for testable time; `TimeZoneInfo.FindSystemTimeZoneById("America/Sao_Paulo")` for display.
- LINQ for clear queries; avoid multiple enumeration of `IEnumerable`; materialize once.

## Async and resources
- `async`/`await` all the way: no `.Result`/`.Wait()`; `CancellationToken` accepted and passed through; `ConfigureAwait(false)` in libraries.
- `using`/`await using` for disposables; `IHttpClientFactory` (typed clients) instead of `new HttpClient()` per call; Polly / `Microsoft.Extensions.Http.Resilience` for timeouts and retries.

## ASP.NET Core
- Thin controllers/minimal-API handlers: validate (data annotations or FluentValidation), call a service, return `TypedResults`/`ActionResult<T>`; `ProblemDetails` for errors (`AddProblemDetails`, exception handler).
- DI lifetimes deliberate: `DbContext` scoped; no scoped service captured by a singleton.
- Options pattern (`IOptions<T>` with `ValidateDataAnnotations().ValidateOnStart()`) for configuration.
- EF Core: `AsNoTracking()` for reads, projections with `Select` to DTOs, `Include` only what the use case needs, pagination, migrations committed and applied by the deploy, raw SQL only via `FromSql` interpolation (parameterised).
- Logging with `ILogger<T>` and message templates (`logger.LogInformation("Consulta {ConsultaId} criada", id)`), source-generated `LoggerMessage` on hot paths; no PII.
