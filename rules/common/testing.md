# Testing (all languages)

Forja rule, always loaded. Skills: `tdd` (test-first loop), `testes-integracao`, `cobertura-testes`, `testar-webapp` (e2e), `testes-carga`, `dados-teste`.

## What to test
- Every behaviour change ships with a test that fails without it; every bug fix ships with a regression test that reproduced the bug first.
- Test behaviour through public interfaces (service method, HTTP route, rendered component), not private functions or call order of internal collaborators.
- Mock only at system boundaries: network, clock, randomness, third-party services, e-mail/WhatsApp providers. Use real code for your own modules; use a real database in integration tests (Testcontainers or the project's test database), not mocks of the ORM.
- Cover the unhappy paths that matter to the domain: empty, zero, max, duplicates, permission denied, another tenant's data, invalid state transitions, time zone/DST edges.

## Shape of a good test
- Name states the behaviour: `rejects booking that overlaps an existing one`, `deve_retornar_404_quando_paciente_nao_existe`.
- Arrange, act, assert; one behaviour per test; expected values from an independent source (literal or worked example), never recomputed like the code does.
- Deterministic: inject or fake the clock, seed randomness, no sleeps (await the event or poll with timeout), no order dependence, no shared mutable state.
- Test data built by factories/builders with only the fields that matter; never real customer or patient data.

## Pyramid and speed
- Many fast unit tests, fewer integration tests, few e2e tests for critical journeys (login, payment, booking, the flows a customer signs off on).
- The unit suite runs in seconds and before every commit; slow suites stop being run.

## Coverage
- Coverage is a signal, not a goal. Default gate: 80% lines on changed code and on domain/service layers; critical modules (money, auth, health data, tenant isolation) aim higher with branch coverage. Never write assertion-free tests to raise the number.
- Mutation testing (PIT, Stryker, mutmut) is the honest check for critical modules (skill `cobertura-testes`).

## When a test fails
- Fix the code, not the test, unless the test is provably wrong; say which and why.
- A flaky test is a bug: quarantine it with an issue link, never retry-until-green silently.
- Never skip, `@Disabled`, `xit` or `--no-verify` to get green without telling the user.
