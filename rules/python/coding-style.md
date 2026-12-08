---
paths:
  - "**/*.py"
  - "**/pyproject.toml"
  - "**/requirements*.txt"
---
# Python coding style

> Extends `../common/coding-style.md`. Skill: `python-backend`. Reviewer agent: `revisor-python`.

## Tooling
- Python ≥ 3.11 for new code; one environment manager per project (uv, Poetry or venv + pip-tools) — follow the lockfile in the repo.
- Ruff for lint and format (or Black + isort + Flake8 if the project uses them); mypy or pyright in strict mode on new modules. Configure in `pyproject.toml`.
- PEP 8 naming: `snake_case` functions and variables, `PascalCase` classes, `UPPER_SNAKE` constants, `_private` helpers.

## Types and data
- Type hints on every public function (`def agendar(consulta: NovaConsulta) -> Consulta:`); modern syntax (`list[str]`, `X | None`).
- Boundaries with Pydantic v2 models (FastAPI, settings with `pydantic-settings`) or dataclasses (`@dataclass(frozen=True, slots=True)`) for internal values; `Enum`/`StrEnum` or `Literal` for closed sets.
- Money with `Decimal` (string constructor: `Decimal("10.50")`), never float. Time zone-aware datetimes only (`datetime.now(tz=UTC)`, `zoneinfo.ZoneInfo("America/Sao_Paulo")`).
- No mutable default arguments (`def f(x: list | None = None)`).

## Code
- Small functions, early returns, comprehensions for simple transforms (a loop when it needs more than one condition).
- Context managers (`with`) for files, locks, sessions, transactions.
- Exceptions: specific custom exceptions with context; `raise ... from err` to keep the cause; never bare `except:` or `except Exception: pass`.
- `logging` (or structlog) with `logger = logging.getLogger(__name__)` and lazy args (`logger.info("consulta %s criada", id)`); no `print` in application code; no personal data in logs.
- `pathlib.Path` instead of `os.path` string juggling; f-strings for formatting (not for SQL or log messages).
- Imports: absolute within the package, grouped stdlib / third party / local (Ruff `I` rules); no `from x import *`.
- Async code (FastAPI, asyncio): never call blocking I/O inside `async def` (use async drivers or `run_in_threadpool`); gather independent awaits with `asyncio.gather`/`TaskGroup`.
