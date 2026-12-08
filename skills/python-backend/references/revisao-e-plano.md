# Python backends — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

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
