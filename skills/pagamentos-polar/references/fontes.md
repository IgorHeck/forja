# Polar Billing (international customers) — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [Polar docs: Merchant of Record](https://polar.sh/docs/merchant-of-record/introduction) and [taxes](https://polar.sh/docs/merchant-of-record/tax) — what Polar collects and remits, seller income-tax duties.
- [Polar docs: supported countries](https://polar.sh/docs/merchant-of-record/supported-countries.md) — payout countries via Stripe Connect Express, Brazil not listed, sanctioned countries (re-verify).
- [Polar docs: fees](https://polar.sh/docs/merchant-of-record/fees) — plan tiers, international card surcharge, dispute and payout fees (as of reading).
- [Polar docs: account reviews](https://polar.sh/docs/merchant-of-record/account-reviews) — review checklist, chargeback threshold, support response time.
- [Polar docs: webhook delivery](https://polar.sh/docs/integrate/webhooks/delivery) and [events](https://polar.sh/docs/integrate/webhooks/events) — signature headers, timeouts, retries, disabling, idempotency, which events grant or revoke access.
- [Polar docs: API introduction](https://polar.sh/docs/api-reference/introduction) — base URLs, tokens, rate limits, dated versions.
- [Polar docs: subscriptions](https://polar.sh/docs/features/subscriptions/introduction), [benefits](https://polar.sh/docs/features/benefits/introduction), [usage-based billing](https://polar.sh/docs/features/usage-based-billing/introduction), [checkout sessions](https://polar.sh/docs/features/checkout/session) — lifecycle, benefit types, meters and credits, session fields.
- Adapted with attribution (MIT): the Polar agent toolkit skills `polar-integration`, `polar-testing`, `polar-config`, `polar-migration` and `setup-polar` (polarsource/agent-toolkit) and the `polar-python-sdk` skill (polarsource/polar); checkout, webhook, test card and migration rules were paraphrased and merged, and details that conflicted with docs.polar.sh were resolved in favour of the docs (for example the webhook timeout is 10 seconds in the docs).
