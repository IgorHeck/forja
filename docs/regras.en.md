# Coding rules

> [🇧🇷 Português](regras.md) · 🇺🇸 English · [← README](../README.en.md)

Rules are the **standards Claude follows while writing code** in your project: style, architecture patterns, testing and security, per language. They complement the skills: the `java-spring` skill explains *how* to build a service; the `java/patterns.md` rule makes sure *all* Java code follows constructor injection, `open-in-view=false`, record DTOs and so on — even when nobody called the skill.

## Why an installer

Claude Code loads rules from `.claude/rules/` (project) and `~/.claude/rules/` (user). Plugins **cannot** ship rules, so forja keeps them in `rules/` and the `scripts/forja-regras.mjs` script copies the right sets into your project, with a hash manifest so it never overwrites what you edited.

```mermaid
flowchart LR
    P[forja/rules/<set>/*.md] -->|forja-regras instalar| T[.claude/rules/forja/<set>/*.md]
    T --> M[(.forja-regras.json<br/>version + hash per file)]
    T -->|common: always| C[Claude's context]
    T -->|language: only when paths match| C
    U[.claude/rules/projeto/*.md<br/>your rules] -->|override forja's| C
```

## Layers and scope

- `common/` has no front matter: it loads **in every session**. That is why it is short (7 files, ~16 KB).
- Each language has `paths:` front matter and loads **only when Claude works on matching files** — working on a `.java` file brings the Java rules, not Python's.
- Specific beats general: `golang/` may contradict `common/`; your rules in `.claude/rules/projeto/` beat forja's.

```yaml
---
paths:
  - "**/*.java"
  - "**/pom.xml"
---
# Java coding style
> Extends `../common/coding-style.md`. Skill: `java-spring`. Reviewer agent: `revisor-java`.
```

Every language rule starts by saying which common rule it extends, which skill goes deeper and which agent reviews — so rule, skill and agent work as one set.

## Commands

| Command | Does |
| --- | --- |
| `/forja:regras instalar` | detects, confirms with you and installs (same as `node scripts/forja-regras.mjs instalar`) |
| `... detectar` | shows modules and suggested sets (monorepos: `backend/`, `frontend/`...) |
| `... listar` | available sets |
| `... instalar java angular` | chosen sets (`common` is always added) |
| `... instalar --usuario` | installs into `~/.claude/rules/forja/` (all projects on this machine) |
| `... instalar --simular` | shows the plan without writing |
| `... atualizar` | reinstalls the manifest's sets, preserving edited files |
| `... atualizar --forcar` | also overwrites edited files |
| `... status` | version, sets, edited files, missing sets |
| `... remover [sets]` | removes (keeps edited files without `--forcar`) |

## Sets

| Set | Loads for | Highlights |
| --- | --- | --- |
| `common` | always | simple first, errors never swallowed, validation at the edge, behaviour tests, security before commit, Conventional Commits, who reviews what, forja flow, measure before optimising |
| `java` | `*.java`, build | records, `Optional` only as return, `java.time` + `Clock`, `BigDecimal`, layers, JPA without N+1, MyBatis `#{}`, Problem Details, test slices, Testcontainers, JaCoCo, Spring Security per tenant |
| `kotlin` | `*.kt` | `val`, no `!!`, sealed + `when`, structured coroutines, MockK |
| `typescript` | `*.ts`, `*.js` | `strict`, no `any`, schemas (Zod) at the edge, promises always handled, Prisma without N+1, Vitest/MSW/Testcontainers, Playwright |
| `angular` | Angular files | version first, standalone + OnPush, signals vs RxJS, `takeUntilDestroyed`, lazy routes, functional interceptors, TestBed + HttpTestingController, sanitization |
| `react` | `*.tsx`, `*.jsx` | no `useEffect` to derive state, TanStack Query, Server Components, Testing Library by role, Server Actions as public endpoints |
| `vue` | `*.vue` | `<script setup>`, reactivity without loss, Pinia, Nuxt `runtimeConfig` |
| `python` | `*.py` | types, Ruff, Pydantic, FastAPI/Django without N+1, non-blocking async, pytest + Testcontainers |
| `golang` | `*.go` | errors with `%w`, context, owned goroutines, timeouts, table tests, `-race`, `govulncheck` |
| `csharp` | `*.cs` | nullable, async without `.Result`, DI lifetimes, EF Core `AsNoTracking`, WebApplicationFactory |
| `php` | `*.php` | `strict_types`, PHPStan, Laravel without N+1, `$fillable`, PHPUnit |
| `sql` | `*.sql`, migrations | naming, indexed FKs, `numeric` money, keyset pagination, expand-contract migrations, `CONCURRENTLY`, RLS |
| `web` | HTML/CSS/components | semantic HTML, tokens, WCAG 2.2 AA, eMAG, Core Web Vitals, Brazilian formats |

The full Portuguese text of each set is in [`pt-br/regras/`](../pt-br/regras/).

## Customising for your project

1. **Do not edit** `.claude/rules/forja/` (you can — updates preserve it — but you lose future improvements to that file).
2. Create `.claude/rules/projeto/<topic>.md`. Example:

```markdown
---
paths:
  - "backend/**/*.java"
---
# Project rules (override forja's)
- This system uses MyBatis, not JPA: ignore the JPA rules.
- Packages follow `br.gov.<municipality>.<module>` as the contract requires.
- Every table has `entidade_id` (multi-entity) and queries filter by it.
```

3. Keep it short and concrete. Long procedures become a skill (`escrever-skill`); product knowledge goes to `CLAUDE.md` (`documentar`).

## When a forja rule is wrong

Record the project's choice in `.claude/rules/projeto/` and open an issue in the forja repository. New or fixed rules follow [AUTHORING.md](AUTHORING.md) and must pass the validator (`npm run validate`), which checks front matter against `schemas/rule.schema.json`, the "Extends" line, the skills and agents mentioned, and the twin in `pt-br/regras/`.
