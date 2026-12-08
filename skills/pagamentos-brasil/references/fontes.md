# Pagamentos Brasil — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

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
