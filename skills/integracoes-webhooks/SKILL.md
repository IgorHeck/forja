---
name: integracoes-webhooks
description: "Designs and audits integrations with external systems - outbound HTTP calls with timeouts, retries, backoff and circuit breakers; inbound webhooks with HMAC signature verification over the raw body, timestamp tolerance and replay protection, fast 2xx then async processing, idempotency by event id, ordering, logging and replay of failed events, secret rotation, contract tests and sandboxes, and an integrations registry; also sending your own webhooks. Use when connecting payment gateways, WhatsApp, e-mail, fiscal/ERP, lab or government APIs. Triggers: integração com API externa, webhook, assinatura HMAC, retry, circuit breaker, timeout, idempotência de evento, reprocessar evento, gateway de pagamento, third-party API, webhook signature, replay attack, sandbox. Not for - your own API design (api-design), queue mechanics (jobs-filas), file uploads (upload-arquivos)."
license: MIT
metadata:
  department: backend-integracoes
  argument-hint: "[review|plan] <integration, provider or webhook endpoint>"
  forja-version: "0.1.0"
---

# Integrations and Webhooks

This department owns every boundary where your system talks to someone else's: calls you make, events they push to you, and events you push to your customers. The outcome it guarantees is that an outage, duplicate, replay, forgery or slow response on the other side degrades your system gracefully instead of corrupting data or taking you down, and that every integration is documented, observable and replaceable.

## When to use
- Calling a third-party API (payments, WhatsApp/SMS, e-mail, invoicing/NF-e, ERP, lab, government services).
- Receiving webhooks or callbacks from a provider.
- Sending webhooks to customers or partners.
- Reviewing timeouts, retries, secrets and failure handling of any integration.

**Not for:** the shape of your own public API (`api-design`); queue and cron mechanics (`jobs-filas`, which this skill relies on); file transfer pipelines (`upload-arquivos`); credential storage in infrastructure (secret management in infra/security departments).

## Modes
- **build** — implements the client wrapper, webhook receiver, event store, replay tooling and the registry entry for an integration.
- **review** — audits integrations in an existing system; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of integrations for a new project; output follows the Department Plan in the same contract

If no mode is given: existing code plus "check/audit" means review; something to build plus "plan" means plan; otherwise build. Read the Project Profile first.

## Core principles
1. **The network is unreliable and partners are slower than you think.** Every outbound call has a timeout, a retry budget and a failure path.
2. **Never trust an inbound request until its signature is verified**, on the exact bytes received.
3. **Acknowledge fast, process later.** Store the event, answer 2xx, work asynchronously.
4. **Events arrive twice, late and out of order.** Deduplicate by event id; reconcile by fetching current state when order matters.
5. **Isolate the partner.** One adapter per provider, mapped to your own domain model, so a provider change or outage stays contained.
6. **Everything is replayable.** Persist raw events and outcomes so failures can be inspected and reprocessed without asking the partner.

## Workflow (build)
1. Create or update the registry entry for the provider (Rules: Integrations registry). Result: owner, endpoints, auth, limits, sandbox, contacts recorded.
2. Read the provider's docs on auth, rate limits, idempotency support, error semantics, webhook signing and retry schedule. Result: notes in the registry.
3. Write the adapter (client) behind an interface: typed methods, timeouts, retry policy, error mapping, redaction of secrets in logs. Result: unit tests with a fake server.
4. For inbound webhooks, build the receiver: raw body capture, signature and timestamp check, event store insert, 2xx, enqueue. Result: a forged request is rejected with 400/401 and nothing is stored as valid.
5. Build the processor: idempotent by event id, tolerant of ordering, with status per event. Result: delivering the same event twice changes data once.
6. Add observability and replay: dashboards, alerts, a command or admin action to replay events. Result: runbook.
7. Add contract tests against the sandbox or recorded fixtures. Result: CI job.
8. Plan secret rotation and test it once. Result: dual-secret verification works.

## Rules

### Outbound calls
1. Set a connect timeout (1-3 s) and a total request timeout on every call; never rely on defaults, which are often infinite. Choose the total from the provider's observed p99 plus margin (typically 5-15 s; longer only with documented reason). Node `fetch` needs `AbortSignal.timeout(ms)`; axios needs `timeout`.
2. Retry only idempotent operations, and non-idempotent ones only when the provider supports an idempotency key; send the same key on every attempt of the same operation. Reads are safe to retry.
3. Retry transient failures only: network errors, timeouts, `408`, `429` (honour `Retry-After`), `500`, `502`, `503`, `504`. Never retry other `4xx`.
4. Use exponential backoff with jitter and a cap: up to 3 attempts inline (for example 200 ms, 400 ms, 800 ms with random jitter) for user-facing flows; longer schedules belong to background jobs (`jobs-filas`).
5. Limit retries across layers: retry in one place only (the adapter or the job), because attempts multiply across stacked layers. Add a retry budget (for example a token bucket allowing retries up to about 10% of calls) so a failing partner does not receive a retry storm.
6. Put a circuit breaker around each provider: open after a failure threshold within a window (for example 50% failures over 20 calls, or 5 consecutive), fail fast while open, probe with a few requests in half-open, and close after successes. While open, return a fallback (queue the work, degrade the feature) rather than an error where possible. Retries must stop when the breaker opens.
7. Use a bulkhead: a separate connection pool or concurrency limit per provider, so one slow partner cannot exhaust all your workers.
8. Respect provider rate limits with a client-side limiter, and treat `429` as a signal to slow down.
9. Never call a partner synchronously inside a database transaction or while holding a lock; do it after commit or from a job.
10. Never follow redirects with credentials; and if a URL comes from user input (customer-configured webhook target), defend against SSRF: resolve the host, reject private, loopback, link-local and metadata addresses (for example `169.254.169.254`), pin the connection to the validated IP, and disable redirects.
11. Keep secrets (API keys, client secrets) in the secret manager or environment, never in code or logs; redact `Authorization` headers and sensitive bodies in logs; rotate on a schedule.
12. Map provider errors to your own error types; never pass raw provider messages or stack traces to end users.
13. Store the provider's request/correlation id with each call so support can quote it.

### Inbound webhooks: verify
14. Expose one route per provider (`POST /webhooks/<provider>`), HTTPS only, exempt from CSRF and session auth, protected by signature instead.
15. Verify the signature on the raw request body bytes, before parsing and before any processing; frameworks that re-serialize JSON break verification, so configure raw-body capture for that route.
16. For HMAC-SHA256 schemes, recompute the signature over exactly what the provider documents (for example timestamp + `.` + body) with the endpoint secret and compare with a constant-time function (`crypto.timingSafeEqual`), after checking the lengths match.
17. Reject requests whose timestamp is outside a tolerance window (default 5 minutes) to stop replay of captured requests; never set the tolerance to zero or disable the check; keep server clocks on NTP.
18. Accept multiple signatures in one header (providers send several during secret rotation) and pass if any valid one matches; ignore unknown signature schemes and unknown header entries instead of failing.
19. If the provider offers IP ranges, allowlist them as an extra layer, never as the only check.
20. On a failed signature return `400` or `401` with no detail, log the attempt (without the body) and alert on spikes. For providers without signatures, use a long random secret in the URL path or header plus IP allowlist, and verify by fetching the event from the provider's API before acting.
21. Limit body size (for example 1 MB) and parse defensively; unknown event types are acknowledged and ignored, never errors.

### Inbound webhooks: acknowledge and process
22. Persist the verified event in a `webhook_events` table (provider, event id, type, raw body, received_at, status, attempts, last_error) with a unique `(provider, event_id)` constraint, then enqueue processing and return `2xx` immediately; return before any slow work, since providers time out and then retry.
23. Respond `2xx` when the event is stored, even if it is a duplicate; respond `5xx` only when you failed to store it, so the provider retries. Never return `3xx`; providers treat redirects as failures.
24. Deduplicate by the provider's event id with the unique constraint; when two distinct events describe the same object, deduplicate on object id plus type in the handler as well.
25. Do not assume order. Use the event's version, sequence or created time only as a hint; when order matters, fetch the current object from the provider API and reconcile to that state, or ignore events older than the stored version.
26. Make handlers idempotent and resumable: status per event (`received`, `processing`, `processed`, `failed`, `ignored`), an attempt counter, and retries via the queue with backoff; after the limit, mark `failed` and alert.
27. Handle tenant resolution explicitly (account id or metadata in the event to tenant) and set the tenant context before touching data; an event for an unknown account is stored as `ignored` with a reason.
28. Keep raw bodies for a bounded retention (for example 30-90 days), encrypted if they contain personal or health data, then purge them.

### Logging, replay, reconciliation
29. Log per event: provider, event id, type, tenant, outcome and duration, with the request id; never log secrets or full bodies containing personal data.
30. Build a replay tool: re-run `failed` or selected events from the stored raw payload through the same handler. Bulk replay of events that move money or message customers must show the count and a sample and get explicit confirmation first.
31. Run a periodic reconciliation job that lists recent objects from the provider's API and compares them with your state, because webhooks can be lost; alert on drift.
32. Provide an operator view: recent events by status, with search by event id.

### Secrets rotation
33. Support two active secrets per endpoint during rotation: verify against every active secret, deploy the new secret, then retire the old one after the overlap (providers commonly allow up to a week; Stripe allows up to 7 days).
34. Rotate on a schedule (for example every 90 days) and immediately on suspected leak; store the secret id and rotation date in the registry; rehearse rotation in the sandbox.

### Sending your own webhooks
35. Sign each delivery with HMAC-SHA256 over `id.timestamp.body`, sending headers for id, timestamp and signature (the Standard Webhooks convention uses `webhook-id`, `webhook-timestamp`, `webhook-signature`); the event id is identical across retries.
36. Give each customer endpoint its own secret, support two secrets during rotation, require HTTPS, and apply the SSRF rules above to their URLs.
37. Deliver from a queue with exponential backoff and jitter across about three days, treat `2xx` as success, `3xx` and other `4xx` as failure, throttle on `429`, `502`, `504`, honour `Retry-After`, disable the endpoint on `410` or after prolonged failure with a notification, and expose delivery logs and a manual resend to customers.
38. Send thin, versioned payloads (`type`, `id`, `created`, `data`), document event types and ordering caveats, and never include secrets.

### Integrations registry and testing
39. Keep an `integrations` registry (a table or a versioned `docs/integrations.md`) with, per provider: purpose, owner, environments and base URLs, auth method, secret names and rotation date, rate limits, timeout and retry policy, idempotency support, webhook route and events handled, data sent (with personal/health data flagged for LGPD), contract/DPA status, sandbox access, status page and support contact, fallback behavior.
40. Use the provider sandbox for development and CI; make the base URL and credentials configuration, never branches in code. Record real responses as fixtures for contract tests, and refresh them on a schedule or when the provider announces a change.
41. Test failure modes explicitly: timeout, `429`, `500`, malformed body, duplicate event, out-of-order events, bad signature, old timestamp. A fake server (for example MSW or WireMock) makes this repeatable.
42. Watch provider changelogs and API deprecations (`Deprecation`/`Sunset` headers); schedule the migration before the date.
43. Before switching an integration from sandbox to production credentials, or replaying events in production, show the change and get explicit confirmation.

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

## Anti-patterns
- Processing the event inside the webhook request — store, ack, enqueue.
- Parsing JSON and then verifying the signature on the re-serialized body — verify raw bytes.
- `signature === expected` — constant-time comparison.
- Infinite default timeouts — explicit connect and total timeouts.
- Retrying everything, immediately, three layers deep — transient only, backoff, jitter, one layer.
- Assuming exactly-once and in-order delivery — dedupe by id and reconcile.
- Dropping unknown event types with a 4xx — acknowledge and ignore.
- One shared secret across environments and customers — one per endpoint, rotated, dual-active during overlap.
- Provider SDK types leaking through the domain — adapter and mapping.
- Provider keys in `.env` committed to git — secret manager.
- No record of what a provider sent — persist raw events with bounded retention.

## Handoffs
- `jobs-filas`: receives processing and delivery jobs; provides the retry/DLQ/outbox mechanics this skill depends on.
- `api-design`: provides the error format and idempotency header conventions; receives requirements for callback endpoints.
- `modelar-banco`: provides `webhook_events` and `integrations` structures.
- `seguranca-conformidade` / `brasil`: receive the data-flow column of the registry (what personal data leaves the system, to whom).
- Infra/security departments: provide secret storage, egress controls and monitoring.

## Sources
- [Stripe: Receive Stripe events in your webhook endpoint](https://docs.stripe.com/webhooks) — raw body verification, `t`/`v1` signature scheme, 5 minute default tolerance, quick 2xx, duplicate handling by event id, no ordering guarantee, async queues, secret rolling with up to 7 days overlap, retries for up to three days.
- [Stripe API: Idempotent requests](https://docs.stripe.com/api/idempotent_requests) — idempotency keys for safe retries of POSTs.
- [Standard Webhooks specification](https://raw.githubusercontent.com/standard-webhooks/standard-webhooks/main/spec/standard-webhooks.md) — `webhook-id`, `webhook-timestamp`, `webhook-signature`, signed content, dual signatures for rotation, retry schedule, response code handling.
- [Amazon Builders' Library: Timeouts, retries and backoff with jitter](https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter) — timeouts per call, capped exponential backoff, jitter, retry amplification, token-bucket retry budgets, idempotency requirement; also its caution that circuit breakers add hard-to-test modal behavior.
- [Azure Architecture Center: Circuit Breaker pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker) — closed, open, half-open states, relation to retry, when not to use.
- [OWASP SSRF Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html) — DNS resolution checks, blocking private ranges, no redirects, IP pinning.
- [microservices.io: Transactional outbox](https://microservices.io/patterns/data/transactional-outbox.html) — idempotent consumers when publishing from the database.
- [OWASP API Security Top 10 (2023)](https://api-security.owasp.org/editions/2023/en/0x11-t10/) — SSRF and unsafe consumption of APIs as named risks.
