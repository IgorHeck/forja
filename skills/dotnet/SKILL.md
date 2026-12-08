---
name: dotnet
description: "C#/.NET backends with ASP.NET Core and EF Core: nullable, async, DI lifetimes, ProblemDetails, resilience, xUnit + WebApplicationFactory. Triggers: c#, .net, dotnet, asp.net core, ef core, xunit."
license: MIT
metadata:
  department: stacks
  argument-hint: "[review|plan] <what to build, or path to review>"
  forja-version: "0.3.0"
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

## Review and plan modes
In **review** or **plan** mode, read `references/revisao-e-plano.md` (checklist with severities and the deliverables per phase). Do not load it for build work.

## Anti-patterns
- Repository wrappers over `DbContext` that only forward calls — use `DbContext` directly unless a boundary is needed.
- Sync-over-async in libraries; `HttpClient` per request; EF in-memory provider as proof of query behaviour.

## Handoffs
- `api-design`, `auth`, `seguranca`, `multi-tenant`; `jobs-filas` for workers.
- `tdd`, `testes-integracao`, `cobertura-testes`; agent `revisor-csharp`; `corrigir-build`; `verificar`.

## Sources
Listed in `references/fontes.md` (for maintainers).
