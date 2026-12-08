# .NET and ASP.NET Core — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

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
