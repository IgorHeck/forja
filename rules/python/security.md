---
paths:
  - "**/*.py"
  - "**/settings*.py"
---
# Python security

> Extends `../common/security.md`. Skill: `seguranca`.

- SQL only with bound parameters (ORM, `text("... :id")` with params, DB-API `%s` placeholders) — never f-strings or `%` formatting into SQL.
- Never `eval`/`exec` on input; `subprocess.run([...], shell=False)` with an argument list; no `pickle`, `marshal` or `yaml.load` (use `yaml.safe_load`) on untrusted data.
- XML with `defusedxml`; templates with autoescape on (Jinja2 `autoescape=True`, Django default); `mark_safe` only on content you produced.
- Paths: `Path(base, name).resolve()` and check `is_relative_to(base)`.
- Django production: `DEBUG=False`, `SECRET_KEY` from env, `ALLOWED_HOSTS` set, `SECURE_*` and `SESSION_COOKIE_SECURE`/`CSRF_COOKIE_SECURE` on, `python manage.py check --deploy` clean.
- FastAPI: auth dependency on every protected router; CORS with explicit origins; rate limiting (e.g. `slowapi`) on login/OTP.
- Passwords with `argon2-cffi`/`passlib[argon2]` or Django's Argon2 hasher; tokens with `secrets.token_urlsafe`, never `random`.
- Dependencies pinned in a lockfile; `pip-audit` in CI; Bandit (or Ruff `S` rules) for common security lints.
