---
name: cobertura-testes
description: "Measures and improves what the tests really protect: runs coverage per stack (JaCoCo, Kover, Istanbul/v8 via Vitest or Jest, Karma for Angular, coverage.py, go cover, coverlet), reads gaps on changed and critical code, sets sensible gates (diff coverage, per-module thresholds) in CI, and uses mutation testing (PIT, Stryker, Stryker.NET, mutmut, Infection) to find tests that run code without checking it. Produces a prioritised list of tests to add. Triggers: cobertura, coverage, jacoco, istanbul, c8, quanto está coberto, aumentar cobertura, testes fracos, mutation testing, teste de mutação, pitest, stryker, gate de cobertura, diff coverage. Not for: writing the tests themselves test-first (tdd), integration infrastructure (testes-integracao), e2e (testar-webapp)."
license: MIT
metadata:
  department: qualidade
  argument-hint: "[review|plan] [path or module]"
  forja-version: "0.2.0"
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

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Coverage runs in CI with the same command as locally | CI workflow | medium |
| 2 | Gate on changed code exists | CI config / tool settings | medium |
| 3 | Critical modules have branch coverage ≥ target | report | high |
| 4 | Exclusions justified, no inline ignores to pass | config + grep `istanbul ignore`, `@Generated` misuse | medium |
| 5 | No assertion-free tests | grep tests without `expect`/`assert` | high |
| 6 | Mutation testing on money/permission code | presence of PIT/Stryker/mutmut config | medium |
| 7 | Thresholds never lowered | git history of coverage config | medium |
| 8 | Reports published for reviewers (PR comment/artifact) | CI | low |

## Plan: what this department delivers
- **Foundation:** coverage tool per stack configured, CI publishing reports, diff-coverage gate.
- **MVP:** floors for critical modules; first mutation run on the payment/permission module.
- **Growth:** scheduled mutation runs, coverage trend per module, flaky/slow test dashboard.
- **Decisions for the user:** gate numbers, which modules count as critical, whether mutation testing blocks releases.
- **Depends on:** `tdd` and `testes-integracao` (tests to measure), `github` (CI), stack skills.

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
- [Google Testing Blog: Code Coverage Best Practices](https://testing.googleblog.com/2020/08/code-coverage-best-practices.html) — coverage as a signal, diff coverage, no single magic number.
- [JaCoCo documentation](https://www.jacoco.org/jacoco/trunk/doc/) — Maven/Gradle integration, check rules.
- [PIT mutation testing](https://pitest.org/) — mutation operators and Maven/Gradle usage.
- [Stryker Mutator](https://stryker-mutator.io/) — mutation testing for JS/TS and .NET.
- [Vitest coverage](https://vitest.dev/guide/coverage) — v8/istanbul providers and thresholds.
- [coverage.py](https://coverage.readthedocs.io/) — branch coverage, configuration, exclusions.
- [Go: The cover story](https://go.dev/blog/cover) — Go coverage tooling.
- [coverlet](https://github.com/coverlet-coverage/coverlet) — .NET coverage collection.
- [ECC: test-coverage command, pr-test-analyzer agent, ai-regression-testing](https://github.com/affaan-m/ECC) (MIT) — gap analysis approach; paraphrased.
