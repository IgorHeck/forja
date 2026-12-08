# Testing

> [🇧🇷 Português](testes.md) · 🇺🇸 English · [← README](../README.en.md)

Two parts: **(1)** how forja helps you test *your* system, per layer and per stack; **(2)** how forja *itself* is tested.

## Part 1 — testing your system

### The pyramid and who owns each layer

```mermaid
flowchart TB
    E2E["E2E — critical journeys<br/>testar-webapp skill · executor-e2e agent"]
    INT["Integration and contract — real DB, faked partners, API<br/>testes-integracao skill"]
    UNI["Unit — business rules, test first<br/>tdd skill · testador agent"]
    E2E --> INT --> UNI
    COV["Coverage and mutation<br/>cobertura-testes skill · analista-testes agent"] -.measures.-> UNI & INT
    LOAD["Load<br/>testes-carga skill"] -.complements.-> E2E
    DATA["Test data<br/>dados-teste skill"] -.feeds.-> UNI & INT & E2E
```

| Layer | Question it answers | Skill | Agent |
| --- | --- | --- | --- |
| Unit | is the business rule right? | `tdd` | `testador` |
| Integration | do the query, transaction, migration and API really work? | `testes-integracao` | `testador` |
| Contract | do the front end and the API (or two services) agree? | `testes-integracao` | — |
| E2E | can the user finish the journey? | `testar-webapp` | `executor-e2e` |
| Load | how many users, at what latency? | `testes-carga` | `otimizador-performance` |
| Suite quality | would the tests catch a bug? | `cobertura-testes` | `analista-testes` |
| Customer acceptance | does the customer sign off? | `homologacao` | — |

### Rules for every stack
(from the `common/testing.md` set, installed with `/forja:regras`)

- Every behaviour change ships with a test that fails without it; every fixed bug ships with a regression test.
- Test through public interfaces; fake only boundaries (network, clock, partners); use a real database in integration tests.
- Deterministic: injected clock, no sleeps, no order dependence.
- Coverage is a signal: 80% gate on changed code; mutation on critical modules (money, permissions, tenant, health).
- A flaky test is a bug; never skip a test without saying so.

### Tools per stack

| Stack | Unit | Integration | Partner HTTP | E2E | Coverage | Mutation |
| --- | --- | --- | --- | --- | --- | --- |
| Java/Spring | JUnit 5 + AssertJ + Mockito | `@DataJpaTest`/`@SpringBootTest` + Testcontainers | WireMock | Playwright | JaCoCo | PIT |
| Kotlin | JUnit 5/Kotest + MockK | same as Java | WireMock | Playwright | Kover/JaCoCo | PIT |
| Angular | Karma/Jasmine, Jest or Vitest + TestBed | `HttpTestingController` | — | Playwright/Cypress | Istanbul | Stryker |
| Node/TS | Vitest/Jest | Supertest + Testcontainers | MSW/nock | Playwright | v8/Istanbul | Stryker |
| React | Vitest + Testing Library | MSW | MSW | Playwright | v8 | Stryker |
| Python | pytest | pytest + Testcontainers/Django test DB | respx/responses | Playwright | coverage.py | mutmut |
| Go | `testing` (tables) | Testcontainers for Go | `httptest.Server` | Playwright | `go test -cover` | go-mutesting |
| .NET | xUnit | WebApplicationFactory + Testcontainers | WireMock.Net | Playwright | coverlet | Stryker.NET |

Exact commands to run one test and the related suite per stack: `skills/tdd/references/stacks.md`.

### The verification loop

`/forja:verificar` (or `node scripts/forja-check.mjs`) runs the phases with **your** project's commands, module by module:

```text
build → types → lint → tests [→ coverage] → secrets → debug → diff
```

| Result | Meaning |
| --- | --- |
| PASSOU | the command ran in this session and exited 0 |
| FALHOU | it exited with an error (evidence shows the last lines) |
| NÃO VERIFICADO | no command for the phase, or an earlier phase failed — **never counts as passed** |
| ATENÇÃO | non-blocking findings (debug leftovers) |

Options: `--simular` (plan only), `--fases build,testes`, `--cobertura`, `--continuar` (do not stop at the first red), `--json`.

### Typical flow in a change

1. `tdd` writes each task's red test (`testador` agent).
2. The implementation makes it green; `testes-integracao` covers queries and partners.
3. `revisar` calls `analista-testes` to check the tests prove the change.
4. `verificar` runs everything; `cobertura-testes --cobertura` when the change is critical.
5. Affected journeys run in `executor-e2e` before release.

## Part 2 — testing forja itself

```text
npm run validate   # scripts/ci/validate.mjs
npm test           # node --test tests/*.test.mjs
```

| What | Where | Guarantees |
| --- | --- | --- |
| Validator | `scripts/ci/validate.mjs` | token budgets (descriptions, common rules, skill size), skill/agent/rule front matter against `schemas/`, version equals the plugin's, `pt-br/` twin, existing references, registry ↔ folders, pt/en catalog names everything, docs have an English twin, relative links, wired hooks ↔ metadata, hook syntax |
| Hook tests | `tests/hooks.test.mjs` | each hook answers correctly in each profile (denies secrets, asks before `rm -rf /`, flags debug code, never loops on Stop...) using temporary git repositories |
| Library tests | `tests/lib.test.mjs` | front matter parser, schema validator, secret/debug patterns, stack detection (Java + Angular monorepo), change reading |
| Spending level and savings | `tests/nivel.test.mjs` | level precedence (task > session > personal > project > user), `forja-nivel`, announcements by `session-start` and the router, `output-trim` by level keeping the exit code, fixed cost under budget |
| Script tests | `tests/scripts.test.mjs` | rules installer (installs, preserves edits, removes), `forja-check` (per-module plan, honest NÃO VERIFICADO), status and doctor |
| CI | `.github/workflows/ci.yml` | validate + test on Ubuntu and Windows, Node 18/20/22 |

No dependencies: everything uses `node:test`, `node:assert` and Node itself. To test a new hook, use `runHook()` from `tests/helpers.mjs`.
