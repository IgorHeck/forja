---
paths:
  - "**/*Tests.cs"
  - "**/*Test.cs"
  - "**/*.Tests/**/*.cs"
  - "**/*.Tests.csproj"
---
# C# / .NET testing

> Extends `../common/testing.md`. Skills: `tdd`, `testes-integracao`, `cobertura-testes`, `dotnet`.

- xUnit (or the project's NUnit/MSTest); `[Fact]` and `[Theory]` + `[InlineData]`/`[MemberData]`; one test project per production project (`Clinica.Agenda.Tests`).
- Assertions with the project's library (FluentAssertions/Shouldly) or xUnit `Assert`; mocks with NSubstitute or Moq at boundaries only.
- Names: `Agendar_HorarioOcupado_RetornaConflito`.
- Web: `WebApplicationFactory<Program>` for in-memory API tests, overriding services with `ConfigureTestServices`; real database through Testcontainers (`Testcontainers.PostgreSql`/`MsSql`), not the EF in-memory provider for query behaviour; Respawn to reset data.
- Time with `FakeTimeProvider`; `HttpClient` boundaries with a fake `HttpMessageHandler` or WireMock.Net.
- Coverage with coverlet (`dotnet test --collect:"XPlat Code Coverage"`) + ReportGenerator; Stryker.NET for mutation testing on critical code.
