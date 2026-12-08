# E-mail — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [React Email skill and docs (resend/react-email, MIT)](https://github.com/resend/react-email) — components, `pixelBasedPreset`, styling rules, required classes, rendering to HTML and plain text, sending, i18n, 102 KB clipping, accessibility; read from `skills/react-email/SKILL.md` and its references in the local clone; rewritten in my own words.
- [Resend: Send Email API](https://resend.com/docs/api-reference/emails/send-email) — 50 recipients, 40 MB attachments, tags, headers, Idempotency-Key (24 h, 256 characters).
- [Resend: Domains](https://resend.com/docs/dashboard/domains/introduction) — subdomain recommendation, tracking per domain, DMARC and BIMI guidance.
- [Resend: Webhook event types, verification and retries](https://resend.com/docs/webhooks/event-types.md) — event names, `resend.webhooks.verify`, svix headers, 8 retry attempts.
- [Resend: Rate limit](https://resend.com/docs/api-reference/rate-limit) — 10 requests per second per team by default, 429 and Retry-After.
- [Google: Email sender guidelines](https://support.google.com/a/answer/81126) — SPF, DKIM (1024 minimum, 2048 recommended), DMARC, TLS, spam rate under 0.30%, one-click unsubscribe headers.
- [LGPD, Lei 13.709/2018](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm) — art. 8 par. 5 (consent revocable at any time), art. 18 item IX, art. 7 item IX.
