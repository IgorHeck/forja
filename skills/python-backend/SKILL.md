---
name: python-backend
description: "Python backends and services with FastAPI, Django/DRF or Flask, plus workers (Celery, RQ, Dramatiq) and data scripts: typed code (mypy/pyright), Ruff, Pydantic v2 at the edge, settings from env, services and repositories, SQLAlchemy 2.0 or the Django ORM without N+1, Alembic/Django migrations, async done right, timeouts, and pytest with fixtures, factories, Testcontainers and coverage. Builds, reviews and plans Python services. Triggers: python, fastapi, django, drf, flask, sqlalchemy, alembic, pydantic, celery, pytest, ruff, mypy, uv, poetry, api python, script python. Not for: machine-learning pipelines and LLM features (ia-no-produto), schema design (modelar-banco), API contract style (api-design)."
license: MIT
metadata:
  department: stacks
  argument-hint: "[review|plan] <what to build, or path to review>"
  forja-version: "0.2.0"
---

# Python backends

This department owns server-side Python. The outcome it guarantees: typed, linted code whose inputs are validated by Pydantic or the framework, thin views/routers over services, ORM access without N+1, async code that never blocks the loop, and a pytest suite that isolates the database per test.

## When to use
- Building or changing a FastAPI/Django/Flask API, a worker or a maintained script.
- Reviewing or planning a Python service.

**Not for:** LLM and ML features (`ia-no-produto`); schema design (`modelar-banco`); HTTP contract style (`api-design`); notebooks and one-off analysis.

## Modes
- **build** — implements in the project's framework, test-first, with Ruff, the type checker and pytest green
- **review** — audits the Python backend; output follows the Review Report in `../diretor/references/contract.md` (diff review: agent `revisor-python`)
- **plan** — as head of the Python backend for a new project; output follows the Department Plan in the same contract

## Core principles
1. **Explicit types, validated edges.** Hints everywhere; Pydantic/serializers wherever data enters.
2. **Views are adapters.** Business rules live in plain functions/services that are easy to test.
3. **The ORM is not magic.** Every relation used in a loop is loaded on purpose.
4. **Async only with async all the way down.** Otherwise write sync code and let the framework thread it.
5. **One toolchain.** The repo's environment manager, Ruff config and test runner — no parallel setups.

## Workflow (build)
1. Read `pyproject.toml`/requirements (Python version, framework, ORM, tooling, lockfile tool: uv, Poetry, pip-tools) and one existing feature; suggest `/forja:regras instalar` if `.claude/rules/forja/python/` is missing.
2. Define request/response schemas, the service function and its exceptions, the query and the migration.
3. Test first with pytest (`tdd`): service tests, endpoint tests with `TestClient`/DRF `APIClient`, repository tests on a real database.
4. Implement; run `ruff check . && ruff format --check .`, `mypy`/`pyright`, `python -m pytest -q`.
5. Review with `revisor-python`; `verificar`.

## Rules
1. Python ≥ 3.11 (new), type hints on all public functions, `X | None`, `list[int]`; mypy/pyright strict on new packages.
2. Settings: `pydantic-settings` (FastAPI) or `django-environ`, validated at startup; no `os.environ[...]` across the codebase.
3. FastAPI: separate input/output models, `response_model` always, dependencies for DB session (yield + close), current user and tenant; `async def` only with async drivers, otherwise `def`.
4. Django: thin views, services module for rules, `select_related`/`prefetch_related` on every list that touches relations, `transaction.atomic`, `select_for_update` for reservations, pagination and throttling in DRF, `check --deploy` clean.
5. SQLAlchemy 2.0 style, explicit loader options (`selectinload`), one session per request/job, Alembic migrations reviewed (autogenerate is a draft, not the truth).
6. Errors: domain exceptions mapped in one handler to Problem Details-style JSON; `raise ... from err`; no bare `except`.
7. Outbound HTTP with `httpx` and explicit timeouts; retries (tenacity) only for idempotent calls.
8. Workers: tasks receive ids, are idempotent, have retry limits with backoff and a dead-letter/alert path.
9. Logging via `logging`/structlog with request ids; no personal data; `print` only in CLIs.
10. Money `Decimal`, aware datetimes, `zoneinfo` for display in `America/Sao_Paulo`.
11. Tests: pytest + fixtures + factories, transactions rolled back per test, `respx`/`responses` for outbound HTTP, frozen time, `pytest --cov --cov-branch` with `fail_under`.
12. Security: parameterised SQL only, no `pickle`/`yaml.load`/`eval` on input, `pip-audit` + Bandit (or Ruff `S`) in CI.

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | No SQL by f-string/format | grep `execute\(f"`, `text\(f"` | critical |
| 2 | Auth and tenant filter on protected endpoints | routers/views + services | critical |
| 3 | `response_model`/serializers hide internal fields | endpoints | high |
| 4 | No blocking calls in `async def` | grep `requests.`, `time.sleep` in async code | high |
| 5 | Lists paginated; relations preloaded | views/repositories | high |
| 6 | Timeouts on outbound HTTP | grep `httpx`/`requests` calls | high |
| 7 | Settings validated; `DEBUG` off in prod | settings | critical |
| 8 | Tests isolate DB and time | conftest | medium |
| 9 | Ruff + type checker in CI | CI workflow | medium |
| 10 | `pip-audit` (or equivalent) in CI | CI workflow | medium |

## Plan: what this department delivers
- **Foundation:** framework, toolchain (uv/Poetry, Ruff, mypy), project layout, settings, DB + migrations, pytest setup with a containerised DB, CI, Dockerfile.
- **MVP:** first features with tests, auth integration, workers for slow tasks.
- **Growth:** performance profiling, caching, splitting workers, observability.
- **Decisions for the user:** FastAPI vs Django, SQLAlchemy vs Django ORM, Celery vs lighter queues, uv vs Poetry.
- **Depends on:** `api-design`, `modelar-banco`, `auth`, `jobs-filas`, `observabilidade`.

## Anti-patterns
- `async def` endpoints calling sync drivers — blocks every request.
- Business logic in Django signals or model `save()` overrides that nobody sees.
- Fixtures that share mutable state across tests.

## Handoffs
- `api-design`, `auth`, `seguranca`, `multi-tenant`; `jobs-filas` for workers.
- `tdd`, `testes-integracao`, `cobertura-testes`; agents `testador`, `revisor-python`.
- `corrigir-build` — import and type errors; `verificar` — final gate.

## Sources
- [FastAPI documentation](https://fastapi.tiangolo.com/) — dependencies, response models, async vs sync path operations, testing.
- [Django documentation](https://docs.djangoproject.com/en/stable/) — querysets (`select_related`), transactions, deployment checklist.
- [SQLAlchemy 2.0 documentation](https://docs.sqlalchemy.org/en/20/) — 2.0 style, loader strategies, sessions.
- [pytest documentation](https://docs.pytest.org/) — fixtures, parametrize.
- [Ruff documentation](https://docs.astral.sh/ruff/) — lint and format rules.
- [Pydantic documentation](https://docs.pydantic.dev/latest/) — models and settings.
- [ECC: python-patterns, python-testing, fastapi-patterns, django-*, rules/python](https://github.com/affaan-m/ECC) (MIT) — checklists; paraphrased.
