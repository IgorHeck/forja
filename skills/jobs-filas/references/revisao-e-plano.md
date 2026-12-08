# Background Jobs and Queues — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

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
