> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/dotnet/SKILL.md`; este texto nunca é carregado pelo Claude.

# .NET e ASP.NET Core

Este departamento é dono dos serviços C#/.NET. O resultado garantido: código seguro quanto a nulos e correto no assíncrono, com tempos de vida de DI explícitos, options validadas, erros ProblemDetails consistentes, consultas EF Core que carregam o que precisam, autorização por recurso e testes de integração via `WebApplicationFactory`.

## Quando usar
- Construir ou alterar uma API ASP.NET Core, um worker (`BackgroundService`) ou uma biblioteca; revisar ou planejar um serviço .NET.

**Não serve para:** desenho de schema (`modelar-banco`); estilo de contrato HTTP (`api-design`); frameworks de interface desktop/mobile.

## Modos
- **build** — implementa no estilo do projeto, teste primeiro, com `dotnet build` (avisos como erros) e `dotnet test` verdes
- **review** — audita o backend .NET; a saída segue o Relatório de Revisão em `../diretor/references/contract.md` (revisão de diff: agente `revisor-csharp`)
- **plan** — como chefe do desenvolvimento .NET de um projeto novo; a saída segue o Plano do Departamento no mesmo contrato

## Princípios centrais
1. **O compilador é o primeiro revisor.** Nullable ligado, analisadores ligados, avisos tratados como erros em projetos novos.
2. **Assíncrono até o fim.** Nada de síncrono-sobre-assíncrono; tokens de cancelamento vêm da requisição.
3. **Tempo de vida é desenho.** Singleton, scoped e transient são escolhidos, não deixados no padrão.
4. **EF Core é explícito.** Projeções e includes são decididos por caso de uso.
5. **Teste a aplicação como ela roda.** `WebApplicationFactory` + banco real para endpoints.

## Fluxo (build)
1. Leia os `.csproj` (TFM, nullable, analisadores, pacotes) e um caminho existente endpoint → service → dados; sugira `/forja:regras instalar` se `.claude/rules/forja/csharp/` não existir.
2. Teste primeiro (`tdd`): testes unitários de service com NSubstitute/Moq nas fronteiras; testes de endpoint com `WebApplicationFactory<Program>` e Testcontainers.
3. Implemente; `dotnet build`, `dotnet test`, `dotnet format --verify-no-changes`.
4. Revise com `revisor-csharp`; `verificar`.

## Regras
1. .NET LTS atual em projetos novos; `Nullable` ligado; `TreatWarningsAsErrors` em projetos novos; namespaces por arquivo; DTOs como `record`.
2. Endpoints finos: validar (DataAnnotations ou FluentValidation), chamar um service, devolver `TypedResults`/`ActionResult<T>`; `AddProblemDetails()` + `UseExceptionHandler` mapeando exceções de domínio para status.
3. Padrão options: `services.AddOptions<T>().Bind(...).ValidateDataAnnotations().ValidateOnStart()`.
4. DI: `DbContext` scoped; nunca injete services scoped em singletons (use `IServiceScopeFactory` no `BackgroundService`).
5. Assíncrono: nada de `.Result`/`.Wait()`; parâmetros `CancellationToken` repassados ao EF e ao HTTP; `async void` só em handlers de evento.
6. Clientes HTTP via `IHttpClientFactory` com clientes tipados + `AddStandardResilienceHandler()` (timeouts, retries para chamadas idempotentes, circuit breaker).
7. EF Core: `AsNoTracking()` nas leituras, projeções `Select` para DTOs, `Include` só do necessário, `AsSplitQuery()` para várias coleções, paginação, tokens de concorrência em linhas disputadas, migrações versionadas e aplicadas pelo pipeline (bundles ou scripts), SQL cru só com interpolação via `FromSql`.
8. Autorização: política de fallback exigindo usuário autenticado; políticas para papéis; checagens por recurso com `IAuthorizationService` para tenant/posse.
9. Tempo via `TimeProvider`; dinheiro em `decimal`; `DateTimeOffset` para instantes.
10. Logs com templates e geradores `LoggerMessage` nos caminhos quentes; health checks (`AddHealthChecks`) para liveness/readiness; OpenTelemetry quando o projeto usar.
11. Testes: xUnit, `WebApplicationFactory` com `ConfigureTestServices`, Testcontainers para SQL Server/PostgreSQL, Respawn para limpar, `FakeTimeProvider`; cobertura com coverlet; Stryker.NET para código crítico.

## Checklist de revisão
| # | Checagem | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Nenhum `FromSqlRaw` com concatenação | grep | crítica |
| 2 | Política de fallback + checagens por recurso | `Program.cs`, services | crítica |
| 3 | Nenhum segredo em `appsettings*.json` | ler | crítica |
| 4 | Nenhum `.Result`/`.Wait()`/`async void` | grep | alta |
| 5 | Services scoped não capturados por singletons | registros de DI | alta |
| 6 | `IHttpClientFactory` + resiliência | registros dos clientes | alta |
| 7 | Leituras `AsNoTracking` + projeções; paginação | consultas | alta |
| 8 | ProblemDetails + tratador de exceções em produção | `Program.cs` | média |
| 9 | Options validadas na inicialização | registros | média |
| 10 | Testes de integração com `WebApplicationFactory` | projetos de teste | média |
| 11 | `dotnet list package --vulnerable` no CI | CI | média |

## Plano: o que este departamento entrega
- **Fundação:** TFM, layout da solução (Api, Application/Domain se precisar, Infrastructure, Tests), autenticação, ProblemDetails, EF Core + migrações, projetos de teste com Testcontainers, CI, Dockerfile.
- **MVP:** primeiros endpoints com testes; background services para trabalho lento. **Crescimento:** cache (HybridCache/Redis), OpenTelemetry, profiling de performance.
- **Decisões para o usuário:** controllers ou minimal APIs, EF Core ou Dapper para leituras pesadas, profundidade de camadas (evitar cerimônia em apps pequenos).
- **Depende de:** `api-design`, `modelar-banco`, `auth`, `observabilidade`.

## Antipadrões
- Repositories que só repassam chamadas para o `DbContext` — use o `DbContext` direto, a menos que precise de uma fronteira.
- Síncrono-sobre-assíncrono em bibliotecas; `HttpClient` por requisição; provider em memória do EF como prova do comportamento de consultas.

## Passagens
- `api-design`, `auth`, `seguranca`, `multi-tenant`; `jobs-filas` para workers.
- `tdd`, `testes-integracao`, `cobertura-testes`; agente `revisor-csharp`; `corrigir-build`; `verificar`.

## Fontes
- [Documentação do ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/) — minimal APIs, ProblemDetails, validação de options, políticas de autorização, health checks.
- [Documentação do EF Core](https://learn.microsoft.com/en-us/ef/core/) — tracking e no-tracking, split queries, tokens de concorrência, migrações, SQL cru.
- [Testes de integração no ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/test/integration-tests) — `WebApplicationFactory`.
- [Apps HTTP resilientes](https://learn.microsoft.com/en-us/dotnet/core/resilience/http-resilience) — standard resilience handler.
- [TimeProvider](https://learn.microsoft.com/en-us/dotnet/standard/datetime/timeprovider-overview) — tempo testável.
- [ECC: dotnet-patterns, csharp-testing, rules/csharp](https://github.com/affaan-m/ECC) (MIT) — checklists; parafraseado.
