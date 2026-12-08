> Versão de leitura em português das regras `rules/csharp/*.md`. As regras instaladas (em inglês) são as que o Claude carrega, só para arquivos `.cs` e de projeto .NET; este texto nunca é carregado.

# Regras C# / .NET

## 1. Estilo (`coding-style.md`) — estende `../common/coding-style.md`. Skill: `dotnet`. Agente revisor: `revisor-csharp`.

### Ferramentas
- .NET LTS atual em código novo; `<Nullable>enable</Nullable>`, `<TreatWarningsAsErrors>` em projetos novos; analisadores e `.editorconfig` como configurados; `dotnet format --verify-no-changes` limpo.
- Nomes: tipos, métodos, propriedades e membros públicos em `PascalCase`; variáveis locais e parâmetros em `camelCase`; campos privados `_camelCase`; interfaces com prefixo `I`; métodos assíncronos terminam em `Async`.

### Linguagem
- `record`/`record struct` para DTOs e objetos de valor; propriedades `required` e `init`; namespaces por arquivo; construtores primários (C# 12) em classes só de DI quando o projeto usa.
- Tipos de referência anuláveis respeitados: nada de `!` para calar avisos sem motivo.
- Pattern matching e switch expressions para decidir por tipo/estado; hierarquias `sealed` para resultados fechados.
- Dinheiro com `decimal`; datas com `DateTimeOffset` (instantes) e `DateOnly`; injete `TimeProvider` (.NET 8+) para tempo testável; `TimeZoneInfo.FindSystemTimeZoneById("America/Sao_Paulo")` para exibir.
- LINQ para consultas claras; evite enumerar `IEnumerable` várias vezes; materialize uma vez.

### Assíncrono e recursos
- `async`/`await` até o fim: nada de `.Result`/`.Wait()`; `CancellationToken` aceito e repassado; `ConfigureAwait(false)` em bibliotecas.
- `using`/`await using` para descartáveis; `IHttpClientFactory` (clientes tipados) em vez de `new HttpClient()` por chamada; Polly / `Microsoft.Extensions.Http.Resilience` para timeouts e retries.

### ASP.NET Core
- Controllers/handlers de minimal API finos: validam (data annotations ou FluentValidation), chamam um service, devolvem `TypedResults`/`ActionResult<T>`; `ProblemDetails` para erros (`AddProblemDetails`, tratador de exceções).
- Tempos de vida de DI deliberados: `DbContext` scoped; nenhum service scoped capturado por um singleton.
- Padrão options (`IOptions<T>` com `ValidateDataAnnotations().ValidateOnStart()`) para configuração.
- EF Core: `AsNoTracking()` em leituras, projeções com `Select` para DTOs, `Include` só do que o caso de uso precisa, paginação, migrações versionadas e aplicadas pelo deploy, SQL cru só via interpolação no `FromSql` (parametrizada).
- Logs com `ILogger<T>` e templates de mensagem (`logger.LogInformation("Consulta {ConsultaId} criada", id)`), `LoggerMessage` gerado na compilação nos caminhos quentes; nada de dados pessoais.

## 2. Testes (`testing.md`) — estende `../common/testing.md`. Skills: `tdd`, `testes-integracao`, `cobertura-testes`, `dotnet`.

- xUnit (ou NUnit/MSTest do projeto); `[Fact]` e `[Theory]` + `[InlineData]`/`[MemberData]`; um projeto de teste por projeto de produção (`Clinica.Agenda.Tests`).
- Asserções com a biblioteca do projeto (FluentAssertions/Shouldly) ou `Assert` do xUnit; mocks com NSubstitute ou Moq só nas fronteiras.
- Nomes: `Agendar_HorarioOcupado_RetornaConflito`.
- Web: `WebApplicationFactory<Program>` para testes de API em memória, trocando services com `ConfigureTestServices`; banco real via Testcontainers (`Testcontainers.PostgreSql`/`MsSql`), não o provider em memória do EF para comportamento de consultas; Respawn para limpar os dados.
- Tempo com `FakeTimeProvider`; fronteiras de `HttpClient` com um `HttpMessageHandler` falso ou WireMock.Net.
- Cobertura com coverlet (`dotnet test --collect:"XPlat Code Coverage"`) + ReportGenerator; Stryker.NET para teste de mutação em código crítico.

## 3. Segurança (`security.md`) — estende `../common/security.md`. Skill: `seguranca`.

- EF Core/Dapper só com parâmetros; `FromSqlRaw` nunca com entrada concatenada (use `FromSql($"... {id}")`, que parametriza).
- Autorização: `[Authorize]` por padrão (política de fallback exigindo usuário autenticado), políticas para papéis e checagens por recurso (`IAuthorizationService`) para posse de registro/tenant.
- Anti-forgery para autenticação por cookie (formulários Razor/MVC, `[ValidateAntiForgeryToken]` ou antiforgery da minimal API); CORS com políticas nomeadas e origens explícitas.
- Segredos: User Secrets em desenvolvimento, ambiente/Key Vault em produção; `appsettings.json` versionado sem segredos.
- Senhas pelo hasher do ASP.NET Core Identity (ou Argon2); chaves do Data Protection persistidas e protegidas em ambientes com várias instâncias.
- Nada de `BinaryFormatter`; `System.Text.Json` sem tratamento polimórfico de tipos em entrada não confiável.
- `app.UseExceptionHandler` + ProblemDetails em produção (sem a página de exceção de desenvolvedor); HSTS e redirecionamento para HTTPS ligados.
- `dotnet list package --vulnerable --include-transitive` no CI; Dependabot/Renovate para NuGet.
