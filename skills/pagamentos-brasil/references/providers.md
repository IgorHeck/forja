# Provider comparison (capabilities only)

Read when: choosing or switching a Brazilian payment provider. Every cell comes from the provider's official documentation as read during research; "?" means the page opened did not confirm it (check before deciding). No prices, fees or settlement days are listed on purpose: they change, so open each provider's current pricing page and ask the user to confirm.

| Capability | Asaas | Mercado Pago | Pagar.me | Stripe (Brazil) | iugu | Efí |
| --- | --- | --- | --- | --- | --- | --- |
| Pix (dynamic charge) | yes | yes (needs registered Pix keys) | yes | yes (via partner Ebanx; some MCCs prohibited) | yes | yes (cob and cobv) |
| Pix Automático | documented (own pages, two creation modes) | ? | ? (not on overview) | yes (mandates, 3-day pre-debit notice) | ? | ? |
| Boleto | yes | yes | yes | yes (docs list it for BR) | yes | yes (boleto, carnê) |
| Credit card | yes | yes | yes | yes | yes | yes (payment links, checkout) |
| Installments (parcelamento) | ? (check) | yes (docs mention installments in methods) | ? (not on overview) | ? (page not opened) | yes | ? |
| Subscriptions | yes | ? | yes (plans, prepaid and postpaid) | yes (Billing, with Pix Automático in Checkout subscription mode) | yes (with proration) | yes |
| Split / marketplace | yes | yes (marketplace setups) | yes (recipients, split orders) | yes (Connect; invite for Brazil) | yes | yes (including Split Pix) |
| Tokenization / hosted fields | ? (check) | yes (secure card collection) | yes (tokenizecard.js) | yes (Elements, Checkout) | ? | ? |
| Webhooks | yes (at-least-once, event id) | yes | yes | yes | yes ("triggers") | ? |
| Sandbox | yes | yes (test mode) | yes (simulators) | yes (test mode) | ? | ? |
| Idempotency documented | webhooks guide | ? | listed as feature | yes (Idempotency-Key) | ? | ? |
| Invoice (NFS-e) helper | yes (invoices) | ? | ? | no | ? | ? |

## How to choose
1. List the methods you really need in month 1 (Pix, card, boleto) and in month 6 (recurring, split).
2. Eliminate providers that do not accept your business category. Clinic or health products: Stripe's Pix page lists medical services, hospitals and medical labs as prohibited for Pix. Get a written answer from every candidate.
3. Prefer the provider whose recurring model matches yours: card subscriptions, or Pix Automático (authorization + charges).
4. Check sandbox quality: can you simulate paid, expired, refunded and chargeback events?
5. Check the payout schedule and the KYC time on the provider's page; ask the user to confirm numbers.
6. Keep the integration behind your own interface so you can change later.

## Notes per provider
- **Asaas:** Subscription with billing type Pix is not Pix Automático. Pix Automático has `MANUAL` (your app creates each charge) and `SUBSCRIPTION` creation modes. Webhooks may arrive more than once: persist the event id, return 200, process later.
- **Mercado Pago:** Orders API (Checkout Transparente) lists credit card, Pix, boleto and Caixa virtual debit card for Brazil; Pix needs registered keys.
- **Pagar.me:** v5 docs list recurrence (plans, subscriptions, invoices), recipients and split, webhooks, simulators, tokenizecard.js and 3DS.
- **Stripe:** Pix settles per account country; refund window and dispute rules are on its Pix page; Brazilian consumers pay IOF on cross-border Pix per Stripe's page (rate is set by authorities, check).
- **iugu:** Pix, bank slip, card and installments; subscriptions with proration; split; webhooks called triggers.
- **Efí:** Pix API (cob, cobv), Open Finance payment initiation, boleto, carnê, subscriptions, split.

## Sources
- https://docs.asaas.com/docs/visao-geral
- https://docs.asaas.com/docs/diferen%C3%A7a-entre-pix-autom%C3%A1tico-e-assinaturas
- https://www.mercadopago.com.br/developers/pt/docs/checkout-api-orders/overview
- https://docs.pagar.me/docs/overview-principal
- https://docs.stripe.com/payments/pix
- https://docs.stripe.com/payments/payment-methods/payment-method-support
- https://dev.iugu.com/docs/introduction-to-iugu
- https://dev.efipay.com.br/docs/api-pix/
