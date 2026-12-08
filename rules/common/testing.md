# Testing (all languages)

Always loaded. Skills: `tdd`, `testes-integracao`, `cobertura-testes`, `testar-webapp`, `dados-teste`.

- Every behaviour change ships with a test that fails without it; every bug fix with a regression test that reproduced it first.
- Test through public interfaces; mock only boundaries (network, clock, randomness, third parties); real database in integration tests (Testcontainers), not ORM mocks.
- Cover the domain's unhappy paths: empty, max, duplicates, permission denied, another tenant's data, invalid transitions, time zones.
- One behaviour per test, named as a behaviour; expected values from an independent source; deterministic (injected clock, no sleeps, no order dependence); factories with only the fields that matter, never real customer or patient data.
- Many fast unit tests, fewer integration tests, few e2e for critical journeys.
- Coverage is a signal: gate ~80% on changed code; mutation testing for money, permissions, tenants and health data. Never write assertion-free tests.
- When a test fails, fix the code unless the test is provably wrong; a flaky test is a bug; never skip tests or use `--no-verify` without telling the user.
