---
name: observabilidade
description: "Designs and audits observability for a web system, covering structured JSON logs (request id, tenant id, no personal data), metrics and traces with OpenTelemetry, golden signals / RED / USE, SLIs, SLOs and error budgets, symptom-based actionable alerts with runbooks, per-service dashboards, error tracking (Sentry-like), uptime checks and LGPD-aligned log retention. Use when adding logging, monitoring, alerts or dashboards, defining SLOs, or auditing why incidents are found by customers first. Triggers: \"observabilidade\", \"logs estruturados\", \"monitoramento\", \"alertas\", \"métricas\", \"tracing\", \"OpenTelemetry\", \"SLO\", \"dashboard\", \"Sentry\", \"uptime\", \"monitor my app\", \"add logging\". Not for: responding to an incident (incidentes), load tests (testes-carga), backups (backup-recuperacao)."
license: MIT
metadata:
  department: infra-operacao
  argument-hint: "[review|plan] <service, repo path or product description>"
  forja-version: "0.1.0"
---

# Observability

This department makes the system explain itself in production: logs, metrics, traces and alerts that let a small team learn about a problem before customers do, find the cause in minutes, and prove (with SLOs) whether the service is reliable enough. It guarantees that nothing sensitive leaks into telemetry and that every page a human receives is actionable.

## When to use
- Adding or fixing logging, metrics, tracing, dashboards, alerts or error tracking.
- Defining SLIs/SLOs and error budgets, or deciding what to page on.
- Customers report outages before the team notices; alerts are noisy; nobody can trace a request across services.
- Deciding how long to keep logs and how to keep personal data out of them.

**Not for:** handling an active incident or postmortems (`incidentes`); load/performance testing (`testes-carga`); backup monitoring policy beyond the alert itself (`backup-recuperacao`); audit trails that are business records (`seguranca-conformidade`).

## Modes
- **build** — implements logging, OpenTelemetry instrumentation, dashboards, SLOs, alert rules, runbook stubs, uptime checks and error tracking, then summarises what exists and what is still blind.
- **review** — audits observability in an existing system; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of observability for a new project; output follows the Department Plan in the same contract

If invoked without a mode: existing code + "check/audit" means review; a product description + "plan/what do I need" means plan; otherwise build. Read the Project Profile first and do not re-ask what it answers.

## Core principles
1. **Alert on symptoms, debug with causes.** Users feel errors and slowness, not CPU. Page on what users see; keep cause-level signals for dashboards and debugging.
2. **Every page needs a human decision.** If the response is always the same routine, automate it; if nobody can act, it is not an alert.
3. **Three signals, one correlation key.** Logs, metrics and traces are only useful together: a trace id in every log line joins them.
4. **Telemetry is a data store with a privacy burden.** Anything logged is processed personal data under LGPD; the safest value is the one never collected.
5. **Reliability is a number agreed with the business.** An SLO and its error budget turn "is it stable enough?" and "may we ship?" into data.

## Workflow (build)
1. Read the Project Profile. List services, entrypoints (HTTP, queue consumers, cron jobs) and where it runs. Result: a list of what to instrument.
2. Define 2-4 SLIs per user-facing service (availability and latency at minimum) and an SLO for each. Result: `docs/slo.md` with target, window, measurement point.
3. Add structured logging with a request-scoped context (see Rules, Logs). Result: every entrypoint logs one JSON line per request with ids and no personal data.
4. Add OpenTelemetry SDK + auto-instrumentation for HTTP, database and outbound calls; export via OTLP to a Collector. Result: a trace shows one request across web, API, DB and queue.
5. Expose RED metrics per service and USE metrics per resource (database, queue, workers). Result: dashboard per service.
6. Write alerts from the SLO (burn rate) plus a few symptom alerts; each has a runbook link. Result: alert rules in code with `runbook_url`.
7. Add error tracking and uptime checks from outside your infrastructure. Result: a deliberately thrown test error appears with release and request id; a synthetic check pages when the health URL fails.
8. Set retention per signal and verify scrubbing. Result: documented retention table; a test proves a fake CPF/e-mail is redacted.
9. Fire every alert once in staging (or silence-and-test) and fix the runbook gaps found. Result: each alert has been seen firing.

## Rules

### Logs
1. Always write logs as one JSON object per line to stdout; let the platform ship them. Never write log files from the app or parse free text.
2. Use a fixed schema: `timestamp` (UTC, ISO 8601), `level`, `message`, `service`, `env`, `version`, `request_id`, `trace_id`, `span_id`, `tenant_id`, `user_id` (internal opaque id), plus event-specific fields.
3. Generate `request_id` at the edge (or accept a validated inbound `X-Request-Id`), return it in the response header and attach it to every log line, job and outbound call.
4. Never log secrets (tokens, passwords, API keys, session cookies, `Authorization`) or personal data (CPF, e-mail, phone, address, health data, request bodies of clinical or financial forms). Log opaque ids instead; for a person-level question, look the id up in the database.
5. Redact centrally: configure the logger's redact paths (for example pino `redact`) and add a Collector or log-pipeline scrubbing step as a second layer. Never rely on developers remembering.
6. Use levels consistently: `error` = a request or job failed and someone may need to act; `warn` = degraded but handled (retry, fallback); `info` = business-meaningful events (one per request, job start/end); `debug` = off in production by default, switchable per tenant for a limited time. OpenTelemetry maps these to severity number ranges (TRACE 1-4, DEBUG 5-8, INFO 9-12, WARN 13-16, ERROR 17-20, FATAL 21-24).
7. Log errors once, at the boundary that handles them, with the stack trace; do not log and rethrow at every layer.
8. Keep logs out of the hot path: asynchronous output, no per-row logging inside loops, sample high-volume `info` events.

### Metrics
9. Instrument every service with the four golden signals: latency (success and failure separately), traffic, errors (including wrong content with HTTP 200), saturation.
10. Use RED (rate, errors, duration) for request-driven services and USE (utilization, saturation, errors) for resources such as CPU, DB connections, queues and disks; use both.
11. Record latency as histograms and read p50/p95/p99, never averages alone; averages hide the tail.
12. Keep metric label cardinality bounded: labels are route template, method, status class, tenant tier. Never put `user_id`, `request_id`, raw URLs or e-mails in metric labels (use traces/logs for that); unbounded labels blow up cost.
13. Add business metrics that detect silent failure: jobs processed, e-mails sent, payments confirmed, appointments created per hour.

### Traces
14. Use OpenTelemetry (SDK + OTLP exporter + Collector) so the backend can be swapped; do not couple code to a vendor SDK.
15. Propagate W3C Trace Context on every inbound and outbound call, including queue messages; set `trace_id`/`span_id` on log records so a log line opens its trace.
16. Name spans by route template or operation, not by raw URL; follow OpenTelemetry semantic conventions for attribute names.
17. Sample when volume justifies it (roughly 1,000+ traces/s): keep 100% of errors and slow traces with tail sampling at the Collector, a small percentage of the rest. Below that volume, keep everything.
18. Review what auto-instrumentation records: database statements and HTTP URLs can contain personal data. Disable statement capture or sanitise it, and scrub in the Collector (attribute, filter, redaction or transform processors). Hashing small-domain ids (such as numeric ids) is reversible and is not anonymisation.

### SLIs, SLOs and error budgets
19. Start from what users care about: for a serving system, availability and latency; for a pipeline, freshness and throughput; for storage, durability.
20. Express an SLI as good events / valid events over a window (for example, requests with status < 500 and latency < 500 ms / all requests), measured at the load balancer or server edge.
21. Set a first SLO loose and tighten later (for example 99.5% over 30 days for an early SaaS); never promise 100% or derive the target only from current performance. Agree it with the product owner.
22. The error budget is 1 minus the SLO (99.9% over 30 days is about 43 minutes of full outage). When the budget is spent, prioritise reliability work over features until it recovers.
23. A public SLA must be looser than the internal SLO, and exists only if a contract attaches consequences to it.

### Alerts
24. Page on SLO burn rate with two windows (long and short), for example: burn rate 14.4 over 1 h AND 5 min = page (2% of a 30-day budget); burn rate 6 over 6 h AND 30 min = page (5%); burn rate 1 over 3 days AND 6 h = ticket (10%).
25. Add a few direct symptom alerts that SLOs miss: health check failing from outside, error tracker new-issue spike, queue age above limit, certificate or domain expiring in under 14 days (ticket), disk full in under 48 h (ticket), backup job failed (see `backup-recuperacao`).
26. Every alert carries: a descriptive title, the metric and threshold, why it matters, severity, owner, dashboard link and `runbook_url`. No runbook, no alert.
27. Use three priorities: page now (24/7, user-visible and urgent), act within the working day (ticket), and notification only (no human). A good deploy is a notification, never a page.
28. Alert on "no data" for critical signals so a dead exporter is not read as a healthy system.
29. Review alert quality monthly: any alert that fired without action, or fired twice for one cause, is tuned or deleted. Target at most a few pages per on-call shift.

### Dashboards, error tracking, uptime
30. Build one dashboard per service with the golden signals at the top, then dependencies (DB, queue, third-party APIs), then deploy markers; add one overview dashboard showing SLO status and error budget.
31. Use an error tracker (Sentry or equivalent) on backend and frontend: upload source maps, tag `release` and `environment`, attach `request_id`, group by fingerprint and route new issues to an owner.
32. Configure error tracking privacy: disable sending default personal data, strip request bodies, cookies and headers before send (SDK `beforeSend` hook or equivalent) and enable server-side scrubbing as a second layer.
33. Run uptime checks from outside your own network and region against a path that exercises the app and the database (not only a static 200); two or more locations, interval 1 min for critical paths, alert after 2-3 consecutive failures.
34. Keep a status or health endpoint cheap and unauthenticated for load balancers, and a deeper authenticated check for synthetic monitors; never expose dependency details publicly.

### Retention and LGPD
35. Set retention per signal and document it: debug/info app logs 14-30 days, error logs and traces 30-90 days, metrics 13 months at reduced resolution, audit trails per their own legal basis. Shorter is the default; extend only with a stated purpose.
36. Application access logs are a legal case apart: Marco Civil da Internet (Lei 12.965/2014, art. 15) obliges organised, professional, for-profit application providers to keep access logs (date, time and source IP of use) for 6 months, confidential, in a controlled and secure environment. Keep them separated from debug logs and restrict access. Open question: confirm with legal counsel whether and how this applies to the product and whether the regulating decree adds fields.
37. Treat logs as personal data in scope of LGPD (Lei 13.709/2018): purpose, minimisation, access control, deletion after retention (art. 16); include log stores in the data inventory and in subject-request handling.
38. Encrypt telemetry in transit and at rest, restrict access by role, and keep a record of who queries production logs.

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Logs are structured JSON with a fixed schema | Read logger config; run the app and inspect stdout | medium |
| 2 | `request_id` is created at the edge and appears on every log line and response header | Send a request, grep logs for the id | medium |
| 3 | No secrets or personal data in logs | grep logs and code for `console.log`, `req.body`, `Authorization`, CPF/e-mail patterns; check redact config | critical if personal/health data or credentials are found, else high |
| 4 | Central redaction exists (logger + pipeline) | Read redact paths and Collector processors | high |
| 5 | `tenant_id` is on every log line in a multi-tenant system | Inspect sample logs | medium |
| 6 | Golden signals/RED exist per service | List metrics and dashboards | high |
| 7 | Latency uses histograms and percentiles | Check metric types, dashboard queries | medium |
| 8 | Metric labels have bounded cardinality | grep label names for ids, URLs, e-mails | high |
| 9 | Traces cross web, API, DB and queue with trace id in logs | Open one trace; open a log line by trace id | medium |
| 10 | OpenTelemetry (not a vendor-locked SDK) is used | Check dependencies and exporter | low |
| 11 | Trace attributes do not leak personal data (SQL values, URLs, headers) | Inspect a sampled span | high |
| 12 | SLIs/SLOs are defined, written and agreed | Look for `docs/slo.md` or equivalent | high |
| 13 | Alerts page on symptoms or SLO burn rate, not raw CPU | Read alert rules | high |
| 14 | Every alert has an owner, severity and runbook link | Read alert rules for `runbook_url` | high |
| 15 | At least one alert reaches a human out of hours, and was tested | Ask for the last test; check the on-call route | critical if production has none |
| 16 | "No data" alerts exist for critical signals | Read alert rules | medium |
| 17 | Error tracking on backend and frontend with release, environment, source maps | Check SDK init and CI upload | medium |
| 18 | Error tracker scrubs personal data | Read `beforeSend`/scrubbing config | high |
| 19 | External uptime check hits a meaningful path from 2+ locations | Check monitor config | high |
| 20 | Dashboard per service plus SLO overview | List dashboards | medium |
| 21 | Retention is defined per signal and enforced | Read storage/lifecycle config | medium |
| 22 | Access logs are retained per Marco Civil and separated from debug logs | Read retention config | medium |
| 23 | Access to production logs is restricted and audited | Check roles | medium |
| 24 | Alert noise is reviewed (pages per week, unactioned alerts) | Ask for last 30 days of pages | medium |

Evidence rule: a finding needs a path, config line or command output. Findings belonging to other departments (secret handling, audit trail design) are listed as handoffs, not repeated.

## Plan: what this department delivers
- **foundation:** logging schema with request id and redaction; uptime check on the public URL; error tracker on backend and frontend; one alert route to a phone; SLO draft (availability + latency); retention table.
- **mvp:** OpenTelemetry traces and RED metrics for every service; per-service dashboards; burn-rate alerts with runbooks; synthetic check of the critical journey (login, main write); deploy markers; log pipeline scrubbing.
- **growth:** tail sampling, business-metric alerts, SLO review each quarter with error-budget policy, per-tenant debug logging, cost controls on telemetry, status page fed from checks.

Decisions the user usually has to make: managed backend (Grafana Cloud, Datadog, Sentry, Better Stack) vs self-hosted (Prometheus + Loki + Tempo + Grafana) — recommend managed while the team is small; the first SLO targets; who is on call and how they are reached; log retention periods with legal.

Dependencies: `incidentes` (alert routing, severities, runbook format), `seguranca-conformidade` (what counts as personal data, access control), `backup-recuperacao` (backup job alerts), `testes-carga` (SLO thresholds reused as pass/fail), `devops`/CI (release markers, source map upload).

## Anti-patterns
- Logging `console.log(req.body)` "just for now": personal data in logs forever. Use ids and redaction.
- Paging on CPU > 80%: cause, not symptom. Alert on latency/error burn, keep CPU on the dashboard.
- One giant dashboard with 60 panels: nobody reads it. One per service, golden signals first.
- Alerts without a runbook: the on-call guesses at 3 a.m. Write the runbook before enabling the page.
- Averages as the only latency metric: hides the slow 5%. Use p95/p99.
- `user_id` as a metric label: millions of series and a large bill. Put it in logs/traces.
- Monitoring only from inside the cluster: it stays green when the DNS or load balancer is down. Add an external check.
- Keeping all logs forever "in case": cost and LGPD exposure. Set retention.

## Handoffs
- `incidentes`: severity definitions and on-call route consume the alert priorities; runbooks link back to dashboards.
- `seguranca-conformidade`: classification of personal data and secret scanning; audit trail design.
- `testes-carga`: reuses the SLO as pass/fail thresholds and the dashboards to find bottlenecks.
- `backup-recuperacao`: backup job success/age alert.
- `brasil` skills (LGPD): retention and subject-request handling for log stores.
- See `references/templates.md` for the log schema, alert definition and runbook template.

## Sources
- [Google SRE Book, Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/) — four golden signals, symptoms vs causes, every page actionable, black-box vs white-box.
- [Google SRE Book, Service Level Objectives](https://sre.google/sre-book/service-level-objectives/) — SLI/SLO/SLA, percentiles, error budgets, setting targets.
- [Google SRE Workbook, Alerting on SLOs](https://sre.google/workbook/alerting-on-slos/) — multiwindow multi-burn-rate alerts and example thresholds.
- [OpenTelemetry, Signals](https://opentelemetry.io/docs/concepts/signals/) — traces, metrics, logs.
- [OpenTelemetry, Logs data model](https://opentelemetry.io/docs/specs/otel/logs/data-model/) — trace/span id on logs, severity number ranges.
- [OpenTelemetry, Sampling](https://opentelemetry.io/docs/concepts/sampling/) — when to sample and trade-offs.
- [OpenTelemetry, Handling sensitive data](https://opentelemetry.io/docs/security/handling-sensitive-data/) — minimisation, Collector scrubbing processors, hashing caveat.
- [Grafana, The RED Method](https://grafana.com/blog/the-red-method-how-to-instrument-your-services/) — RED for services, USE for infrastructure.
- [Brendan Gregg, The USE Method](https://www.brendangregg.com/usemethod.html) — utilization, saturation, errors per resource.
- [PagerDuty, Alerting Principles](https://docs.pagerduty.com/ops-guides/incident-response-guide/alerting-principles) — alert priorities, required alert content, testing alerts.
- [Sentry, Data scrubbing](https://docs.sentry.io/security-legal-pii/scrubbing/) — server-side scrubbing on by default; SDK-side controls are in the SDK docs.
- [Lei 12.965/2014 (Marco Civil), art. 15](https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2014/lei/l12965.htm) — 6-month retention of application access logs.
- [Lei 13.709/2018 (LGPD), arts. 15-16, 46](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) — end of processing, deletion, security measures.
