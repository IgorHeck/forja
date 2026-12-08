---
paths:
  - "**/tests/**/*.php"
  - "**/*Test.php"
  - "**/phpunit.xml*"
---
# PHP testing

> Extends `../common/testing.md`.

- PHPUnit (or Pest if the project uses it); `#[Test]`/`#[DataProvider]` attributes in PHPUnit 10+.
- Laravel: feature tests with `RefreshDatabase` (or `DatabaseTransactions`), factories for data, `Http::fake()`, `Mail::fake()`, `Queue::fake()` for boundaries, `actingAs($user)` for auth; assert JSON with `assertJsonPath`.
- Symfony: `KernelTestCase`/`WebTestCase`, a dedicated test database, `zenstruck/foundry` or fixtures.
- Mocks with PHPUnit mocks or Mockery only at boundaries; time frozen with `Carbon::setTestNow()` / Symfony `ClockMock`.
- Coverage with Xdebug or PCOV (`--coverage-text`); Infection for mutation testing on critical code.
