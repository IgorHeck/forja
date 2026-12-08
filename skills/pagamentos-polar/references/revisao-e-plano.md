# Polar Billing (international customers) — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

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
