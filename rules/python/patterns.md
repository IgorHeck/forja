---
paths:
  - "**/*.py"
---
# Python patterns (FastAPI, Django, services)

> Extends `../common/coding-style.md`. Skill: `python-backend`.

## Structure
- Routers/views stay thin: validate (Pydantic/DRF serializers/Django forms), call a service function, return a response schema. Business rules in a `services` (or `domain`) module; data access in repositories or the ORM layer.
- Feature packages (`app/agenda/{router,schemas,service,repository,models}.py`) over one giant `models.py`/`views.py`.
- Settings from env with `pydantic-settings` (FastAPI) or `django-environ`; validated once at startup.

## FastAPI
- Request/response models are separate Pydantic classes (`ConsultaCriar`, `ConsultaResposta`); `response_model` set so internal fields never leak.
- Dependencies (`Depends`) for the DB session, current user and tenant; one session per request, closed in a `yield` dependency.
- Async endpoints only with async drivers (asyncpg, SQLAlchemy async); otherwise define the endpoint with `def` so FastAPI runs it in the thread pool.
- Errors: domain exceptions mapped in exception handlers to RFC 9457-style bodies; `HTTPException` only at the edge.

## Django
- Fat models / services, thin views; `select_related`/`prefetch_related` for relations used in lists (N+1); `only()`/`values()` for large reads.
- `transaction.atomic()` for multi-step writes; `select_for_update()` for counters and slot reservations.
- Migrations committed and reviewed (`makemigrations --check` in CI); data migrations reversible when possible.
- DRF: serializers validate, permissions classes per view, pagination on every list, throttling on auth endpoints.
- Background work with Celery/RQ/Dramatiq tasks that are idempotent and receive ids, not ORM objects.

## SQLAlchemy
- 2.0 style (`select()`, `Session.execute`), explicit loading strategies (`selectinload`), sessions scoped per request/job, Alembic migrations.
