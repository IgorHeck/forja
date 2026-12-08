# Test-Driven Development — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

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
