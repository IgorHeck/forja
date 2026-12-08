---
name: pagamentos-brasil
description: "Charge customers in Brazil with Pix (dynamic QR, Pix Cobrança, Pix Automático), boleto, credit card with installments and recurring subscriptions. Covers choosing a provider (Asaas, Mercado Pago, Pagar.me, Stripe Brazil, Iugu, Efí), webhook-driven payment state machine, idempotency, reconciliation, refunds, chargebacks and Pix MED, split for marketplaces, dunning, PCI DSS scope and sandbox tests. Use when a Brazilian product needs to receive money. Triggers: cobrar cliente, Pix, QR Code Pix, Pix Automático, boleto, parcelamento, assinatura recorrente, gateway de pagamento, Asaas, Mercado Pago, Pagar.me, Iugu, Efí, webhook de pagamento, conciliação, estorno, chargeback, split, inadimplência; charge customers in Brazil, payment gateway, installments. Not for: Polar (see pagamentos-polar), invoices (see nota-fiscal)."
license: MIT
metadata:
  department: brasil
  argument-hint: "[review|plan] <what to charge, provider, or repo path>"
  forja-version: "0.1.0"
---

# Pagamentos Brasil

This department owns how a Brazilian product receives money: payment methods (Pix, boleto, card, recurring), provider choice, and the backend that turns provider events into a trustworthy payment ledger. Outcome: every charge has a single source of truth, no payment is lost or counted twice, and card data never touches your servers.

## When to use
- A product needs to charge customers in BRL (one-off, installments or subscription).
- Choosing or switching between Brazilian payment providers.
- Writing or auditing webhook handlers, reconciliation, refunds, dunning.
- Marketplace or clinic scenarios that split money between parties.

**Not for:** merchant-of-record sales to a global audience with Polar (see `pagamentos-polar`: it targets a different case, international digital sales where the platform handles tax); issuing the service invoice after payment (see `nota-fiscal`); generic secrets and access control (see `seguranca-conformidade`).

## Modes
- **build** — designs and implements the payment flow: provider integration, tables, webhook handler, reconciliation job, refund and dunning flows, sandbox tests.
- **review** — audits payments in an existing system; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of payments for a new project; output follows the Department Plan in the same contract

## Core principles
1. **The webhook (or a confirmed API read) is the truth, never the browser redirect.** A customer who returns to your "success" page has paid nothing yet.
2. **Every event is at-least-once and unordered.** Design handlers to be idempotent and tolerate out-of-order delivery.
3. **Your database holds a ledger, the provider holds the money.** Reconcile them on a schedule, because they will drift.
4. **Never be in PCI scope more than needed.** Let the provider collect card data (hosted page, iframe or tokenization).
5. **Brazilian method fits the use case.** Pix for instant one-off, Pix Automático or card for recurring, boleto for customers without cards or Pix, card for installments.
6. **Fees, limits and dates change.** Never hardcode them; link the provider's current page and keep values in configuration.

## Workflow (build)
1. Read the Project Profile; list what is sold, who pays (PF or PJ), ticket size, one-off vs recurring, marketplace or not. Result: a one-page payment brief.
2. Choose methods per case with the table in Rules (Methods), then choose a provider with `references/providers.md`. Result: decision recorded, with the provider's current pricing page linked and checked by the user.
3. Create the sandbox account and test credentials; store keys as secrets (see `seguranca-conformidade`). Result: a call to the sandbox succeeds from CI.
4. Create the schema in `references/schema.md` (customers, charges, payments, provider_events, refunds, ledger entries). Result: migration applied.
5. Implement charge creation with an idempotency key and an internal `charge_id` sent to the provider as external reference. Result: calling twice creates one charge.
6. Implement the webhook endpoint: verify authenticity, store raw event, return 2xx fast, process asynchronously, update the state machine. Result: replaying the same event 5 times changes nothing.
7. Implement the reconciliation job (daily) comparing provider listing with your charges. Result: a discrepancy report, even if empty.
8. Implement refunds, chargeback/MED intake, and dunning for recurring. Result: each has a state, an owner and a test.
9. Run the sandbox test matrix (Rules, Testing). Result: all scenarios pass.
10. Show the user the production switch list (keys, webhook URL, account approval, fees page) and wait for explicit confirmation before going live with real money.

## Rules

### Choosing methods
1. Use **Pix** for one-off payments: confirmation is near instant and the provider can send a dynamic QR (charge with its own identifier). Use a dynamic charge per order, never a single static QR for many orders, so each payment matches one order.
2. For Pix charges that expire, set an expiry in the provider and treat an expired charge as terminal; create a new charge instead of reusing it.
3. Use **Pix Automático** for fixed or variable recurring debits when the provider documents support. BCB's guide defines the model: the receiver must be a legal entity (CNPJ, including MEI and EI), the payer authorizes once in the bank app, optionally with a maximum amount, and each charge is sent to the payer's bank 2 to 10 days before the due date. It went live on 16 June 2025 (Agência Brasil). Confirm the provider's current support on its own page.
4. Model Pix Automático as **authorization (recurrence) + charges**: authorization states (pending, active, cancelled, rejected) are separate from each charge's state. Handle the payer or the bank cancelling the authorization at any time.
5. Pix Automático retries: the BCB guide allows up to three new dates within 7 days after a failed attempt when the recurrence permits, always for the same amount, and a mandatory same-day retry in the evening window. Do not implement your own extra debit attempts; surface the provider's state.
6. Use **credit card** for installments (parcelamento) and for recurring where Pix Automático is not available or the customer prefers it. Installments with or without interest are a provider/acquirer feature: store the number of installments and total, never compute interest yourself without the provider's schedule.
7. Use **boleto** for customers without card or Pix, accepting that confirmation is not instant (compensation can take days). Never release goods on boleto issuance, only on payment confirmation.
8. A subscription of type "Pix" at a provider is not necessarily Pix Automático: in Asaas docs a subscription with billing type Pix still requires the payer to pay each charge manually. Always check which of the two products you are buying.
9. Show prices to the customer in BRL with the total and installment count before payment; never let the browser compute the amount sent to the provider. The server computes it from the product catalog.

### Provider choice
10. Compare providers only on documented capabilities and the user's needs (methods, Pix Automático, subscriptions, split, sandbox, webhooks, idempotency, payout schedule, KYC time, supported business categories). Start from `references/providers.md`.
11. Check business category restrictions before committing: Stripe's Pix page lists medical services, hospitals and medical labs among prohibited MCCs for Pix, which matters for clinic products. Ask the provider in writing for your exact activity.
12. Never hardcode fees, settlement days, limits or minimum amounts. Link the provider's current pricing page and ask the user to confirm the values before launch.
13. Wrap the provider behind your own interface (`createCharge`, `getCharge`, `refund`, `parseWebhook`) so a provider change touches one module. Keep the provider's raw payload in `provider_events`.
14. Polar (see `pagamentos-polar`) is a merchant-of-record model for international digital sales. Do not use it as a substitute for Pix/boleto flows for Brazilian customers without checking its current Brazil support and the tax consequences with the accountant.

### Card data and PCI DSS
15. Never receive, log or store the card number (PAN), CVV or full track data on your servers. Use the provider's hosted checkout, iframe fields or client-side tokenization (for example a provider JS that returns a card token).
16. Store only the token, brand, last four digits and expiry, as returned by the provider.
17. PCI DSS is maintained by the PCI Security Council; whether you must validate and how is decided by your acquirer or payment brand. With a fully hosted page or iframe you normally answer the shortest self-assessment (SAQ A); confirm with your provider. Since 1 April 2025 SAQ A requires you to confirm your page is not exposed to script attacks (techniques from PCI DSS requirements 6.4.3 and 11.6.1, or provider confirmation).
18. Keep the checkout page minimal: pin third-party scripts, use a strict Content-Security-Policy, and never load analytics or tag managers on the payment step without review.
19. Never log request bodies of payment endpoints without a redaction filter for card fields, CPF/CNPJ and tokens.

### Payment state machine
20. Use these internal states for a charge: `created` -> `pending` -> `paid` | `expired` | `failed` | `cancelled`; from `paid`: `refunded` (full or partial) and `disputed` -> `dispute_lost` | `dispute_won`. Forbid transitions not in this graph and log rejected ones.
21. Only the webhook handler (or the reconciliation job) moves a charge to `paid`. The API response of "create charge" can only yield `pending`.
22. Never regress `paid` to `pending` because an older event arrives late. Compare provider event timestamp or a sequence field against the stored one, and ignore stale events.
23. Grant access or ship goods in one place only: a domain function `onPaymentConfirmed(chargeId)` called inside the same database transaction that marks the charge `paid`. It must itself be idempotent.
24. Keep an append-only `ledger_entries` table (charge, kind, amount in integer cents, currency, provider fee when reported, occurred_at). Never update or delete rows; correct with a new entry.
25. Store money as integer cents (or numeric with fixed scale), never floating point.

### Webhooks and idempotency
26. Authenticate every webhook with whatever the provider documents (shared token header, HMAC signature, or mTLS for Pix API callbacks). Reject unauthenticated calls with 401 and never trust the payload's amount without matching it to your charge.
27. Persist the raw event with its unique event id first (unique constraint), answer 2xx within a few seconds, and process asynchronously. Asaas documents this exact flow: identify, persist id, return 200, process later.
28. Treat delivery as at-least-once: a duplicate event id is acknowledged and skipped. Process by `(provider, event_id)` and also by `(charge_id, event_type)` where the provider reuses ids.
29. After a webhook says "paid", fetch the charge from the provider API once to confirm the status and amount before releasing value when the provider offers it; this protects against forged or stale events.
30. Send an idempotency key on every mutating provider call that supports it (create charge, refund). Derive it from your own id (`charge:<uuid>`), never random per attempt. Stripe documents an `Idempotency-Key` header; for other providers check the documentation of the endpoint and treat a missing key as an open question.
31. Make the endpoint resilient to provider pauses: some providers pause the webhook queue after repeated failures. Alert when the endpoint returns non-2xx more than a handful of times and when no event arrives in the expected window.
32. Pix API (BCB standard): the charge identifier `txid` is 26 to 35 alphanumeric characters; generate it yourself from the internal id (for example a UUID without dashes) so the Pix payment maps back to the order. Pix API callbacks are protected by mTLS according to the BCB spec.

### Reconciliation
33. Run a daily job that lists the provider's charges/payments for the last N days (default 7) and compares status and amount with your table. Produce a report with three lists: missing here, missing there, divergent.
34. Reconcile settlement too: compare provider payout statements with the sum of paid charges minus fees and refunds. Differences go to a human queue, not silent fixes.
35. Auto-correct only the safe case (provider says paid, you say pending); everything else is a ticket.
36. Keep provider statements/exports for the accounting department and for `nota-fiscal` reconciliation.

### Refunds, chargebacks and Pix MED
37. Refund through the provider API, never by transferring money manually. Record the refund as its own row with state (`requested`, `done`, `failed`) and a ledger entry.
38. Pix refund windows and card refund windows are provider specific. Stripe documents 90 days for Pix refunds; confirm the window in your provider's docs and in the contract.
39. Card chargebacks: store the dispute, deadline for evidence (from the provider), and the evidence package (order, delivery or access logs, terms accepted). Assign an owner; missing the deadline loses the dispute.
40. Pix has the MED (Mecanismo Especial de Devolução) for fraud cases. As of Agência Brasil's report of 1 September 2026, the period for a receiver to contest a MED return rose from 30 to 80 days under BCB Instrução Normativa 766; confirm the current rule on bcb.gov.br. Some providers do not let you contest through them (Stripe states Pix disputes cannot be contested via Stripe), so keep your own evidence anyway.
41. Consumer-law right of withdrawal and cancellation terms for online sales must be reviewed by a lawyer; do not encode a refund window from memory.

### Recurring billing and dunning
42. Model subscription separately from payment: `subscriptions` (plan, status, current period, provider reference) and `charges` per cycle.
43. Dunning default for card: retry schedule driven by the provider's smart retries when available; otherwise day 1, 3, 7, 14, then suspend. Notify the customer by e-mail (and WhatsApp when `whatsapp` is in place) at each failure with a link to update the card.
44. Give a grace period before cutting access (default 7 days, product decision) and keep data; never delete customer data because of non-payment.
45. For Pix Automático, a failed debit is handled by the bank's retry rules; also offer a fallback manual Pix charge for the same cycle.
46. Send the customer a clear cancel path; a cancelled authorization or subscription must stop future charges immediately in your system.

### Split and marketplaces
47. Use the provider's split feature (Asaas, Pagar.me recipients, Iugu, Efí and Stripe Connect document split or marketplace models); never collect all money and pay out manually from a personal account.
48. Define who is liable for refunds and chargebacks in the split, and who issues invoices to whom (see `nota-fiscal`); get this validated by the accountant because the tax treatment of marketplace flows is not a developer decision.
49. Store each recipient's onboarding status and block payouts to unverified recipients.

### Testing
50. Test matrix in sandbox: Pix paid, Pix expired, boleto paid, boleto overdue, card approved, card declined, card with installments, refund full and partial, chargeback, duplicate webhook, out-of-order webhook, webhook with wrong signature, provider timeout on create (idempotent retry), subscription renewal failure.
51. Never test with real cards or real customer CPFs; use the provider's test data and fake but valid-format CPF/CNPJ.
52. Keep a contract test that replays recorded provider payloads against your handler on every deploy.

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Card number/CVV never reaches the backend | Grep routes and logs for `card`, `cvv`, `number`; inspect checkout network calls | critical |
| 2 | "Paid" is set only from webhook or provider read | Find every writer of `status = paid` | critical |
| 3 | Webhook authenticated | Read handler; send a call without token | critical |
| 4 | Webhook idempotent | Unique constraint on event id; replay test | high |
| 5 | Amount comes from server catalog | Read charge creation code | critical |
| 6 | Idempotency key on create/refund | Read provider client | high |
| 7 | Stale events cannot regress state | Look for timestamp/sequence comparison | medium |
| 8 | Money stored as integer cents | Inspect schema types | high |
| 9 | Raw provider events stored | Table `provider_events` exists and is written | medium |
| 10 | Reconciliation job exists and alerts | Find scheduler, last run, report output | high |
| 11 | Refund flow through provider API with record | Read refund code and table | high |
| 12 | Chargeback/MED intake has owner and deadline | Read runbook or code | high |
| 13 | Access released in one idempotent function | Search for duplicated grant logic | high |
| 14 | Dunning schedule and grace period defined | Read config/jobs | medium |
| 15 | Provider keys are secrets, sandbox/prod separated | Check env and CI | critical |
| 16 | Provider behind an interface | Count imports of provider SDK | low |
| 17 | Fees/limits not hardcoded | Grep for percentages or day counts of settlement | medium |
| 18 | Card logs redacted | Check logger config | high |
| 19 | Checkout page scripts pinned, CSP present | Inspect headers and tags | medium |
| 20 | Sandbox test matrix exists in CI | Read tests | medium |
| 21 | Business category allowed by provider | Ask provider; check written approval | high |
| 22 | Pix txid generated by you and mapped to order | Read Pix creation code | medium |
| 23 | Boleto never releases goods before payment | Read grant logic | high |
| 24 | Webhook endpoint monitored (non-2xx and silence alerts) | Check alerting config | medium |

## Plan: what this department delivers
- **foundation:** payment brief; provider decision; sandbox account; schema (`references/schema.md`); secrets; state machine; webhook endpoint with event store.
- **mvp:** one-off Pix and card (and boleto if needed) end to end in sandbox then production; access release function; refund; daily reconciliation; basic dunning e-mails; test matrix.
- **growth:** Pix Automático or card subscriptions with dunning; split and recipient onboarding; chargeback/MED runbook; settlement reconciliation with accounting; second provider behind the same interface.

Decisions the user usually has to make: provider (recommend the one that covers your methods, sandbox and your business category in writing), Pix Automático vs card for recurring, grace period, who pays gateway fees, marketplace liability. Dependencies: `nota-fiscal` (issue invoice on `paid`), `whatsapp` (payment reminders), `seguranca-conformidade` (secrets, logs), `modelar-banco` (schema), infra-operacao department (alerts).

## Anti-patterns
- Marking an order paid on the redirect back from checkout. Use the webhook plus a provider read.
- One static Pix QR for all orders. Use one dynamic charge per order.
- Computing installment interest in your code. Use the provider's schedule.
- Floating-point amounts. Use integer cents.
- Handling webhooks inline with slow business logic, causing timeouts and queue pauses. Store, ack, process async.
- Retrying a failed create-charge call without an idempotency key, creating duplicate charges.
- Granting access in both the webhook and the success page.
- Copying fee tables into code or docs as facts. Link the provider page.
- Manual transfers for marketplace payouts. Use provider split.

## Handoffs
- `nota-fiscal`: receives `paid` events and charge data to issue the invoice.
- `whatsapp`: receives dunning and payment-confirmation messages to send.
- `seguranca-conformidade`: secrets, log redaction, LGPD for customer CPF/CNPJ.
- `modelar-banco`: reviews the ledger schema and indexes.
- `pagamentos-polar`: the alternative for international digital sales.

## Sources
- [Guia do Pix Automático (BCB, v1.0)](https://www.bcb.gov.br/content/estabilidadefinanceira/pix/guia_pix_automatico.pdf) — roles, authorization journeys, 2 to 10 day scheduling, retry and cancellation rules.
- [Bancos passam a oferecer Pix Automático (Agência Brasil, 2025-06)](https://agenciabrasil.ebc.com.br/economia/noticia/2025-06/bancos-passam-oferecer-pix-automatico-partir-desta-segunda) — launch on 16 June 2025, payer authorizes once.
- [Nova regra do Pix amplia prazo para contestar golpe (Agência Brasil, 2026-09)](https://agenciabrasil.ebc.com.br/economia/noticia/2026-09/nova-regra-do-pix-amplia-prazo-para-contestar-golpe) — MED contest period 30 to 80 days from 1 Sept 2026, IN BCB 766.
- [API Pix (BCB, OpenAPI)](https://github.com/bacen/pix-api) — cob, cobv, rec, webhook endpoints, txid 26 to 35 alphanumeric, mTLS note.
- [Stripe: Pix payments](https://docs.stripe.com/payments/pix) — Pix Automático mandates, refund window, disputes, prohibited MCCs, IOF note.
- [Asaas: visão geral](https://docs.asaas.com/docs/visao-geral), [eventos de webhooks](https://docs.asaas.com/docs/eventos-de-webhooks), [Pix Automático vs Assinaturas](https://docs.asaas.com/docs/diferen%C3%A7a-entre-pix-autom%C3%A1tico-e-assinaturas) — capabilities, at-least-once delivery, persist-id-then-200 flow.
- [Pagar.me docs](https://docs.pagar.me/docs/overview-principal) — methods, recurrence, split, tokenizecard.js.
- [Mercado Pago: Checkout API Orders](https://www.mercadopago.com.br/developers/pt/docs/checkout-api-orders/overview) — methods, notifications, integration steps.
- [iugu: introduction](https://dev.iugu.com/docs/introduction-to-iugu) — methods, subscriptions, split, triggers.
- [Efí: API Pix](https://dev.efipay.com.br/docs/api-pix/) — Pix cob/cobv, boleto, subscriptions, split.
- [PCI SSC: about](https://www.pcisecuritystandards.org/about_us/) — who maintains PCI DSS and who enforces.
- [PCI SSC blog: SAQ A eligibility FAQ](https://blog.pcisecuritystandards.org/faq-clarifies-new-saq-a-eligibility-criteria-for-e-commerce-merchants) — iframe vs redirect, script-attack requirement, 1 April 2025.

## Open questions (could not be confirmed from official pages)
- Whether each provider currently offers Pix Automático in production, and its fee: check each provider page.
- Idempotency header names and semantics for Mercado Pago, Pagar.me, Iugu, Efí.
- Card installments support for Stripe in Brazil (page could not be opened).
- Whether a payer can be a legal entity in Pix Automático (one news report says only individuals; BCB guide not conclusive on this point).
- Consumer withdrawal and refund obligations: needs lawyer review.
