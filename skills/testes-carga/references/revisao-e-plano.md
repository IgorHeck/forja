# Load and Performance Testing — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Written performance goals (RPS, p95/p99, error rate) exist | `docs/performance/` or ask | high |
| 2 | Goals derive from expected traffic with headroom | Read the doc | medium |
| 3 | Load test scripts exist in the repo | `perf/`, `k6/`, `artillery/`, `locustfile.py` | high before a launch, medium otherwise |
| 4 | Scenarios mirror the real traffic mix and think time | Compare script with access-log distribution | medium |
| 5 | Test data is varied, synthetic and resettable | Read seed scripts | medium |
| 6 | No production personal data in the test environment | Inspect data source | critical |
| 7 | The test environment is production-like and differences are documented | Compare configs | high |
| 8 | Tests never target production without recorded approval | Script base URLs, CI config | critical |
| 9 | Tests never call real third-party services | grep hostnames, stubs | high |
| 10 | Pass/fail thresholds are in code (p95/p99, error rate) | Script options | high |
| 11 | Open (arrival-rate) model is used when a rate is the goal | Executor config | medium |
| 12 | Smoke, load, stress, spike and soak have each run at least once before launch | Results history | high |
| 13 | A stop condition / kill switch is defined | Script options, runbook | medium |
| 14 | A smoke load test runs in CI | CI workflow file | medium |
| 15 | Heavier tests are scheduled and results are stored | Scheduler, artifacts | low |
| 16 | The first bottleneck is identified and documented | Results report | high |
| 17 | N+1 queries checked on list endpoints | Traces/ORM logs | high |
| 18 | Pool size x instances is below database `max_connections` | App config, DB settings | high |
| 19 | Heavy work (reports, PDFs, e-mails) runs in background jobs | Code review | medium |
| 20 | Capacity statement exists with the next scale step | Docs | medium |
| 21 | Tests are repeated after major changes | Results dates vs release history | low |
| 22 | The generator is not saturated and runs from outside the target host | Generator metrics | medium |

## Plan: what this department delivers
- **foundation:** traffic estimate and goals; thresholds table; a k6 smoke script for the critical endpoints; test environment decision.
- **mvp:** load and stress tests with realistic data; bottleneck report and fixes; smoke load test in CI; capacity statement.
- **growth:** scheduled nightly/weekly load tests, soak test before big events, regression baselines, per-tenant noisy-neighbour tests, capacity forecast tied to business growth.

Decisions the user usually has to make: target peak users and growth horizon; acceptable p95/p99 per endpoint; budget for a production-like environment (a scaled copy vs a smaller one with scale factor); tool (recommend k6); who approves production tests.

Dependencies: `observabilidade` (SLO targets, dashboards, traces), `modelar-banco` (indexes, queries), `backend` skills (N+1, pagination, jobs), `devops`/CI (pipeline, environments), `seguranca-conformidade` (test data without personal data).
