---
name: tdd
description: "Builds features and fixes bugs test-first in vertical slices: agree the seams, write one failing behaviour test, watch it fail for the right reason, write the minimum code to pass, repeat, then refactor on green. Tests go through public interfaces, mocks only at system boundaries, expected values from independent sources. Also reviews an existing test suite and plans a test strategy. The argument is the behaviour to build or a path to review. Triggers: tdd, test-first, red green refactor, escrever testes, teste primeiro, teste de regressão, cobertura, testes frágeis, mock demais, pirâmide de testes, vitest, jest, write tests, test strategy. Not for: browser/e2e flows (testar-webapp), load tests (testes-carga), test data (dados-teste)."
license: MIT
metadata:
  department: qualidade
  argument-hint: "[review|plan] <behaviour to build, or path to the tests>"
  forja-version: "0.2.0"
---

# Test-Driven Development

This department owns how behaviour gets proven by automated tests. The outcome it guarantees: every behaviour shipped has a test that failed first, tests describe behaviour through public interfaces so refactors do not break them, and the suite is fast and trustworthy enough to run before every commit.

## When to use
- Building a feature or fixing a bug test-first (red, green, refactor).
- Choosing what to test, where the seams are, and what to mock.
- Reviewing a suite that is slow, flaky, tautological or breaks on every refactor.
- Writing the regression test for a bug found by `diagnosticar`.

**Not for:** browser and end-to-end flows (`testar-webapp`); load and stress tests (`testes-carga`); seed and fixture data design (`dados-teste`); proving a change is done (`verificar`).

## Modes
- **build** — runs the red-green loop for the requested behaviour and leaves tests plus minimal code
- **review** — audits the test suite of an existing system; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of testing for a new project; output follows the Department Plan in the same contract

## Core principles
1. A test that never failed proves nothing: see it red, for the expected reason, before writing code.
2. Test behaviour through public interfaces. Code may change entirely; the tests should not.
3. Vertical slices: one test, one implementation, repeat. Writing all tests first tests imagined behaviour.
4. Mock the boundary of the system (network, clock, randomness, third-party services), not your own modules.
5. Many fast low-level tests, fewer broad ones (test pyramid); a slow suite stops being run.
6. Agree what matters before writing: effort goes to critical paths and complex logic, not every edge.

## Workflow (build)
1. Read the Project Profile and find the project's test runner and command (`package.json` scripts: for example `vitest`, `jest`, `node --test`; Maven/Gradle with JUnit 5; pytest; `go test`; `dotnet test`). Do not add a second runner. Run the suite once to know the baseline. For the exact one-test and related-suite commands per stack, read `references/stacks.md`.
2. Name the behaviours in plain sentences ("a patient cannot book two overlapping appointments"). Propose them to the user as a short list ordered by importance and get agreement; mark what is deliberately not tested.
3. Choose the seams: the public interface where behaviour is observable (a service function, an HTTP route, a component's rendered output). Write each seam with one line on what it catches and what it misses; confirm with the user. No test at an unconfirmed seam.
4. **Red.** Write one test for the first behaviour, with a name that reads as a specification. Run it. Confirm it fails (not errors out), with the expected message, because the feature is missing and not because of a typo.
5. **Green.** Write the minimum code that passes. No speculative options, no future cases. Run the whole related suite.
6. **Repeat** for the next behaviour, letting each cycle teach the next test (tracer bullets).
7. **Refactor** only when green: remove duplication, improve names, run tests after each step. Refactoring is a separate step, not part of the red-green cycle.
8. Run the full suite, then hand to `verificar`; commit with `git-seguro` rules (tests and code together).

## Rules

### What a good test is
1. Test names state behaviour ("rejects a booking that overlaps an existing one"), not method names ("testBook2").
2. Each test checks one behaviour and has the shape arrange, act, assert. Prefer a few meaningful assertions to many incidental ones.
3. Assert on outcomes visible at the interface (return value, response body, rendered text, stored state read through the public API), never private functions, call counts of internal collaborators or the order of internal calls.
4. Expected values come from an independent source: a literal, a worked example, the specification. Never recompute them the way the code does (`expect(add(a, b)).toBe(a + b)` is tautological), and never snapshot output you have not read.
5. A test that breaks when you refactor without changing behaviour is wrong; rewrite it at a higher seam.
6. Keep tests independent and order-free: no shared mutable state, each test builds its own data, can run alone or in parallel.
7. Make tests deterministic: inject or fake the clock (`vi.useFakeTimers()` or an injected `now()`), seed randomness, no real network, no sleeping to wait for async work (await the event or poll with a timeout).
8. Test behaviour on boundaries and errors that matter to the domain: empty, zero, maximum, duplicates, invalid state transitions, permission denied, time zone and DST edges for dates.

### The loop
9. Never write production code without a failing test that demands it (exception, to be agreed with the user: throwaway prototypes, generated code, pure configuration).
10. If code was written before its test, delete it and start from the test, or at minimum write the test and break the code on purpose to see it fail; never adapt a test to the code.
11. After green, do not add behaviour. New behaviour needs a new red test.
12. Bug fix: write the failing test that reproduces the bug first (use the minimised repro from `diagnosticar`), fix, and confirm red-then-green. A fix without a regression test is unfinished.
13. Run the narrowest test while looping and the whole suite before finishing.

### Seams and mocking
14. Depth first: prefer testing through a module's public interface even if it exercises several internal parts; that is the point.
15. Mock only at system boundaries: external APIs (payments, WhatsApp, e-mail), time, randomness, sometimes the file system. Prefer a real test database over mocking the database layer; prefer a local fake server or recorded contract for HTTP.
16. Design for injection: pass the clock, the payment client and the mailer in as parameters instead of constructing them inside the function.
17. Prefer one specific function per external operation (`getUser`, `createOrder`) over one generic `fetch(endpoint, options)` wrapper; each mock then returns one shape and the test needs no conditional logic.
18. Never mock the code under test, and never verify behaviour by reading the database directly when the public interface offers a way to observe it (side-channel verification).

### Suite shape and health
19. Aim for the pyramid: many unit and service-level tests, fewer API or integration tests, a few end-to-end tests (`testar-webapp`). If broad slow tests carry all the coverage, add lower-level tests for the logic.
20. Run the suite in CI on every push and locally before commit; the unit layer should finish in seconds. Parallelise and isolate before skipping tests.
21. A flaky test is a defect: fix it or quarantine it with an issue and a deadline; never retry-until-green silently.
22. Coverage numbers are a map, not a goal: use them to find untested critical code; never write assertion-free tests to raise them.
23. Money, authorisation, tenant isolation, scheduling and data-retention logic must have tests regardless of effort (critical paths for a clinic SaaS).

## Worked example (TypeScript, Vitest style)
Behaviour: "a patient cannot book two overlapping appointments with the same professional".

```ts
// 1. RED: written first, fails because bookAppointment does not exist yet
import { describe, it, expect } from "vitest";
import { createScheduler } from "./scheduler";

describe("scheduler", () => {
  it("rejects a booking that overlaps an existing one for the same professional", async () => {
    const scheduler = createScheduler({ now: () => new Date("2026-01-05T12:00:00Z") });
    await scheduler.book({ professionalId: "p1", startsAt: "2026-01-06T10:00:00Z", minutes: 30 });

    const result = await scheduler.book({ professionalId: "p1", startsAt: "2026-01-06T10:15:00Z", minutes: 30 });

    expect(result).toEqual({ ok: false, reason: "overlap" });
  });
});
```

The expected value is a literal taken from the rule, the clock is injected, and nothing internal is mocked. After watching it fail with "createScheduler is not a function", write the smallest `createScheduler` and `book` that pass; only then write the next test (for example "accepts back-to-back bookings"), which should force the boundary comparison (`<` versus `<=`) to be decided on purpose.

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | A test command exists, is documented and runs in CI on every push | Read `package.json`, CI workflow files | high |
| 2 | Suite passes from a clean checkout | Run it | high |
| 3 | Critical paths (auth, money, tenant isolation, scheduling, retention) have tests | List modules, search for matching test files | high |
| 4 | No test without an assertion; no `expect` of a constant against itself | Grep tests with no `expect`/`assert`; read samples | medium |
| 5 | Expected values are independent, not recomputed like the code | Read 10 random assertions | medium |
| 6 | Tests assert behaviour through public interfaces, not private functions or call counts | Grep `toHaveBeenCalledTimes`, private imports, `as any` | medium |
| 7 | Mocks only at boundaries; own modules are not mocked | Grep `vi.mock`/`jest.mock` targets | medium |
| 8 | Time and randomness are controlled | Grep `Date.now()`, `new Date()`, `Math.random` in tests and code under test | medium |
| 9 | No `.skip`, `.only`, `xit`, commented-out tests left behind | Grep | medium |
| 10 | Tests are independent: pass in random order and alone | Run with shuffle or a single file | medium |
| 11 | No sleeps used to wait for async results | Grep `setTimeout`, `sleep` in tests | low |
| 12 | Bug fixes carry regression tests | Check last 10 `fix:` commits for test changes | medium |
| 13 | Unit layer runs in seconds; slowest tests are known | Run with the runner's duration report | low |
| 14 | Flaky tests are tracked and fixed | Look for retries in CI config or flaky list | medium |
| 15 | Pyramid shape is sane (not only e2e) | Count tests per layer | medium |
| 16 | Test database is isolated and reset per run, never production | Read the test setup and connection strings | critical |
| 17 | Test names read as behaviour specifications | Skim names | low |
| 18 | Snapshots are small, reviewed and not the only assertion | Count and size snapshot files | low |

## Plan: what this department delivers
- **foundation:** one test runner configured with the right TypeScript settings; `npm test` and a watch mode; CI job running it; a documented testing policy (what to test, seams, mocking rules); a test database strategy with isolated schema per run; the first tests for the riskiest domain rule.
- **mvp:** tests for every critical path listed in rule 23; regression test habit enforced in review; unit layer under 30 seconds as a team budget; contract tests for each external integration at the boundary.
- **growth:** flaky-test tracking, mutation testing on the core domain to check that tests can fail, e2e smoke suite (`testar-webapp`), performance and load tests (`testes-carga`).

Decisions the user usually has to make: which runner (recommend Vitest for new Vite or Next.js TypeScript projects, or keep the existing one); real test database versus mocks (recommend a real PostgreSQL in Docker or a per-run schema); coverage threshold (recommend none as a gate at first, a no-decrease rule later). Depends on `dados-teste` (fixtures), `testar-webapp` (browser layer), `github` (CI) and `diagnosticar` (regression repros).

## Anti-patterns
- Writing all the tests first, then all the code; slice vertically.
- Mocking your own repositories and services until the test only checks the mocks.
- Snapshot-everything tests that nobody reads and everybody updates.
- Asserting on `console.log` or on private state.
- Tests that need the previous test to have run.
- "Fixing" a red test by weakening its assertion.
- Chasing 100% coverage with trivial getters while the billing rule is untested.
- A shared, long-lived test database that tests mutate in unknown order.

## Handoffs
- From `diagnosticar`: the minimised repro to turn into a failing regression test.
- From `especificar`, `planejar`, `aplicar`: acceptance criteria that become the first tests.
- To `verificar`: the full suite and the other gates before "done".
- To `testar-webapp`: end-to-end and browser behaviour.
- To `dados-teste`: fixtures and seed data.
- To `desembaracar`: characterisation tests for untested legacy code.
- To `revisar`: the test diff is reviewed with the code.
- To `testes-integracao`: database, broker, partner and contract tests; to `cobertura-testes`: measuring what the suite protects.
- Agents: `testador` writes the failing tests; `analista-testes` checks a PR's tests; stack skills (`java-spring`, `angular`, `node-typescript`, `python-backend`, `go-backend`, `dotnet`) hold framework specifics.

## Sources
- [mattpocock/skills: tdd](https://github.com/mattpocock/skills) (MIT; local clone novos/mattpocock_skills, including tests.md and mocking.md) — seams, vertical slices, tautological and implementation-coupled tests, boundary mocking, injection; paraphrased.
- [Superpowers: test-driven-development](https://github.com/obra/superpowers) (MIT; local clone) — watch it fail, minimal code, delete code written before the test; paraphrased.
- [addyosmani/agent-skills: test-driven-development](https://github.com/addyosmani/agent-skills) (MIT; local clone) — stack discovery and test sizing ideas.
- [Martin Fowler: Test Pyramid](https://martinfowler.com/bliki/TestPyramid.html) — many fast unit tests, fewer service and UI tests, avoid the inverted pyramid, write a unit test for a bug found by a broad test.
- [Vitest guide](https://vitest.dev/guide/) — runner referenced in the plan (page not fetched this session; open question: confirm fake-timer API names `vi.useFakeTimers` against the docs).
