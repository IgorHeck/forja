# Observability — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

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
