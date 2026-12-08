# Coding style (all languages)

Forja rule, always loaded. Language rules in `../<language>/` refine it; when they conflict, the language rule wins (specific beats general).

## Principles
- Simple first: the smallest code that solves today's requirement (skill `enxuto`). No abstraction before the second real caller, no config option for a value that never varies.
- Read before writing: match the naming, layout, error handling and test style already in the repository. Consistency with the codebase beats personal taste.
- Prefer immutable data and pure functions where the language makes it natural; mutate only local state or clearly owned state. Java, Go and C# idioms may override this (see their rules).
- Make invalid states unrepresentable: types, enums and validation at construction instead of checks scattered everywhere.

## Size and shape (soft limits; justify exceptions)
- Functions under ~50 lines, nesting under 4 levels (use early returns).
- Source files under ~400 lines typical, 800 as a ceiling; generated, test and vendored files are exempt.
- Organize by feature or domain (`agenda/`, `faturamento/`), not by technical type alone.
- No magic numbers or strings: named constants for limits, timeouts, statuses.

## Errors
- Never swallow an error: no empty `catch`, no `catch` that returns success or an empty list silently.
- Handle at the level that can do something about it; elsewhere, propagate with context (what operation, which id).
- User-facing messages are generic and helpful; details (stack traces, SQL, internal paths) go to server logs only.
- Network, file and database calls have timeouts.

## Input and boundaries
- Validate every external input at the boundary (HTTP body, query, headers, files, messages, env vars) with a schema or the framework's validation; trust nothing from the client, including ids of tenants or users.
- Convert external data into domain types once, at the edge; the core works with validated types.

## Names and comments
- Names say what a thing is or does; booleans read as claims (`isActive`, `hasAccess`).
- Comments explain *why* (a constraint, a decision, a workaround with its issue link), never restate the code.
- Keep the domain language of the user (Portuguese business terms are fine in identifiers when the codebase already uses them; do not mix languages inside one module).

## Before saying done
- No debug output left (`console.log`, `System.out.println`, `print`, `var_dump`), no commented-out code, no TODO without an issue reference.
- Formatter and linter of the project pass; never weaken their config to make them pass (the `edit-guard` hook asks before that).
- Run the `verificar` skill (or `node scripts/forja-check.mjs`) and report the real command output.
