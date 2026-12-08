# Product analytics — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [Amplitude - Plan your taxonomy](https://amplitude.com/docs/data/data-planning-playbook) - naming consistency, object-action events, properties with one meaning, fewer events with properties.
- [Twilio Segment - Tracking plan best practices](https://www.twilio.com/docs/segment/protocols/tracking-plan/best-practices) - business goals first, static event names, fixed property keys, plan as single source of truth.
- [PostHog - Group analytics, frontend vs backend](https://posthog.com/tutorials/frontend-vs-backend-group-analytics) - groups per event on the server, groupIdentify, reset on logout.
- [PostHog - Privacy and GDPR compliance](https://posthog.com/docs/privacy/gdpr-compliance) - self-hosting responsibilities, EU cloud, cookieless mode, avoiding PII, opt-out.
- [Plausible - Data policy](https://plausible.io/data-policy) - cookieless counting and daily-rotating hash, self-hosting option.
- [Amplitude - North Star playbook](https://amplitude.com/books/north-star) - North Star Metric as a single unifying measure with input metrics.
- [Lei 13.709/2018 (LGPD)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) - principles of purpose and necessity (art. 6), legal bases (art. 7), consent requirements and revocation (art. 8).
- [ANPD - Guia orientativo: Cookies e proteção de dados pessoais](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-orientativo-cookies-e-protecao-de-dados-pessoais.pdf) - cookie categories, banner expectations; the PDF itself could not be opened, so details come from the summary below (see open question in rule 18).
- [Lefosse - ANPD publica guia orientativo sobre cookies](https://lefosse.com/noticias/anpd-publica-guia-orientativo-sobre-o-uso-de-cookies) - law-firm summary: publication 18 Oct 2022, cookie criteria, legitimate interest for audience measurement, banner rules.
