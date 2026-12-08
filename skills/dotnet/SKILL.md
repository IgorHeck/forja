---
name: dotnet
description: "C# and .NET backends with ASP.NET Core (controllers or minimal APIs), EF Core, background services and workers: nullable reference types, records, options pattern with validation, DI lifetimes, ProblemDetails errors, authorization policies per resource and tenant, IHttpClientFactory with resilience, EF Core without N+1 and with migrations, TimeProvider, logging templates, health checks, and tests with xUnit, WebApplicationFactory, Testcontainers, FakeTimeProvider and coverlet. Builds, reviews and plans .NET services. Triggers: c#, csharp, .net, dotnet, asp.net core, minimal api, entity framework, ef core, xunit, nunit, blazor backend, nuget, dotnet test. Not for: schema design (modelar-banco), API contract style (api-design), desktop/WPF apps."
license: MIT
metadata:
  department: stacks
  argument-hint: "[review|plan] <what to build, or path to review>"
  forja-version: "0.2.0"
---

# .NET and ASP.NET Core

This department owns C#/.NET services. The outcome it guarantees: nullable-safe, async-correct code with explicit DI lifetimes, validated options, consistent ProblemDetails errors, EF Core queries that load what they need, resource-based authorization, and integration tests through `WebApplicationFactory`.

## When to use
- Building or changing an ASP.NET Core API, worker (`BackgroundService`) or class library; reviewing or planning a .NET service.

**Not for:** schema design (`modelar-banco`); HTTP contract style (`api-design`); desktop/mobile UI frameworks.

## Modes
- **build** — implements in the project's style, test-first, with `dotnet build` (warnings as errors) and `dotnet test` green
- **review** — audits the .NET backend; output follows the Review Report in `../diretor/references/contract.md` (diff review: agent `revisor-csharp`)
- **plan** — as head of .NET development for a new project; output follows the Department Plan in the same contract

## Core principles
1. **The compiler is the first reviewer.** Nullable on, analyzers on, warnings treated as errors in new projects.
2. **Async all the way.** No sync-over-async; cancellation tokens flow from the request.
3. **Lifetimes are design.** Singleton, scoped and transient are chosen, not defaulted.
4. **EF Core is explicit.** Projections and includes are decided per use case.
5. **Test the app as it runs.** `WebApplicationFactory` + a real database for endpoints.

## Workflow (build)
1. Read the `.csproj` files (TFM, nullable, analyzers, packages) and one existing endpoint → service → data path; suggest `/forja:regras instalar` if `.claude/rules/forja/csharp/` is missing.
2. Test first (`tdd`): service unit tests with NSubstitute/Moq at boundaries; endpoint tests with `WebApplicationFactory<Program>` and Testcontainers.
3. Implement; `dotnet build`, `dotnet test`, `dotnet format --verify-no-changes`.
4. Review with `revisor-csharp`; `verificar`.

## Rules
1. Current LTS .NET for new projects; `Nullable` enable; `TreatWarningsAsErrors` for new projects; file-scoped namespaces; `record` DTOs.
2. Endpoints thin: validate (DataAnnotations or FluentValidation), call a service, return `TypedResults`/`ActionResult<T>`; `AddProblemDetails()` + `UseExceptionHandler` mapping domain exceptions to status codes.
3. Options pattern: `services.AddOptions<T>().Bind(...).ValidateDataAnnotations().ValidateOnStart()`.
4. DI: `DbContext` scoped; never inject scoped services into singletons (use `IServiceScopeFactory` in `BackgroundService`).
5. Async: no `.Result`/`.Wait()`; `CancellationToken` parameters passed to EF and HTTP calls; `async void` only for event handlers.
6. HTTP clients via `IHttpClientFactory` typed clients + `AddStandardResilienceHandler()` (timeouts, retries for idempotent calls, circuit breaker).
7. EF Core: `AsNoTracking()` on reads, `Select` projections to DTOs, `Include` only what is needed, `AsSplitQuery()` for multiple collections, pagination, concurrency tokens for contested rows, migrations committed and applied by the pipeline (bundles or scripts), raw SQL with `FromSql` interpolation only.
8. Authorization: fallback policy requiring authenticated users; policies for roles; `IAuthorizationService` resource-based checks for tenant/ownership.
9. Time via `TimeProvider`; money `decimal`; `DateTimeOffset` for moments.
10. Logging with templates and `LoggerMessage` source generators for hot paths; health checks (`AddHealthChecks`) for liveness/readiness; OpenTelemetry when the project uses it.
11. Tests: xUnit, `WebApplicationFactory` with `ConfigureTestServices`, Testcontainers for SQL Server/PostgreSQL, Respawn to reset, `FakeTimeProvider`; coverage with coverlet; Stryker.NET for critical code.

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | No `FromSqlRaw` with concatenation | grep | critical |
| 2 | Fallback auth policy + resource checks | `Program.cs`, services | critical |
| 3 | No secrets in `appsettings*.json` | read | critical |
| 4 | No `.Result`/`.Wait()`/`async void` | grep | high |
| 5 | Scoped services not captured by singletons | DI registrations | high |
| 6 | `IHttpClientFactory` + resilience | client registrations | high |
| 7 | Reads `AsNoTracking` + projections; pagination | queries | high |
| 8 | ProblemDetails + exception handler in prod | `Program.cs` | medium |
| 9 | Options validated on start | registrations | medium |
| 10 | Integration tests with `WebApplicationFactory` | test projects | medium |
| 11 | `dotnet list package --vulnerable` in CI | CI | medium |

## Plan: what this department delivers
- **Foundation:** TFM, solution layout (Api, Application/Domain if needed, Infrastructure, Tests), auth, ProblemDetails, EF Core + migrations, test projects with Testcontainers, CI, Dockerfile.
- **MVP:** first endpoints with tests; background services for slow work. **Growth:** caching (HybridCache/Redis), OpenTelemetry, performance profiling.
- **Decisions for the user:** controllers vs minimal APIs, EF Core vs Dapper for heavy reads, layering depth (avoid ceremony for small apps).
- **Depends on:** `api-design`, `modelar-banco`, `auth`, `observabilidade`.

## Anti-patterns
- Repository wrappers over `DbContext` that only forward calls — use `DbContext` directly unless a boundary is needed.
- Sync-over-async in libraries; `HttpClient` per request; EF in-memory provider as proof of query behaviour.

## Handoffs
- `api-design`, `auth`, `seguranca`, `multi-tenant`; `jobs-filas` for workers.
- `tdd`, `testes-integracao`, `cobertura-testes`; agent `revisor-csharp`; `corrigir-build`; `verificar`.

## Sources
- [ASP.NET Core documentation](https://learn.microsoft.com/en-us/aspnet/core/) — minimal APIs, ProblemDetails, options validation, authorization policies, health checks.
- [EF Core documentation](https://learn.microsoft.com/en-us/ef/core/) — tracking vs no-tracking, split queries, concurrency tokens, migrations, raw SQL.
- [Integration tests in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/test/integration-tests) — `WebApplicationFactory`.
- [Build resilient HTTP apps](https://learn.microsoft.com/en-us/dotnet/core/resilience/http-resilience) — standard resilience handler.
- [TimeProvider](https://learn.microsoft.com/en-us/dotnet/standard/datetime/timeprovider-overview) — testable time.
- [ECC: dotnet-patterns, csharp-testing, rules/csharp](https://github.com/affaan-m/ECC) (MIT) — checklists; paraphrased.
