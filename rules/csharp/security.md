---
paths:
  - "**/*.cs"
  - "**/appsettings*.json"
  - "**/Program.cs"
---
# C# / .NET security

> Extends `../common/security.md`. Skill: `seguranca`.

- EF Core/Dapper with parameters only; `FromSqlRaw` never with concatenated input (use `FromSql($"... {id}")`, which parameterises).
- Authorization: `[Authorize]` by default (fallback policy requiring authenticated users), policies for roles and resource-based checks (`IAuthorizationService`) for record/tenant ownership.
- Anti-forgery for cookie auth (Razor/MVC forms, `[ValidateAntiForgeryToken]` or minimal-API antiforgery); CORS with named policies and explicit origins.
- Secrets: User Secrets in dev, environment/Key Vault in prod; `appsettings.json` committed without secrets.
- Passwords via ASP.NET Core Identity's hasher (or Argon2); Data Protection keys persisted and protected in multi-instance deployments.
- No `BinaryFormatter`; `System.Text.Json` without polymorphic type handling of untrusted input.
- `app.UseExceptionHandler` + ProblemDetails in production (no developer exception page); HSTS and HTTPS redirection on.
- `dotnet list package --vulnerable --include-transitive` in CI; Dependabot/Renovate for NuGet.
