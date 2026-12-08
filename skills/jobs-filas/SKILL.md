---
name: jobs-filas
description: "Designs and audits background and scheduled work - when a queue is warranted, choosing BullMQ (Redis), pg-boss or Graphile Worker (Postgres) or cloud queues, idempotent jobs, retries with exponential backoff and jitter, dead-letter queues, timeouts, concurrency limits, cron jobs that run once via locks, the transactional outbox pattern, queue observability and tenant context in jobs. Use when adding emails, reports, imports, reminders, integrations calls or any work that should not run inside a request. Triggers: fila, job em background, tarefa agendada, cron, retry, dead letter, outbox, worker, BullMQ, pg-boss, enviar e-mail assíncrono, background jobs, queue, scheduled task, retries, idempotent job. Not for - HTTP contract (api-design), webhook delivery rules (integracoes-webhooks), upload pipeline (upload-arquivos)."
license: MIT
metadata:
  department: backend-integracoes
  argument-hint: "[review|plan] <queue, worker, cron or feature>"
  forja-version: "0.1.0"
---

# Background Jobs and Queues

This department owns every piece of work that runs outside the request-response cycle: queued jobs, scheduled jobs, retries, and the guarantee that a business change and the messages it triggers are never out of sync. The outcome it guarantees is that background work runs at least once, has an effect exactly once, fails visibly, and never leaks across tenants.

## When to use
- Work that is slow (over about 1-2 seconds), unreliable (third-party calls), bursty, or can be done after the response: emails, SMS/WhatsApp, PDFs, reports, imports, exports, image processing, reminders, syncs.
- Recurring work: nightly billing, reminder sweeps, cleanup, report generation.
- Publishing events or messages that must match a database change (outbox).
- Reviewing why jobs duplicate, vanish, pile up or run twice.

**Not for:** HTTP error and status design (`api-design`); signature checks and delivery contracts of webhooks (`integracoes-webhooks`); storage and scanning of files (`upload-arquivos`); server provisioning of Redis/Postgres (infra departments).

## Modes
- **build** — selects the tool, writes producers, workers, retry/DLQ configuration, schedules and the outbox, following the rules below.
- **review** — audits queues, workers, crons and enqueue points in an existing system; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of background processing for a new project; output follows the Department Plan in the same contract

If no mode is given: existing code plus "check/audit" means review; something to build plus "plan" means plan; otherwise build. Read the Project Profile first.

## Core principles
1. **Delivery is at-least-once; design for duplicates.** Any queue can run a job twice (crash after work, before ack). Make the effect idempotent rather than hoping for exactly-once delivery.
2. **Enqueue atomically with the data.** A job that says "send receipt" must exist if and only if the payment row committed.
3. **Every failure has a destination.** Transient errors retry with backoff; permanent errors stop; exhausted jobs land in a dead-letter queue a human watches.
4. **Retries are selfish.** Bound attempts, add jitter and budgets so retries do not turn a small outage into a big one.
5. **Jobs carry identity, not state.** Pass ids and the tenant; load fresh data at run time.
6. **A queue you cannot see is a queue that is broken.** Depth, age, failures and duration are monitored from day one.

## Workflow (build)
1. Decide whether a queue is needed (Rules: When to queue). Result: a list of jobs with a one-line reason each.
2. Pick the tool (Rules: Choosing a tool). Result: decision recorded in the repo (ADR or README).
3. Define each job: name, payload (ids only), idempotency key, timeout, attempts, backoff, concurrency, priority, tenant. Result: a typed job catalogue.
4. Implement producers in the same transaction as the data change (outbox or transactional enqueue). Result: a test that rolls back the transaction and proves no job exists.
5. Implement workers: validate payload, set tenant context, check "already done", do the work, record completion. Result: running the same job twice yields one effect.
6. Configure retries, DLQ and alerting. Result: a forced failure ends in the DLQ and raises an alert.
7. Add schedules with run-once protection. Result: two worker instances started together run a scheduled job once.
8. Add metrics, logs and a dashboard; write a runbook for replaying DLQ jobs. Result: queue depth and oldest-job age visible.

## Rules

### When to queue
1. Queue work that takes over about 2 seconds, calls a third party, can fail independently of the user's action, needs rate shaping, or must survive a deploy or crash.
2. Do not queue what the user needs in the response (validation, the row they just created) or trivial in-memory work; a queue adds failure modes and latency.
3. Return `202 Accepted` with a status resource when the client must follow the outcome (see `api-design`).

### Choosing a tool
4. Default for a Postgres-based SaaS with modest volume (up to a few hundred jobs per second): pg-boss or Graphile Worker. They use `SKIP LOCKED`, need no extra infrastructure, and let you enqueue inside the same database transaction as your business write, which removes most outbox work.
5. Choose BullMQ (Redis) when you need high throughput, delayed and rate-limited jobs at scale, flows/parents-children, or Redis is already run. Then Redis must have persistence on (AOF) and `maxmemory-policy noeviction`, otherwise jobs are silently lost.
6. Choose a cloud queue (SQS, Cloud Tasks, Azure Service Bus, Pub/Sub) when the app is already serverless or multi-service on that cloud. Know its semantics: SQS standard queues are at-least-once and unordered; FIFO queues give ordering and deduplication within limits.
7. Never build a queue on a plain table you poll with `SELECT` and no locking; if you use a table, claim rows with `FOR UPDATE SKIP LOCKED`.
8. Do not use in-process timers (`setTimeout`, `node-cron` in the web process) for anything important: they die with the process and run once per replica.

### Job design
9. Keep payloads small and made of ids and plain values (for example `{ "appointmentId": "...", "tenantId": "..." }`); never serialize entities, secrets or personal data; load current state when the job runs.
10. Give every job an idempotency key derived from its business meaning (`reminder:{appointmentId}:{sendAt}`), and use it for deduplicated enqueue (`jobId` in BullMQ, `singletonKey` in pg-boss, `job_key` in Graphile Worker).
11. Make the handler idempotent: check state first (is the email already sent?), use upserts or unique constraints, and pass an idempotency key to any external API that supports one. Mark completion in the same transaction as the effect when it is a database effect.
12. One job does one thing. Split long workflows into steps, each safe to repeat, rather than one 30-minute job.
13. Set an explicit timeout per job type (for example 30 s for email, 5 min for report). pg-boss `expireInSeconds` defaults to 15 minutes; BullMQ needs your own timeout inside the handler, and lock renewal must stay alive for long jobs.
14. Throw a distinguishable permanent error for failures that retrying cannot fix (invalid payload, 4xx from a provider, deleted record) so the job fails at once instead of burning retries. In BullMQ, `UnrecoverableError` does this.

### Retries, backoff, dead letters
15. Retry only transient failures: timeouts, connection errors, 429, 5xx. Do not retry validation or authorization failures.
16. Default policy: 5 attempts, exponential backoff from 10 s (10 s, 20 s, 40 s, ...), a cap on the delay (for example 15 minutes), and jitter. BullMQ: `attempts: 5`, `backoff: { type: 'exponential', delay: 10000, jitter: 0.5 }`. pg-boss: `retryLimit: 5`, `retryDelay: 10`, `retryBackoff: true`, `retryDelayMax: 900`. Graphile Worker retries with exponential backoff and a default of 25 attempts over about three days, so lower `max_attempts` for short-lived work.
17. Add jitter so many failed jobs do not retry at the same instant.
18. Retry at one layer. If the job calls an HTTP client that already retries, set the job to few attempts or the client to none; multiplying layers multiplies load.
19. Configure a dead-letter queue (pg-boss `deadLetter`, BullMQ failed set with retention or a separate DLQ queue, SQS redrive policy with `maxReceiveCount`). The DLQ keeps the payload and the last error, has an alert on non-zero depth, and has a retention longer than the on-call rotation.
20. Provide a documented replay procedure (redrive after fixing the cause). Replaying that changes data in bulk (billing, messages to patients) needs a count shown and explicit confirmation before it runs.
21. Handle backpressure: when a downstream is failing, pause the queue or use a circuit breaker rather than retrying into a wall (see `integracoes-webhooks`).

### Concurrency and fairness
22. Set concurrency per worker and per queue explicitly. Start low (5-10 for I/O-bound jobs, number of cores for CPU-bound), and size so the database pool and downstream rate limits are not exceeded: total concurrency across all workers must be less than the connection pool.
23. Use separate queues (and workers) for different classes of work, so a flood of reports cannot block password-reset emails.
24. For CPU-heavy work use sandboxed/child processes or separate worker deployments, not the API process.
25. In multi-tenant systems, prevent one tenant from starving others: per-tenant concurrency or rate limits (BullMQ Pro groups or rate limits, pg-boss singleton or throttling policies, or partitioned queues).
26. Shut workers down gracefully on SIGTERM: stop taking jobs, wait for active jobs up to a deadline, then exit; a job that outlives the deadline is retried, so it must be idempotent.

### Scheduled and cron jobs
27. Define schedules in code or config under version control, in UTC unless the business rule is explicitly local time (then store the IANA zone and handle DST).
28. A schedule must fire once across all replicas: use the scheduler of the queue (pg-boss `schedule`, BullMQ job schedulers via `upsertJobScheduler`, Graphile Worker crontab) rather than cron in every instance. If using plain cron, take a Postgres advisory lock (`pg_try_advisory_lock`) or a unique row `(job_name, scheduled_for)` before running.
29. Make the scheduled handler safe to run late or twice: process "everything due since the last successful run", not "today only", and key the run by its scheduled time.
30. Add a small deterministic offset per job rather than every job at `:00`, to avoid synchronized spikes.
31. Alert on a missing run (heartbeat or "last success older than N") as well as on failures.

### Transactional outbox
32. When a database change must publish an event or message to a broker or to another system, write the message to an `outbox` table in the same transaction as the change; never publish to the broker inside the transaction handler "after commit" without the outbox, as a crash between the two loses the message.
33. Outbox row: `id` (uuid), `aggregate_type`, `aggregate_id`, `event_type`, `payload` (jsonb), `tenant_id`, `created_at`, `published_at` null, `attempts`. Index on unpublished rows ordered by `created_at`.
34. A relay (polling publisher) selects unpublished rows with `FOR UPDATE SKIP LOCKED`, publishes, then marks them published; log tailing (CDC such as Debezium) is the alternative at high volume. Delete or archive published rows on a schedule.
35. The relay can publish twice, so every consumer is idempotent and uses the event `id` as the deduplication key. Order is preserved per aggregate only if the relay processes an aggregate's rows in order.
36. If the queue itself is in the same Postgres (pg-boss, Graphile Worker), enqueue directly inside the business transaction; a separate outbox is not needed for those jobs.

### Tenant context and security
37. Put `tenantId` (and the acting `userId` when relevant) in the job metadata, validate it when the job starts, and set the same tenant context (for example the row-level security session variable) the request path would; a job without a tenant is a bug.
38. Never put credentials, tokens or raw personal/health data in payloads or logs; queues and Redis are often less protected than the main database. Reference the record and load it.
39. Protect Redis/queue endpoints: authentication, TLS, private network, no public exposure; protect dashboards (Bull Board, pg-boss dashboard) behind admin auth.

### Observability
40. Emit per queue: depth (waiting), oldest job age, active count, failed count, completed rate, duration percentiles, retry count. Alert on oldest-job age above the SLA, DLQ depth above 0, and failure rate above a threshold.
41. Log job id, name, attempt number, tenant, duration and outcome as structured fields; propagate the request id or trace id from the producer into the job.
42. Retain completed and failed jobs for a bounded time (for example 7-14 days; pg-boss `retentionSeconds` defaults to 14 days for waiting jobs) so the table or Redis does not grow forever.

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Important background work is not in a web-process timer or in-memory | grep `setTimeout`, `setInterval`, `node-cron` in server code | high |
| 2 | Jobs are enqueued atomically with the data change | Read the producer: same transaction, or outbox? Test with rollback | high |
| 3 | Handlers are idempotent | Read handler; run the same job twice in a test | high |
| 4 | Jobs have idempotency or dedupe keys | Read enqueue options (`jobId`, `singletonKey`, `job_key`) | medium |
| 5 | Retry policy is explicit: attempts, exponential backoff, jitter, cap | Read queue/job options and defaults | high |
| 6 | Permanent errors are not retried | Read error classification in handlers | medium |
| 7 | A dead-letter path exists and has an alert | Read queue config; read alert rules | high |
| 8 | A DLQ replay procedure is documented | Search runbooks/docs | medium |
| 9 | Per-job timeout is set | Read job options and handler timeouts | medium |
| 10 | Concurrency is explicit and fits the DB pool and provider limits | Read worker options; compare with pool size | high |
| 11 | Different work classes use different queues | List queues and their jobs | low |
| 12 | One tenant cannot starve the rest | Read rate/concurrency grouping | medium |
| 13 | Cron jobs run once across replicas | Read scheduler setup; check lock or queue scheduler | high |
| 14 | Schedules catch up after downtime | Read the handler's window logic | medium |
| 15 | Missed scheduled runs are alerted | Read monitoring config | medium |
| 16 | Redis persistence and noeviction are configured (BullMQ) | Read Redis config and `maxmemory-policy` | critical |
| 17 | Payloads contain ids, not entities, secrets or health data | Read producers and a sample payload | high |
| 18 | Tenant id travels in the job and is set on start | Read worker bootstrap | high |
| 19 | Outbox rows are written in the business transaction | Read the write path and the schema | high |
| 20 | Outbox relay uses SKIP LOCKED; consumers dedupe by event id | Read relay and consumers | medium |
| 21 | Workers shut down gracefully on SIGTERM | Read shutdown handlers | medium |
| 22 | Queue metrics and oldest-job age are exposed | Read metrics/dashboards | medium |
| 23 | Finished jobs are pruned | Read retention options | low |
| 24 | Queue dashboard and Redis are not publicly reachable | Read routes, network and auth config | critical |
| 25 | Retries are not stacked across layers | Compare job attempts with client retry config | medium |

Findings follow the contract severity scale: critical, high, medium, low, each with evidence.

## Plan: what this department delivers
- **foundation:** decision on queue tool and its record; job catalogue (name, payload, key, timeout, attempts); one shared worker bootstrap (tenant context, logging, graceful shutdown); retry and DLQ defaults; metrics and alert rules; outbox table or transactional enqueue.
- **mvp:** first jobs (transactional email/SMS, reminders, report export) with idempotency tests; schedules with run-once protection; DLQ runbook; separate queues for critical vs bulk work.
- **growth:** per-tenant fairness, priorities, rate-limited provider queues, flows for multi-step work, CDC-based outbox if volume demands, capacity planning from queue metrics.

Decisions the user usually must make: tool (recommend pg-boss or Graphile Worker if the stack is Node + Postgres and volume is modest; BullMQ if Redis is already present or volume is high); which jobs are customer-visible (need status endpoints); retention of job history; local-time vs UTC schedules.

Depends on: `modelar-banco` (outbox and schedule tables, advisory locks, row-level security), `api-design` (202 status resources), `integracoes-webhooks` (retry policy for provider calls), `upload-arquivos` (post-upload scan and image jobs), observability and infra departments (Redis/Postgres operations, alerting).

## Anti-patterns
- Calling `queue.add` after `commit` with no outbox — enqueue in the transaction or use the outbox.
- Retrying forever with no cap — bounded attempts, backoff, jitter, DLQ.
- Retrying 4xx and validation errors — classify permanent errors and fail fast.
- Entity or token in the payload — send ids and reload.
- `node-cron` in the API with several replicas — scheduler of the queue or a lock.
- A "daily at midnight" job that only looks at "today" — process everything due since the last success.
- One queue for everything — separate critical from bulk.
- Redis with eviction enabled as a job store — `noeviction` plus persistence.
- Silent failures — alert on DLQ depth, oldest job age, missing heartbeat.
- Replaying a DLQ blindly — fix the cause, show the count, confirm, then replay.

## Handoffs
- `api-design`: provides `202` + status resource shape; receives the long-running operations list.
- `integracoes-webhooks`: shares retry and circuit-breaker policy; inbound webhooks enqueue here after the fast 2xx.
- `upload-arquivos`: receives jobs for virus scan, thumbnail and cleanup.
- `modelar-banco`: provides outbox/schedule tables, retention, locks.
- Observability and infra: provide metrics, alerting and Redis/Postgres operation.

## Sources
- [BullMQ: Retrying failing jobs](https://docs.bullmq.io/guide/retrying-failing-jobs) — `attempts`, fixed and exponential backoff formula, jitter option, custom backoff strategies.
- [BullMQ: Job Schedulers (repeatable jobs page)](https://docs.bullmq.io/guide/jobs/repeatable) — schedulers replace repeatable jobs (removed in v6), `upsertJobScheduler`.
- [BullMQ: Concurrency](https://docs.bullmq.io/guide/workers/concurrency) — worker concurrency, multiple workers, sandboxed processors for CPU-bound work.
- [pg-boss](https://pgboss.io/) — Postgres queue using SKIP LOCKED, dead-letter queues, cron scheduling, queue policies, transactional job insertion.
- [pg-boss queue options (docs source)](https://raw.githubusercontent.com/timgit/pg-boss/master/docs/api/queues.md) — `retryLimit`, `retryDelay`, `retryBackoff`, `retryDelayMax`, `expireInSeconds`, `retentionSeconds`, `deadLetter`, policies.
- [Graphile Worker](https://worker.graphile.org/docs) — Postgres queue, exponential backoff, 25 default attempts, crontab, `job_key` dedupe.
- [microservices.io: Transactional outbox](https://microservices.io/patterns/data/transactional-outbox.html) — outbox table, message relay, polling vs log tailing, idempotent consumers.
- [Amazon Builders' Library: Timeouts, retries and backoff with jitter](https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter) — timeouts, capped exponential backoff, jitter, retry amplification, idempotency, per-host offsets for periodic jobs.
