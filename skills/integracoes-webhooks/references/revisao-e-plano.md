# Integrations and Webhooks — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Every outbound call has a connect and total timeout | grep HTTP client usage; read client config | high |
| 2 | Retries only on transient errors, capped, with jitter | Read retry code | high |
| 3 | Retried POSTs carry an idempotency key | Read adapter for money/message operations | high |
| 4 | No stacked retries across layers | Compare client, adapter and job retry settings | medium |
| 5 | Circuit breaker or equivalent fail-fast per provider | Read adapter; find breaker/limiter | medium |
| 6 | Per-provider concurrency limit (bulkhead) | Read pool/limiter config | medium |
| 7 | No partner call inside an open DB transaction | Read transaction blocks | high |
| 8 | Webhook route verifies the signature on the raw body | Read the route and raw-body middleware | critical |
| 9 | Constant-time comparison is used | grep for `===` on signatures vs `timingSafeEqual` | high |
| 10 | Timestamp tolerance enforced (not zero, not disabled) | Read verification code | high |
| 11 | Verification accepts multiple active secrets | Read verification and config | medium |
| 12 | Webhook returns 2xx quickly and processes async | Read the handler and queue use | high |
| 13 | Events are stored with a unique provider/event id constraint | Read schema | high |
| 14 | Processing is idempotent and tolerant of reordering | Read the handler; replay an event in a test | high |
| 15 | Failed events have status, attempts and an alert | Read schema and alerting | medium |
| 16 | A replay mechanism exists and is documented | Search tooling and runbooks | medium |
| 17 | A reconciliation job compares with the provider | Search scheduled jobs | medium |
| 18 | Secrets are not in code, logs or the repo | grep keys; read logger redaction | critical |
| 19 | Rotation procedure is documented and tested | Read registry/runbook | medium |
| 20 | User-supplied URLs are protected against SSRF | Read the outbound URL validation | critical |
| 21 | Raw payloads have bounded retention and encryption | Read schema and purge job | medium |
| 22 | Integrations registry exists and is current | Read `docs/integrations.md` or table | medium |
| 23 | Sandbox/fixtures and contract tests exist in CI | Read CI and test dirs | medium |
| 24 | Failure-mode tests exist (timeout, 429, duplicate, bad signature) | Read tests | medium |
| 25 | Own outbound webhooks are signed, retried and have delivery logs | Read sender code | high |
| 26 | Webhook route is HTTPS only, exempt from CSRF and cookies | Read route config | medium |
| 27 | Personal/health data sent to partners is justified and listed | Read registry data-flow column | high |

Findings follow the contract severity scale: critical, high, medium, low, each with evidence.

## Plan: what this department delivers
- **foundation:** integrations registry; adapter pattern and shared HTTP client (timeouts, retry, redaction); secret handling decision; `webhook_events` table; raw-body signature verification helper; SSRF guard.
- **mvp:** adapters for each launch integration with sandbox config and contract tests; webhook receivers with ack-then-process; idempotent handlers; alerts on failed events and open breakers; replay command.
- **growth:** reconciliation jobs; circuit breaker dashboards; customer-facing outbound webhooks with delivery logs; rotation automation; fallback providers for critical paths (for example a second SMS or e-mail provider); provider cost tracking.

Decisions the user usually must make: which providers and sandboxes; buy vs build for payments and messaging; behavior when a provider is down (queue and retry, degrade, block); retention of raw events; whether customers need outbound webhooks; who owns each integration.

Depends on: `jobs-filas` (async processing, retries, outbox), `api-design` (idempotency and error conventions), `modelar-banco` (event tables, tenant mapping), security departments (secrets management, data sharing review), `seguranca-conformidade` (processor agreements with providers for personal and health data), observability.
