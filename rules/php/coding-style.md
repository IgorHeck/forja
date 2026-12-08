---
paths:
  - "**/*.php"
  - "**/composer.json"
---
# PHP coding style

> Extends `../common/coding-style.md`.

- PHP ≥ 8.2 for new code; `declare(strict_types=1);` at the top of every file; PSR-12 / PER coding style with PHP-CS-Fixer or PHP_CodeSniffer; PHPStan or Psalm at the level the project uses (raise it, never lower it).
- PSR-4 autoloading via Composer; one class per file; namespaces by feature.
- Typed properties, parameters and return types everywhere; `readonly` properties and classes for value objects; enums (`enum Status: string`) for closed sets; constructor property promotion.
- Exceptions specific to the domain; never `@` error suppression; never `die`/`exit` in application code.
- Money with integers (cents) or `brick/money`; dates with `DateTimeImmutable` and explicit `DateTimeZone('America/Sao_Paulo')`.
- Laravel: thin controllers, Form Requests for validation, services/actions for business rules, Eloquent with `with()` eager loading (no N+1; enable `Model::preventLazyLoading()` outside production), API Resources for responses, queued jobs for slow work, migrations for schema.
- Symfony: autowired services, DTOs + Validator constraints, Doctrine with explicit fetch joins.
- No `var_dump`/`dd`/`dump` left in code; use a PSR-3 logger.
