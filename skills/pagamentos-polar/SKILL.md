---
name: pagamentos-polar
description: "Integrates Polar (polar.sh), a merchant-of-record billing platform, for INTERNATIONAL customers - products and prices, hosted checkout, subscriptions and trials, webhooks (signature, idempotency, access granting and revoking), benefits, usage meters, customer portal, sandbox testing, going live, and merchant-of-record taxes (Polar collects and remits sales tax and VAT abroad). Verify every API detail on docs.polar.sh and in the generated SDK types, never from memory. NOT for charging customers in Brazil (Pix, boleto, Brazilian cards, nota fiscal): that is pagamentos-brasil. Triggers: polar, polar.sh, cobrar em dólar, cobrança internacional, merchant of record, assinatura internacional, checkout polar, webhook polar, polar sandbox, international billing, subscriptions abroad, MoR, sales tax, VAT. Not for: Brazilian payments (pagamentos-brasil), Brazilian invoices (nota-fiscal)."
license: MIT
metadata:
  department: brasil
  argument-hint: "[review|plan] <what to bill, price model or path to the billing code>"
  forja-version: "0.1.0"
---

# Polar Billing (international customers)

This department integrates Polar for selling to customers outside Brazil. Polar acts as the merchant of record: it is the seller of record, so it calculates, collects and remits sales tax and VAT abroad. The outcome it guarantees: access to the product is granted and revoked only from verified webhook events, money and catalog changes in production always have the user's confirmation, and nothing about Polar's API is taken from memory.

## When to use
- Selling a SaaS plan, subscription, one-time product or usage-based service to customers outside Brazil, without registering for foreign tax yourself.
- Adding Polar checkout, customer portal, webhooks, benefits (feature flags, license keys, file downloads, credits) or meters to an app.
- Testing in the Polar sandbox, going live, or migrating from Stripe or Lemon Squeezy to Polar.
- Reviewing an existing Polar integration.

**Not for:** charging Brazilian customers with Pix, boleto or Brazilian cards, or anything involving nota fiscal (`pagamentos-brasil`, `nota-fiscal`). Read "Brazil boundary" below before choosing Polar for a product sold from Brazil. Not for legal pages (`documentos-legais`) or webhook design in general (`integracoes-webhooks`).

## Modes
- **build** — implements the checkout, webhook, portal and entitlement code, or the catalog, with tests in sandbox
- **review** — audits an existing Polar integration; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of international billing for a new project; output follows the Department Plan in the same contract

## Core principles
1. Verify, do not recall. Polar's API is versioned and changing; read docs.polar.sh and the SDK's generated types before writing a call. Never invent a method, field or event.
2. The webhook is the source of truth for access. A redirect to `success_url` proves nothing; a verified, de-duplicated event does.
3. Money and catalog are production data. Show the change, wait for a yes, and prefer sandbox first.
4. Keep the billing state in one place: Polar owns subscriptions and payments; the app stores a small mirror (customer link, plan, status, current period end) rebuilt from events.
5. A merchant of record removes foreign tax filing, not your own duties: income tax in your country, invoices required locally and support to your customers remain yours.

## Brazil boundary (read first)
- **Charging in Brazil is another skill.** Polar is for customers abroad. For Pix, boleto, local cards, installments and nota fiscal use `pagamentos-brasil` and `nota-fiscal`.
- **Payout country (open question to confirm before building).** On the Polar supported-countries page read for this skill, payouts use Stripe Connect Express, and Brazil was not in the list of payout countries (South America listed: Argentina, Bolivia, Chile, Colombia, Ecuador, Guyana, Paraguay, Peru, Uruguay); customers in Brazil can buy, but a seller resident or incorporated in Brazil may be unable to receive payouts. Re-check https://polar.sh/docs/merchant-of-record/supported-countries before any work, and ask Polar support if unclear. If the seller cannot be paid out, stop and present options (a legal entity in a supported country, another merchant of record, or Stripe/other direct billing with own tax handling) to the user.
- **Brazilian tax treatment of foreign revenue** (how to declare it, whether it counts as export of services, which invoice rules apply) is a question for the user's accountant; this skill does not give tax advice. Record it as an open question in the plan.
- **Acceptable use.** Polar reviews every organization against its Acceptable Use Policy before payouts. Check the policy at polar.sh/legal/acceptable-use-policy for the product category; for a healthcare SaaS, confirm with Polar that the category is accepted (open question).

## Workflow (build)
1. Read the Project Profile; confirm the product is sold to customers outside Brazil, and run the Brazil boundary checks above. If the answer to payout country is unresolved, stop here.
2. Check the existing code for Polar usage: SDK version and import path, API version, billing config file (`polar.config.ts` or `.json`), env vars. Keep the API version the project already uses.
3. Decide the model with the user: one-time, subscription (monthly/yearly), free tier, seats, usage-based (meters), trials, discounts. Record it as a table (product, price, interval, currency, benefits).
4. Work in sandbox (separate organization, token and webhook endpoint). Create products and benefits (dashboard, API, or billing config as code if the user chooses it).
5. Implement server-side: checkout creation, webhook endpoint, entitlement mirror, customer portal link. Use the recipes in `references/integration-recipes.md`, checked against current docs.
6. Test the whole flow in sandbox with test cards and `polar webhook` tooling; write tests for the webhook handler.
7. Walk the go-live checklist (Rules, "Going live"); production catalog, token, webhook secret and endpoint are created only after the user's explicit confirmation.
8. Hand off documentation (`documentar`) and monitoring (`observabilidade`) items.

## Rules

### Verification and SDK discipline
1. Before writing any Polar call, open the relevant page at docs.polar.sh (the API reference has an entry per endpoint) and the installed SDK's types. If a method or field cannot be confirmed, write it as an open question; never guess.
2. The SDK is versioned by date in its import path (the toolkit read for this skill used `@polar-sh/sdk/2026-10`, and Python `polar.v2026_10`). Keep the version the project already imports; do not mix SDK major versions or old and new conventions; upgrade deliberately using Polar's migration guide.
3. Use the official SDK server-side. SDK 1.0 and later requires Node.js 22 or newer (confirm in the SDK's README). Do not install the deprecated per-framework adapters (`@polar-sh/express`, `@polar-sh/hono`, `@polar-sh/fastify`, etc.); some others (`@polar-sh/nextjs`, `@polar-sh/better-auth`) are maintained, so keep them if already used.
4. In the SDK, service and method names are camelCase while request and response fields keep the HTTP API's snake_case; read the generated types for each call.
5. Base URLs: production `https://api.polar.sh/v1`, sandbox `https://sandbox-api.polar.sh/v1`. Rate limits: 500 requests per minute in production and 100 in sandbox per organization, customer or client; exceeding returns 429 with `Retry-After`; back off and retry (`integracoes-webhooks` for the pattern).

### Safety and secrets
6. Never create, change or delete production products, prices, discounts, webhook endpoints, tokens or billing config, never issue refunds, and never publish a catalog, without showing the exact change and receiving an explicit yes. This includes `polar config publish`, `draft`, `disable` and `prune`; `validate` is read-only.
7. The organization access token (`POLAR_ACCESS_TOKEN`) and webhook secret (`POLAR_WEBHOOK_SECRET`) live only in server-side environment variables or a secret manager (`segredos-config`). Never in client code, mobile apps, git, logs, chat or issue text. Sandbox and production use different tokens and secrets.
8. Give each token the narrowest scopes it needs (for checkout: `checkouts:write`; customer portal: `customer_sessions:write`). Polar revokes leaked organization tokens found by secret scanning; still rotate any token that was exposed.
9. Never handle raw card data; the hosted checkout does. Never store card numbers, tokens or personal data in Polar `metadata` fields.
10. Use the immutable internal user or tenant ID as the customer's `external_customer_id` at checkout, set from the server-side session, never from a query string. An external ID cannot be changed after it is set; do not use e-mail as the key.

### Catalog: products, prices, benefits, meters
11. Model what you sell as products with prices (one-time or recurring monthly/yearly, fixed, free, pay-what-you-want, seat-based, metered). Take every product, price, currency and interval from the app's pricing or the user; never invent them.
12. Benefits are standalone resources attached to products: credits for a usage meter, license keys, feature flags, file downloads (up to 10 GB each), GitHub repository access, Discord invite, shared Slack channel. Prefer a feature-flag benefit plus your own entitlement table for plan features.
13. Usage-based billing: send events (immutable once ingested) with the customer ID and metadata; a meter filters events by name and aggregates per customer (count, sum, average, min, max); credits are prepaid units drawn down first, with overage billed when the product has a metered price. Choose event names and properties carefully, because events cannot be edited.
14. If the catalog is managed as code (`polar.config.ts`/`.json`), a pricing change is reviewed like code and published with the Polar CLI; the external ID is the identity and must never be renamed, and a published change can give a product a new ID, so refer to products by external ID where the API version supports it. Do not move an organization to config on your own; propose and let the user decide.
15. Store the mapping between internal plans and Polar product IDs in one config module, per environment (sandbox IDs differ from production IDs).

### Checkout
16. Create checkout sessions on the server (`POST /v1/checkouts/`) and redirect to the returned `url`; pass `products`, `external_customer_id`, `success_url`, the customer's IP address (so country and currency are detected) and `metadata` linking to your order if needed. Pass `customer_email` when known.
17. `success_url` supports a `{CHECKOUT_ID}` placeholder that Polar replaces at redirect time. Use the success page only to say "payment received, activating"; confirm payment status by a webhook or by fetching the session, never by the redirect alone.
18. For embedded checkout, set `embed_origin` and use the Polar embed package from the page you control; a `client_secret` is for client-side checkout calls only.
19. Redirect to checkout only for logged-in users or guests you can later link to an account by e-mail and webhook; handle the "paid before account exists" case explicitly.

### Webhooks and entitlements
20. Verify every webhook with the SDK's `validateEvent` (or the Standard Webhooks algorithm) against the raw request body and the `webhook-id`, `webhook-timestamp` and `webhook-signature` headers. Reject invalid signatures with 403 and timestamps more than 5 minutes off. Parsing JSON before verifying breaks the signature.
21. Return 2xx quickly. Polar waits up to 10 seconds, counts non-2xx, timeouts and redirects as failures, retries with exponential backoff (capped at 20 minutes) up to 10 attempts, and disables the endpoint after 10 consecutive failed events. Persist or enqueue the event, answer, and do slow work in a job (`jobs-filas`). Aim for well under 2 seconds.
22. Keep the webhook route public and outside auth middleware and redirects; the signature is the authentication. Respond 202 to signed events of a type your SDK version does not know, so Polar does not retry them.
23. Make handlers idempotent: store `webhook-id` under a unique constraint and ignore repeats. Do not deduplicate by `data.id`, which is shared by different events about the same resource. Events usually arrive in order but not always; compare timestamps and statuses in the payload before overwriting state.
24. Access rules (Polar's guidance): grant on `subscription.created`/`subscription.active` (and `subscription.resumed`); revoke on `subscription.revoked` (and `subscription.paused` until resumed); do not revoke on `subscription.canceled` (the customer keeps access until the period ends) nor on `subscription.past_due` (they can recover by updating the payment method). Use `customer.state_changed` to reconcile the full state. Decide your refund policy for `order.refunded` and write it down.
25. Subscribe the endpoint only to the events you handle. After downtime, re-enable a disabled endpoint (Settings, Webhooks) and redeliver skipped events; delivery logs and payloads are kept 90 days, so redeliver before then.
26. Enforce entitlements in your own server code from the local mirror (plan, status, period end), not by calling Polar on every request and never from the client. Do reconcile periodically against `customer.state_changed` or the API.

### Subscriptions and customer portal
27. Subscription statuses: `active` and `trialing` keep benefits; `past_due` means a renewal failed and Polar's payment recovery is running; `unpaid` means recovery failed and benefits are revoked (optionally after a grace period); `canceled` means ended. Cancelling at period end keeps access until `current_period_end` and can be undone before then; immediate revocation cannot be undone.
28. Give customers self-service through the hosted customer portal: create a customer session on the server (`customerSessions.create` with `external_customer_id` or `customer_id`, optional `return_url`) and redirect to `customer_portal_url`. Only for the authenticated user's own customer; never accept a customer ID from the request.
29. Upgrades and downgrades, trials and proration follow Polar's settings; read the Subscriptions, Trials and Proration pages before promising behavior to customers.

### Taxes, invoices, refunds and disputes (merchant of record)
30. As merchant of record, Polar uses Stripe Tax to compute and collect sales tax or VAT at checkout, registers where needed, files and pays; consumers in taxed regions pay tax on top, and businesses with a valid VAT number can be handled under reverse charge. The seller still owes income tax in their own country and cannot deduct the VAT paid by customers. Show prices to customers with the right expectation (tax added at checkout).
31. Present prices and terms clearly: currency, billing interval, trial length, renewal, cancellation and refund policy, on the pricing page and before checkout. Publish terms, privacy policy and refund policy (`documentos-legais`).
32. Fees (confirm current numbers before quoting): the pricing page read for this skill lists plans from Starter (free, 5% + 50 cents per transaction) to Scale ($400/month, 3.4% + 30 cents), plus 1.5% on international cards, a $15 fee per dispute and Stripe payout fees. Treat these as of the reading date; show the user the page and let them decide the plan (`custos-cloud`).
33. Disputes and chargebacks harm the account: a chargeback rate above 0.4% triggers escalating measures, and support threads unanswered for 48 hours can lead to refunds and offboarding. Answer customers fast and keep the dispute rate low.
34. Do not run test purchases with real cards in production; Polar flags them as card testing. Use the sandbox.

### Testing
35. Use a separate sandbox organization (sandbox.polar.sh, API at `sandbox-api.polar.sh`) with its own token, webhook endpoint and secret. Test cards follow Stripe's: 4242 4242 4242 4242 succeeds, 4000 0000 0000 0002 declines, 4000 0000 0000 9995 insufficient funds, 4000 0027 6000 3184 requires 3D Secure; any future expiry and any CVC.
36. Sandbox sends customer e-mails only to members of your organization, rejects `@example.com`-type addresses and limits the API to 100 requests per minute.
37. Locally forward webhooks with the Polar CLI (`polar webhook listen <port>/<path>`, `polar webhook trigger <event>`); verify flags with the CLI help for the installed version. Commit webhook fixtures and test the handler with signed fixtures and a test secret.
38. Test: successful purchase, decline, 3D Secure, duplicate delivery, out-of-order delivery, cancel at period end, revoke, past due, refund, portal link, and a webhook with a bad signature (must be rejected).

### Going live
39. Complete the organization's account review in the dashboard (product and checkout setup, owner identity verification, payout account, product description, reachable website, verified support e-mail) and wait for approval before accepting payments.
40. Create the production catalog, production token and webhook endpoint (with its own secret and the same API version as the SDK) only after the user confirms; store the secrets in the production secret manager; update the plan-to-product ID map for production.
41. First production purchase is made by the user (or with a 100% discount code, if Polar allows it for the account; open question), not by the agent, and refunded if real.
42. Monitor webhook delivery failures, disabled endpoints (an e-mail is sent to organization members), chargebacks and failed renewals (`observabilidade`, `incidentes`).
43. Migrating from Stripe or Lemon Squeezy: follow Polar's assisted migration under Settings, Migrations after the user approves a written plan; never write your own cutover script that cancels the old subscription, never create Polar orders for past payments, and decide which system owns each subscription's next renewal.

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Webhook handler verifies the signature on the raw body | Read the handler; send a request with a bad signature | critical |
| 2 | Access is granted only from verified events or the verified local mirror, not from `success_url` | Read the success page and entitlement code | critical |
| 3 | Access token and webhook secret are server-side only and not in git | Grep repo and client bundles for `polar_oat`, `POLAR_`; check `.env` ignore | critical |
| 4 | Webhook handler is idempotent on `webhook-id` | Look for a unique constraint and a duplicate test | high |
| 5 | Handler responds fast and does slow work in a job | Read the handler; check timings in the Polar delivery log | high |
| 6 | Webhook route is public and not behind a redirecting auth middleware | Read middleware config; check delivery log for 3xx | high |
| 7 | Cancellation does not revoke early; revoke happens on `subscription.revoked` | Read the event switch | high |
| 8 | `external_customer_id` is the internal ID from the server session | Read checkout and portal code | high |
| 9 | Customer portal link is created only for the authenticated user's customer | Read the portal endpoint | critical |
| 10 | Sandbox and production credentials, IDs and endpoints are separated | Read env files and the ID map | high |
| 11 | SDK version matches the webhook endpoint's API version | Compare import path and the endpoint setting in the dashboard | medium |
| 12 | No deprecated adapters or mixed SDK conventions | Read `package.json` and imports | low |
| 13 | A refund and dispute policy is written and handled in code | Look for `order.refunded` handling and the policy page | medium |
| 14 | Prices, currency, interval, trial and renewal are shown before checkout | Read the pricing page | medium |
| 15 | Webhook failures and disabled endpoints are monitored | Look for alerts or a runbook | medium |
| 16 | Entitlements are enforced server-side from the mirror | Read authorization checks on paid features | high |
| 17 | No card data or secrets in `metadata` or logs | Grep metadata fields and log statements | high |
| 18 | Payout country and acceptable-use fit were confirmed for this seller | Look in `docs/decisoes/` for the decision | high |
| 19 | Handler tests exist with signed fixtures | Look for tests | medium |
| 20 | Rate limit (429) and API errors are handled with retry and backoff | Read the API client wrapper | low |

## Plan: what this department delivers
- **foundation:** decision record on Polar vs alternatives including payout country and acceptable-use confirmation; pricing model table; sandbox organization; env var and secret handling; internal plan-to-product map; entitlement table design.
- **mvp:** checkout endpoint, signed and idempotent webhook endpoint with a job queue, entitlement mirror and server-side enforcement, customer portal link, sandbox tests for the full lifecycle, terms and refund policy pages, account review submitted, production go-live checklist executed once with confirmation.
- **growth:** usage meters and credits, discounts and trials, annual plans, reconciliation job against `customer.state_changed`, dunning and failed-payment communication, analytics of MRR and churn (`analytics-produto`), billing config as code if the catalog grows.

Decisions the user usually has to make: whether Polar is the right provider at all (international customers only; payout country; acceptable-use fit); Polar plan tier by volume; free tier and trial length (recommend a 14-day trial only if support capacity allows); refund policy; what happens to access on failed renewal (recommend following Polar's `unpaid` status with a short grace); dashboard or config-as-code catalog (recommend dashboard first). Depends on `pagamentos-brasil` (Brazilian customers), `nota-fiscal` and the user's accountant (domestic tax treatment), `integracoes-webhooks`, `jobs-filas`, `segredos-config`, `auth` (customer identity), `multi-tenant` (who the customer is: user or organization), `lgpd` and `documentos-legais`.

## Anti-patterns
- Granting access on the success redirect; wait for the webhook.
- Parsing the webhook JSON before verifying; verify the raw body first.
- Deduplicating on `data.id`; use `webhook-id`.
- Revoking on `subscription.canceled`; the customer paid until period end.
- One token for sandbox and production, or the token in a client bundle.
- Writing SDK calls from memory or from an old tutorial; read the types and docs.
- Using Polar to charge Brazilian customers in reais with Pix or boleto; use `pagamentos-brasil`.
- Building your own cutover script during a billing migration; use Polar's assisted migration.
- Calling Polar's API on every request to check a plan; keep a mirror and reconcile.
- Assuming "merchant of record" means no tax duties; income tax stays with the seller.

## Handoffs
- To `pagamentos-brasil`: any Brazilian customer, Pix, boleto, installments; the choice between providers per market.
- To `nota-fiscal` and the user's accountant: local fiscal treatment of foreign revenue (open question).
- To `integracoes-webhooks` and `jobs-filas`: delivery, retries, idempotency and queue patterns.
- To `segredos-config`: token and webhook secret storage and rotation.
- To `auth` and `multi-tenant`: the customer identity (`external_customer_id`) and who owns a subscription.
- To `documentos-legais` and `lgpd`: terms, refund policy, privacy notice that Polar processes customer data.
- To `lancar`: the go-live steps and confirmations; to `observabilidade` and `incidentes`: webhook failure alerts and runbooks.
- To `testar-webapp` and `tdd`: lifecycle tests in sandbox.

## Sources
- [Polar docs: Merchant of Record](https://polar.sh/docs/merchant-of-record/introduction) and [taxes](https://polar.sh/docs/merchant-of-record/tax) — what Polar collects and remits, seller income-tax duties.
- [Polar docs: supported countries](https://polar.sh/docs/merchant-of-record/supported-countries.md) — payout countries via Stripe Connect Express, Brazil not listed, sanctioned countries (re-verify).
- [Polar docs: fees](https://polar.sh/docs/merchant-of-record/fees) — plan tiers, international card surcharge, dispute and payout fees (as of reading).
- [Polar docs: account reviews](https://polar.sh/docs/merchant-of-record/account-reviews) — review checklist, chargeback threshold, support response time.
- [Polar docs: webhook delivery](https://polar.sh/docs/integrate/webhooks/delivery) and [events](https://polar.sh/docs/integrate/webhooks/events) — signature headers, timeouts, retries, disabling, idempotency, which events grant or revoke access.
- [Polar docs: API introduction](https://polar.sh/docs/api-reference/introduction) — base URLs, tokens, rate limits, dated versions.
- [Polar docs: subscriptions](https://polar.sh/docs/features/subscriptions/introduction), [benefits](https://polar.sh/docs/features/benefits/introduction), [usage-based billing](https://polar.sh/docs/features/usage-based-billing/introduction), [checkout sessions](https://polar.sh/docs/features/checkout/session) — lifecycle, benefit types, meters and credits, session fields.
- Adapted with attribution (MIT): the Polar agent toolkit skills `polar-integration`, `polar-testing`, `polar-config`, `polar-migration` and `setup-polar` (polarsource/agent-toolkit) and the `polar-python-sdk` skill (polarsource/polar); checkout, webhook, test card and migration rules were paraphrased and merged, and details that conflicted with docs.polar.sh were resolved in favour of the docs (for example the webhook timeout is 10 seconds in the docs).
