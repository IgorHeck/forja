# Integrations and Webhooks — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [Stripe: Receive Stripe events in your webhook endpoint](https://docs.stripe.com/webhooks) — raw body verification, `t`/`v1` signature scheme, 5 minute default tolerance, quick 2xx, duplicate handling by event id, no ordering guarantee, async queues, secret rolling with up to 7 days overlap, retries for up to three days.
- [Stripe API: Idempotent requests](https://docs.stripe.com/api/idempotent_requests) — idempotency keys for safe retries of POSTs.
- [Standard Webhooks specification](https://raw.githubusercontent.com/standard-webhooks/standard-webhooks/main/spec/standard-webhooks.md) — `webhook-id`, `webhook-timestamp`, `webhook-signature`, signed content, dual signatures for rotation, retry schedule, response code handling.
- [Amazon Builders' Library: Timeouts, retries and backoff with jitter](https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter) — timeouts per call, capped exponential backoff, jitter, retry amplification, token-bucket retry budgets, idempotency requirement; also its caution that circuit breakers add hard-to-test modal behavior.
- [Azure Architecture Center: Circuit Breaker pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker) — closed, open, half-open states, relation to retry, when not to use.
- [OWASP SSRF Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html) — DNS resolution checks, blocking private ranges, no redirects, IP pinning.
- [microservices.io: Transactional outbox](https://microservices.io/patterns/data/transactional-outbox.html) — idempotent consumers when publishing from the database.
- [OWASP API Security Top 10 (2023)](https://api-security.owasp.org/editions/2023/en/0x11-t10/) — SSRF and unsafe consumption of APIs as named risks.
