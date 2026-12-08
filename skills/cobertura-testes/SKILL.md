---
name: cobertura-testes
description: "Coverage and test quality per stack (JaCoCo, Vitest/Jest, Karma, coverage.py, go cover, coverlet), gates on changed code, mutation testing. Triggers: cobertura, coverage, jacoco, testes fracos, mutation testing."
license: MIT
metadata:
  department: qualidade
  argument-hint: "[review|plan] [path or module]"
  forja-version: "0.3.0"
---

# Test coverage and mutation testing

This department owns the honest answer to "are we tested enough?". The outcome it guarantees: coverage is measured the same way locally and in CI, gaps are ranked by risk (money, permissions, health data, tenant isolation first), gates block regressions on changed code without encouraging assertion-free tests, and critical modules are checked with mutation testing.

## When to use
- Someone asks how covered the code is, or wants a coverage gate in CI.
- Before a release or a refactor of a critical module, to know what is unprotected.
- A suite has high coverage but bugs still escape (suspect weak assertions).

**Not for:** the test-first loop (`tdd`); integration harnesses (`testes-integracao`); browser journeys (`testar-webapp`).

## Modes
- **build** — configures coverage and gates, runs them, and produces the prioritised list of tests to write (the `testador` agent writes them)
- **review** — audits coverage setup and quality; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of test quality for a new project; output follows the Department Plan in the same contract

## Core principles
1. **Coverage shows what is not tested; it cannot show what is tested well.** Uncovered lines are facts; covered lines are only candidates.
2. **Risk decides priority.** One test on the refund rule beats ten on getters.
3. **Gate the change, not the history.** Diff coverage on new code avoids blocking teams on legacy debt.
4. **Mutants are the honest check.** A test suite that survives a flipped `>` does not protect that line.
5. **Never game the number.** Tests without assertions, broad exclusions or `istanbul ignore` to pass a gate are defects.

## Workflow (build)
1. Detect stack and existing coverage config (`pom.xml` JaCoCo plugin, `vitest.config` `coverage`, `karma.conf.js`, `pyproject` `[tool.coverage]`, `.coveragerc`, `coverlet` in test csproj).
2. Run coverage with the project's tool (table in Rules); for speed, scope to the touched modules first. `node scripts/forja-check.mjs --cobertura --fases testes` runs the detected command.
3. Read the report for changed files (`git diff --name-only <base>`) and critical modules; list uncovered branches, not just lines.
4. Rank gaps: (a) money, auth/permissions, tenant isolation, health/personal data, state machines; (b) error paths of integrations; (c) everything else. For each gap, write the missing test as one line (name + arrange/act/assert).
5. For critical modules, run mutation testing on that module only; each surviving mutant is either a missing assertion (write the test) or equivalent code (note it).
6. Propose gates (Rules 9–12), show the config diff, apply after confirmation; hand test writing to the `testador` agent.

## Rules

### Commands per stack
| Stack | Coverage | Mutation |
| --- | --- | --- |
| Java (Maven) | `./mvnw verify` with `jacoco-maven-plugin` (`prepare-agent` + `report`), report in `target/site/jacoco/` | `pitest-maven` (`./mvnw org.pitest:pitest-maven:mutationCoverage`, scope with `targetClasses`) |
| Java/Kotlin (Gradle) | `./gradlew test jacocoTestReport` (or Kover for Kotlin) | `info.solidsoft.pitest` plugin |
| TS/JS (Vitest) | `vitest run --coverage` (`@vitest/coverage-v8`) | Stryker (`@stryker-mutator/core` + vitest runner) |
| TS/JS (Jest) | `jest --coverage` | Stryker (jest runner) |
| Angular | `ng test --watch=false --code-coverage` (Karma/Istanbul) or the Jest/Vitest builder | Stryker (karma/jest runner) |
| Python | `pytest --cov=<pkg> --cov-branch --cov-report=term-missing` | `mutmut run` (scope with `paths_to_mutate`) |
| Go | `go test -coverprofile=cover.out ./...` + `go tool cover -func=cover.out` | `go-mutesting` / gremlins (optional) |
| .NET | `dotnet test --collect:"XPlat Code Coverage"` + ReportGenerator | Stryker.NET (`dotnet stryker`) |
| PHP | `phpunit --coverage-text` (Xdebug/PCOV) | Infection |

### Reading reports
1. Prefer branch coverage over line coverage for logic; a fully "covered" `if` with only the true path tested is half tested.
2. Exclude only code that is not yours or not logic: generated code, DTO records without behaviour, framework configuration, `main` wiring. Write exclusions in config with a comment; never inline ignores to pass a gate.
3. Look for covered-but-unasserted code: tests that call a method and assert nothing, `expect(fn).not.toThrow()` as the only check, snapshot-only tests, `verify()` of internals only.

### Gates
4. Default gate on new/changed code: 80% lines and 70% branches (diff coverage via the CI tool or `diff-cover` for Python/Cobertura reports).
5. Per-module floors for critical packages (money, auth, tenant, health data): 90% branches plus mutation score target (e.g. ≥ 70%) measured on schedule or before release.
6. Global thresholds only ratchet up: set them to the current value, never lower them to pass (the `edit-guard` hook asks before such edits).
7. Mutation tests run on critical modules only (they are slow): nightly or before release, not on every PR, unless the module is small.

### Reporting
8. Report in Portuguese: overall numbers, changed-files numbers, top 10 gaps by risk with the test to add, surviving mutants in critical code, proposed gate changes. Coverage numbers always come from a command run in this session (command + output), never estimated.

## Review and plan modes
In **review** or **plan** mode, read `references/revisao-e-plano.md` (checklist with severities and the deliverables per phase). Do not load it for build work.

## Anti-patterns
- "100% coverage" targets — produce tests of getters and frameworks, not of rules.
- Lowering thresholds or widening exclusions to make CI green.
- Counting e2e coverage as proof of business rules.
- Mutation testing the whole monorepo on every PR.

## Handoffs
- Agent `analista-testes` — gap analysis on a specific PR; agent `testador` — writes the tests.
- `tdd`, `testes-integracao`, `testar-webapp` — where the new tests belong.
- `verificar` — includes the coverage phase with `--cobertura`; `github` — CI wiring.

## Sources
Listed in `references/fontes.md` (for maintainers).
