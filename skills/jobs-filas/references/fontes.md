# Background Jobs and Queues — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [BullMQ: Retrying failing jobs](https://docs.bullmq.io/guide/retrying-failing-jobs) — `attempts`, fixed and exponential backoff formula, jitter option, custom backoff strategies.
- [BullMQ: Job Schedulers (repeatable jobs page)](https://docs.bullmq.io/guide/jobs/repeatable) — schedulers replace repeatable jobs (removed in v6), `upsertJobScheduler`.
- [BullMQ: Concurrency](https://docs.bullmq.io/guide/workers/concurrency) — worker concurrency, multiple workers, sandboxed processors for CPU-bound work.
- [pg-boss](https://pgboss.io/) — Postgres queue using SKIP LOCKED, dead-letter queues, cron scheduling, queue policies, transactional job insertion.
- [pg-boss queue options (docs source)](https://raw.githubusercontent.com/timgit/pg-boss/master/docs/api/queues.md) — `retryLimit`, `retryDelay`, `retryBackoff`, `retryDelayMax`, `expireInSeconds`, `retentionSeconds`, `deadLetter`, policies.
- [Graphile Worker](https://worker.graphile.org/docs) — Postgres queue, exponential backoff, 25 default attempts, crontab, `job_key` dedupe.
- [microservices.io: Transactional outbox](https://microservices.io/patterns/data/transactional-outbox.html) — outbox table, message relay, polling vs log tailing, idempotent consumers.
- [Amazon Builders' Library: Timeouts, retries and backoff with jitter](https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter) — timeouts, capped exponential backoff, jitter, retry amplification, idempotency, per-host offsets for periodic jobs.
