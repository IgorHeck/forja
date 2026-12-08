---
name: testes-carga
description: "Plans, writes and audits load and performance tests, covering goals derived from expected traffic, test types (smoke, load, stress, spike, soak, breakpoint), tool choice (k6, Artillery, Locust), realistic scenarios and data, safe environments (never production without approval), pass/fail thresholds on p95/p99 latency and error rate, bottleneck hunting (database, N+1, connection pool), capacity planning and a smoke load test in CI. Use when asking whether the system will handle N users, before a launch or a campaign, or when the app is slow under load. Triggers: \"teste de carga\", \"teste de stress\", \"k6\", \"quantos usuários aguenta\", \"performance\", \"gargalo\", \"capacity planning\", \"load test\", \"p95\", \"lentidão\". Not for: monitoring in production (observabilidade), unit/e2e tests (qualidade), SQL tuning details (modelar-banco)."
license: MIT
metadata:
  department: infra-operacao
  argument-hint: "[review|plan] <system, repo path or product description>"
  forja-version: "0.1.0"
---

# Load and Performance Testing

This department answers one question with evidence: how much load can the system take while still meeting its latency and error targets, what breaks first, and how much headroom exists for the next growth step. It turns performance from opinion into pass/fail checks that run repeatedly.

## When to use
- Before a launch, a campaign, a big customer onboarding or a seasonal peak.
- The system is slow or failing under real load and the cause is unknown.
- Defining capacity: how many app instances, database size, pool sizes.
- Adding a performance regression gate to CI.

**Not for:** production monitoring and SLO alerts (`observabilidade`); functional or e2e tests (`qualidade`); query and index design (`modelar-banco`); incident response (`incidentes`).

## Modes
- **build** — writes the test scripts, test data, thresholds and CI job, runs the tests in a safe environment and reports capacity and bottlenecks.
- **review** — audits performance-testing practice and the system's readiness for load; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of performance for a new project; output follows the Department Plan in the same contract

If invoked without a mode: existing system + "check/audit" means review; a product description + "plan" means plan; otherwise build. Read the Project Profile first.

## Core principles
1. **Start from a goal, not a tool.** Without a target (users, requests per second, p95) a test result means nothing.
2. **Model arrival rate, not just users.** Real traffic arrives regardless of how slow you are; closed models hide overload.
3. **Realism decides validity.** Same architecture, data volume, indexes and caches as production, or the answer is fiction.
4. **Pass/fail beats charts.** Thresholds turn a test into a gate that can run unattended.
5. **Find the first bottleneck, fix it, test again.** Capacity is the point where the first resource saturates; the next one is hiding behind it.

## Workflow (build)
1. Read the Project Profile and metrics. Estimate expected traffic: peak concurrent users, peak requests per second, ratio of reads to writes, growth in 12 months. Result: `docs/performance/goals.md` with target RPS and headroom factor.
2. Define targets from the SLO (see `observabilidade`) or propose them: p95 and p99 latency per critical endpoint, maximum error rate, throughput. Result: thresholds table.
3. Choose the tool (Rules, Tools) and the environment (Rules, Environment). Result: decision recorded; environment approved.
4. Build realistic scenarios from real user journeys and production traffic mix; prepare data. Result: scripts in `perf/` and a seed procedure.
5. Run a smoke test (1-5 virtual users, 1 minute) to validate the script. Result: zero script errors.
6. Run an average-load test at the expected peak for 10-30 minutes, then stress, spike and (before launch) soak tests. Result: a results table per run, saved.
7. Watch the system while running: application metrics, database, pool, CPU, memory, queue depth. Result: the first saturated resource is named.
8. Fix the biggest bottleneck, rerun the same test, compare. Result: before/after numbers.
9. Compute capacity and headroom; write the findings. Result: capacity statement ("N RPS at p95 < X ms on this size; first bottleneck: Y; scale by Z").
10. Add a smoke load test with thresholds to CI and schedule heavier tests. Result: pipeline job that fails when thresholds fail.

## Rules

### Goals and capacity
1. Derive goals from numbers: expected peak concurrent users (or sessions) times requests per user per minute gives requests per second; multiply by 2-3 as headroom for the "must hold" target. If there is no data, assume an explicit number and write it down.
2. Express targets per endpoint class, not one global number: for example reads p95 < 300 ms, writes p95 < 800 ms, error rate under 1%. Use p95 and p99; never judge by average.
3. Use Little's law for sanity checks: concurrent requests in flight is roughly arrival rate times mean response time; use it to size pools and instances.
4. Capacity planning: find the load where thresholds break, take the load that is comfortably below it (target no more than 60-70% of the breaking point in steady state), and note the next scale step (instances, database size, read replica) and when growth will reach it.
5. Re-run capacity tests after major releases, schema changes, infrastructure changes and before known peaks; record results in the repo.

### Test types
6. Use these types and keep shapes simple (ramp up, hold, ramp down): smoke (minimal load, seconds to minutes, validates script and basic health), average-load (expected normal peak, 5-60 minutes), stress (above expected, 5-60 minutes, shows degradation and recovery), spike (sudden huge jump for a few minutes), soak (average load for hours, finds leaks, pool and disk exhaustion), breakpoint (ramp until failure, run rarely).
7. Do not use rollercoaster load patterns: they waste resources and make causes hard to isolate.
8. Test recovery as well: after a stress or spike, check that latency and errors return to normal without a restart.

### Tools
9. Default to k6 (JavaScript/TypeScript scripts, fits the team stack, thresholds, CI-friendly, Grafana integration). Use Artillery when YAML scenarios or Playwright-based browser flows suit the team; use Locust when the scenario logic is easier in Python. All three can fail the process with a non-zero exit when thresholds fail.
10. One k6 instance usually handles tens of thousands of VUs; raise OS connection and file limits, keep generator CPU below about 80% and memory below 90%, and never run the generator on the machine under test. Distinguish errors caused by the generator (too many open files) from those of the system.
11. Use an open model (arrival-rate executors in k6: `constant-arrival-rate`, `ramping-arrival-rate`) when the goal is a request rate, because closed-model load drops as the system slows and hides the problem (coordinated omission). Use VU-based loops for "N users each doing their thing" questions.
12. Keep scripts in the repo, parameterised by environment variables (base URL, credentials, duration) and reviewed like code.

### Environment and safety
13. Test against a production-like environment (same instance types or a documented scale factor, same database engine and version, representative data volume, same caches and CDN behaviour). Document differences and scale results accordingly.
14. Never run stress, spike or soak tests against production without explicit written approval from the owner: show the plan (what, when, load level, kill switch, who is watching) and get confirmation. Light synthetic smoke checks with minimal load are the only production tests that need no special approval, and they must not write real data.
15. Never point a load test at third-party services (payment gateways, SMS, e-mail, government APIs, Betha or other vendors); stub or mock them or use their sandbox with the vendor's permission. A mistaken test can send real messages or look like a DDoS.
16. Use synthetic or anonymised data only; never copy production personal data (patients, CPF) into a test environment. Mark test tenants/users so they are filterable.
17. Define a stop condition and a kill switch before starting: abort when error rate or latency passes a hard limit (k6 `abortOnFail`), and tell whoever is on call.
18. Isolate test data between runs: reset or recreate the dataset so repeated runs are comparable and the data volume does not drift.

### Scenarios and data
19. Build scenarios from production traffic: take the real mix of endpoints from access logs or metrics (for example 70% reads, 20% searches, 10% writes), the think time between actions, and the login/session flow.
20. Use parameterised data: many different users, tenants and records, so caches and indexes behave as in reality. Hitting one record repeatedly gives a fantasy result.
21. Include the heavy requests that exist in reality: reports, exports, file uploads, search, and background jobs running at the same time as user traffic.
22. Handle authentication realistically: obtain tokens in setup, reuse them with realistic expiry, avoid logging in on every iteration unless login is the thing tested.
23. Write checks that tolerate failure (guard against missing bodies) so an overloaded system does not crash the script; decide in advance what error rate is acceptable.
24. Tag requests by endpoint name so thresholds and results are per endpoint and URL cardinality stays small.

### Thresholds and gates
25. Define thresholds as pass/fail in code. k6 example: `http_req_failed: ['rate<0.01']`, `http_req_duration: ['p(95)<500','p(99)<1500']`, per-tag thresholds for critical endpoints; Artillery `ensure` plugin with `http.response_time.p95` and `p99`; Locust exit code set in the `quitting` listener.
26. Add `abortOnFail` (with a short `delayAbortEval`) only for safety limits, since it consumes resources and distorts comparisons.
27. Run each gating test at least twice before trusting a failure; treat early CI gates as warnings, tune them, then enforce.
28. Compare against the previous run's baseline and fail on a regression above a percentage (for example p95 worse than 20%), not only against absolute limits.

### Finding the bottleneck
29. Use the USE method (utilization, saturation, errors) on each resource while the test runs: CPU, memory, network, disk I/O, database connections, pool queue, worker threads, queue depth; the first one saturated is the bottleneck.
30. Look at the database first: slow queries (`pg_stat_statements`), missing indexes (sequential scans on big tables), lock waits, and the number of queries per request.
31. Detect N+1 queries: count queries per request in the traces or ORM logs; a request that runs one query per row of a list is the classic fix target (eager loading, a join, or batching, for example Prisma `include` or `findMany` with `in`).
32. Check connection pools: the application pool size times the number of instances must be below the database `max_connections` with room for migrations and admin; use a pooler (PgBouncer, managed proxy) for many short connections; watch pool wait time; set pool timeouts so overload fails fast instead of hanging.
33. Check unbounded work: pagination missing, large payloads, synchronous heavy tasks (reports, PDFs, e-mails) that belong in a background queue, and missing caching of expensive reads.
34. Check downstream limits: rate limits and timeouts for third-party APIs, retry storms (retries multiply load), and missing circuit breakers.
35. Use traces and profiles (see `observabilidade`) to locate time inside the request; fix one thing at a time and retest.

### CI
36. Run a smoke load test on every pull request or deploy to staging: 1-5 VUs for 30-60 seconds against the critical endpoints, thresholds on error rate and a generous p95, so it catches broken scripts and gross regressions in minutes.
37. Keep longer load, stress and soak tests out of the per-commit pipeline; schedule them nightly or weekly against a dedicated environment, or run them before each release.
38. Publish results (summary, trend, link to dashboards) as a CI artifact; keep history for baselines.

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

## Anti-patterns
- Testing production first "to be realistic": risk of a real outage. Use a production-like staging and get approval for any production test.
- Average latency as the pass criterion: hides the tail. Use p95/p99.
- One URL hit repeatedly with one user: caches make it look fast. Parameterise data.
- Tuning pools or instances before finding the bottleneck: fix what saturates first.
- Closed-model tests of a rate target: load drops as the system slows. Use arrival-rate executors.
- Load generator on a laptop over Wi-Fi: results measure the laptop. Use a stable runner near the target.
- Running the heavy test in every commit: long pipelines get skipped. Smoke in CI, heavy on schedule.
- Testing against third-party APIs: real cost and abuse risk. Stub them.

## Handoffs
- `observabilidade`: SLOs become thresholds; dashboards and traces locate the bottleneck.
- `modelar-banco`: missing indexes, slow queries, partitioning.
- `incidentes`: a test that causes an outage is an incident; kill-switch and notification rules apply.
- `backup-recuperacao`: restore tests can reuse the staging environment.
- See `references/k6-starter.md` for a k6 script, CI job and result table.

## Sources
- [Grafana k6, Test types](https://grafana.com/docs/k6/latest/testing-guides/test-types/) — smoke, average-load, stress, soak, spike, breakpoint; simple shapes.
- [Grafana k6, Thresholds](https://grafana.com/docs/k6/latest/using-k6/thresholds/) — pass/fail syntax, `abortOnFail`, per-tag thresholds, exit code.
- [Grafana k6, Open and closed models](https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/) — arrival-rate executors and coordinated omission.
- [Grafana k6, Automated performance testing](https://grafana.com/docs/k6/latest/testing-guides/automated-performance-testing/) — smoke tests in CI, scheduling, avoiding flakiness, careful production testing.
- [Grafana k6, Running large tests](https://grafana.com/docs/k6/latest/testing-guides/running-large-tests/) — generator sizing, OS limits, generator vs system errors.
- [Artillery, ensure plugin](https://www.artillery.io/docs/reference/extensions/ensure) — p95/p99 thresholds, non-zero exit on failure.
- [Locust, Running without the web UI](https://docs.locust.io/en/stable/running-without-web-ui.html) — headless flags, exit codes, failing on stats, CI example.
- [Brendan Gregg, The USE Method](https://www.brendangregg.com/usemethod.html) — finding resource bottlenecks.
- [Google SRE Book, Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/) — latency, saturation and percentile thinking.
