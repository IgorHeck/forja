# TDD per stack

Read when the project is not TypeScript/Vitest (the worked example in SKILL.md) or when you need the exact commands to run one test, watch it fail and run the related suite. Use the runner the project already has; the installed rule sets (`.claude/rules/forja/<set>/testing.md`) hold the details.

| Stack | Run one test (red) | Run the related suite (green) | Fake time | Boundary fakes | Real DB |
| --- | --- | --- | --- | --- | --- |
| Java + JUnit 5 (Maven) | `./mvnw -q test -Dtest=AgendaServiceTest#recusaHorarioOcupado` | `./mvnw -q test -Dtest='Agenda*Test'` | inject `Clock`, `Clock.fixed(...)` | Mockito `@Mock`, WireMock | Testcontainers + `@ServiceConnection` |
| Java (Gradle) | `./gradlew test --tests 'AgendaServiceTest.recusaHorarioOcupado'` | `./gradlew test --tests '*Agenda*'` | same | same | same |
| Kotlin | same as Gradle | same | `Clock` / `TestScope` virtual time | MockK | Testcontainers |
| TypeScript (Vitest) | `npx vitest run src/agenda/agenda.service.test.ts -t "recusa"` | `npx vitest run src/agenda` | `vi.useFakeTimers()` + `vi.setSystemTime()` | MSW, `vi.fn()` at boundaries | `@testcontainers/postgresql` |
| TypeScript (Jest) | `npx jest src/agenda -t "recusa"` | `npx jest src/agenda` | `jest.useFakeTimers()` | MSW, nock | Testcontainers |
| Angular (Karma) | `fdescribe`/`fit` locally, never committed; or `npx ng test --watch=false --include src/app/agenda/**` | `npx ng test --watch=false` | `fakeAsync` + `tick` | `HttpTestingController`, spy objects | — (API side) |
| Python (pytest) | `python -m pytest tests/test_agenda.py::test_recusa_horario_ocupado -x` | `python -m pytest tests/agenda -q` | `freezegun`/`time-machine` | `respx`, `responses`, `pytest-mock` | Testcontainers / Django test DB |
| Go | `go test ./internal/agenda -run 'TestAgendar/ocupado' -v` | `go test -race ./internal/agenda/...` | inject a `func() time.Time` or clock interface | `httptest.Server`, hand-written fakes | Testcontainers for Go |
| .NET (xUnit) | `dotnet test --filter "FullyQualifiedName~AgendaServiceTests.Agendar_HorarioOcupado"` | `dotnet test --filter "FullyQualifiedName~Agenda"` | `FakeTimeProvider` | NSubstitute/Moq, WireMock.Net | Testcontainers + Respawn |
| PHP (PHPUnit) | `vendor/bin/phpunit --filter test_recusa_horario_ocupado` | `vendor/bin/phpunit tests/Agenda` | `Carbon::setTestNow()` | `Http::fake()`, Mockery | `RefreshDatabase` |

## Red for the right reason, per stack
- **Java/Kotlin:** a compile error is not red — create the method with a body that throws `UnsupportedOperationException` (or returns a wrong value) so the test compiles and fails on the assertion.
- **TypeScript:** a type error in the test is not red — declare the function signature first; the assertion must be what fails.
- **Python/Go:** an `ImportError`/undefined symbol is not red — create the stub, run again.
- **Angular/React components:** the failure message should name the missing text/role the user would see.

## Naming in Portuguese projects
- Java: `deveRecusarAgendamento_quandoHorarioOcupado()` or `@DisplayName("recusa agendamento em horário ocupado")`.
- TS/Python/Go/.NET: follow the language's casing with the behaviour in the name; keep one language per test file.
