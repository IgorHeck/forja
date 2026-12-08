---
paths:
  - "**/test_*.py"
  - "**/*_test.py"
  - "**/tests/**/*.py"
  - "**/conftest.py"
  - "**/pytest.ini"
---
# Python testing

> Extends `../common/testing.md`. Skills: `tdd`, `testes-integracao`, `cobertura-testes`.

- pytest (plain `assert`, fixtures in `conftest.py`, `@pytest.mark.parametrize` for tables of cases). Run `python -m pytest -q`; `-x` to stop at the first failure while iterating.
- Fixtures over setup methods; factory fixtures or `factory_boy` for data; `faker` with a fixed seed and `pt_BR` locale when realistic Brazilian data helps (never real CPFs).
- Database: a real test database (Testcontainers `PostgresContainer` or the Django test DB) with transactions rolled back per test (`pytest-django` `db` fixture, SQLAlchemy nested transactions).
- HTTP: FastAPI `TestClient`/`httpx.AsyncClient` with `ASGITransport`; Django test client or DRF `APIClient`; outbound calls with `respx` (httpx) or `responses` (requests).
- Mocks with `unittest.mock`/`pytest-mock` at boundaries only; `freezegun` or `time-machine` for time.
- Async tests with `pytest-asyncio` (or `anyio`) and the mode configured in `pyproject.toml`.
- Coverage: `pytest --cov=app --cov-branch --cov-report=term-missing`, `fail_under` in config; `mutmut` for critical modules.
- Property-based tests with Hypothesis for parsers, money math and validators.
