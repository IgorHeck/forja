---
name: emails
description: "E-mail department: transactional and marketing e-mail with React Email templates and Resend (or any SMTP/API provider). Covers template structure and client compatibility, plain-text versions, pt-BR content, async sending with idempotency and retries, bounce and complaint webhooks with suppression lists, domain setup (SPF, DKIM, DMARC, subdomains), Gmail/Yahoo bulk-sender rules, one-click unsubscribe, LGPD consent and opt-out, and keeping health data out of messages. Triggers: e-mail, email, template de e-mail, React Email, Resend, e-mail transacional, newsletter, SPF, DKIM, DMARC, entregabilidade, spam, bounce, descadastrar, unsubscribe, lembrete de consulta, e-mail de boas-vindas, redefinição de senha, deliverability, transactional email, send email. Not for: WhatsApp/SMS/push or multi-channel routing (notificacoes, whatsapp), login flows themselves (auth), background job mechanics (jobs-filas), legal text of consent (lgpd, documentos-legais)."
license: MIT
metadata:
  department: backend-integracoes
  argument-hint: "[review|plan] <e-mail to build, or path to e-mail code>"
  forja-version: "0.1.0"
---

# E-mail

This department owns every e-mail the product sends: how it is written (React Email components), how it is sent (provider, queue, retries), how it reaches the inbox (domain authentication, reputation, bounces) and how it respects the person (consent, opt-out, no sensitive data). The outcome it guarantees: messages render well in major clients with a plain-text twin, are sent asynchronously and exactly once per business event, arrive from an authenticated domain, and stop for people who bounced, complained or opted out.

## When to use
- Creating templates: welcome, e-mail verification, password reset, invitation, appointment confirmation and reminder, invoice, newsletter.
- Choosing and wiring a provider (Resend by default), sending from a queue, handling provider webhooks.
- Setting up or auditing the sending domain (SPF, DKIM, DMARC) or fixing messages that land in spam.
- Adding unsubscribe, preferences and consent handling for non-essential e-mail.

**Not for:** WhatsApp, SMS, push, chat alerts or routing one event to several channels (`notificacoes`, `whatsapp`); the auth flows that trigger verification and reset e-mails (`auth`); queue and worker internals (`jobs-filas`); the wording of consent and privacy documents (`lgpd`, `documentos-legais`).

## Modes
- **build** — produces the template components, the send function with queue integration, webhook handler, suppression logic and DNS checklist
- **review** — audits e-mail code, templates and domain setup; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of e-mail for a new project; output follows the Department Plan in the same contract

## Core principles
1. **Two kinds of e-mail, two rule sets.** Transactional (the user asked for it or needs it to use the service: verification, reset, appointment confirmation, receipt) versus marketing and lifecycle (news, promotions, re-engagement). They differ in consent, unsubscribe, tracking and sending domain. Never mix a promotion into a transactional message.
2. **Sending is a side effect of a business event, not of an HTTP request.** Enqueue it, send it from a worker, make it idempotent.
3. **Reputation is an asset you can lose in a week.** Authenticate the domain, send only to people who want the message, remove bounces and complaints at once, and keep transactional and marketing streams apart.
4. **Health data does not belong in e-mail.** E-mail is unencrypted in transit between many servers in many cases and lives forever in inboxes; carry a link and a minimal sentence, not clinical content.
5. **Use the components, not hand-written HTML.** Email clients are a hostile rendering environment; React Email's components encode the workarounds.

## Workflow (build)
1. Read the Project Profile (stack, provider, volume, audience, languages). List every e-mail the product will send and classify each as transactional or marketing. Result: an inventory table (name, trigger event, type, recipient, locale, contains personal data?).
2. Set up the domain (Rules 21-28): a sending subdomain (for example `mail.example.com.br` for transactional and `news.example.com.br` for marketing), SPF, DKIM, DMARC at `p=none` with reports. Result: the provider shows the domain verified.
3. Create the templates with React Email (Rules 1-12), one component per e-mail with typed props and `PreviewProps`; run the preview server and check each in the browser.
4. Implement `sendEmail(template, to, props, idempotencyKey)` that renders HTML and plain text, sets headers and calls the provider (Rules 13-20). Enqueue from the business code (see `jobs-filas`); never call the provider inside a request handler.
5. Add the provider webhook endpoint: verify signature, store events, suppress hard bounces and complaints (Rules 29-33).
6. For marketing e-mail add unsubscribe link and one-click headers, preference storage and consent record (Rules 34-42).
7. Test: render snapshot per template, plain-text check, a link checker, a send to a test inbox, and a failing-provider test (retry, no duplicate).
8. Summarize: templates built, DNS records the user must add (list them exactly), decisions left.

## Rules

### Templates (React Email)
1. Build each e-mail as a React component with a typed props interface and a `PreviewProps` object so the preview server can render it. The preview command is `email dev --dir emails --port 3000` (from the `react-email` package; scaffold with `npx create-email@latest`). Keep templates in one folder (`emails/`) in the repository.
2. Wrap content in `Html` (set `lang="pt-BR"` for Portuguese), `Head`, `Body`, and one `Container` (built-in max width 37.5em). Put `Preview` (the inbox preheader text) first inside `Body`. Use `Section`, `Row`, `Column` for layout.
3. Style with the `Tailwind` component and `pixelBasedPreset` (clients do not support `rem`). Put `<Head />` inside `<Tailwind>`. Do not use flexbox, grid, CSS or Tailwind media queries, or `dark:`/`light:` variants: most clients ignore them. Layout is tables, which the components generate.
4. Always add `box-border` to `Button`, `border-solid` (or dashed) wherever a border is used, and reset other sides before a single-side border; email clients do not inherit these.
5. Images: PNG or JPG only (SVG and WEBP render badly in several clients), absolute `https` URLs on a reliable CDN, explicit `width` and `height`, and meaningful `alt` text (empty `alt=""` only for decoration; never for an image inside a link). Local images live in `emails/static` for the preview and need a production base URL.
6. Keep each message under about 102 KB of HTML; Gmail clips longer ones, hiding the footer and tracking pixel.
7. Write for accessibility: one `h1`, descriptive link text ("Confirmar consulta", not "clique aqui"), text contrast of at least 4.5:1, `role="presentation"` on hand-made layout tables.
8. Primary action is one button plus the raw URL below it as text, so it works when buttons fail. Tell the user what to do if they did not request the message.
9. Always send a plain-text alternative. Render it with `render(<Component {...props} />, { plainText: true })`, or let the Resend Node SDK generate both from the `react` option.
10. Content: first line says what and why; subject under about 60 characters, specific, no spam triggers (all caps, repeated exclamation marks); sender name is the clinic or product, not "noreply" when replies are useful (set `replyTo` to a monitored address); include sender identification and a way to contact support in the footer.
11. Never write template placeholders like `{{name}}` in JSX; use props. Never concatenate untrusted strings into HTML; React escapes text for you, but do not use `dangerouslySetInnerHTML` with user input.
12. Localization: pass the locale as a prop and use the same i18n library as the app (next-intl, react-i18next and react-intl are supported by the React Email guidance); format dates and currency with `Intl` for `pt-BR`; set `lang` and `dir` on `Html`.

### Sending and reliability
13. Send only from a server with the API key in an environment variable (`RESEND_API_KEY`); never expose it to the browser. Use a restricted key if the provider offers sending-only keys, and one key per environment.
14. Enqueue the send as a job carrying the template name, recipient, props (ids, not full records) and an idempotency key built from the business event (for example `appointment-reminder:<appointmentId>:<date>`). Do not send from inside a request or a database transaction.
15. Use the provider's idempotency support: Resend accepts an `Idempotency-Key` header per send request, unique per request, that expires after 24 hours and is at most 256 characters. Also deduplicate in your own database (a `email_log` row with a unique key) so retries after 24 hours cannot duplicate.
16. Retry only transient failures: network errors, 429 and 5xx responses, with exponential backoff and jitter (for example 5 attempts over about 30 minutes), honoring `Retry-After`. Do not retry 4xx validation errors; log them and alert. Resend's default is 10 requests per second per team, returning 429 above it, so rate-limit your workers to stay under it.
17. Respect limits: up to 50 recipients per request in Resend, attachments up to 40 MB total after encoding. Send one message per recipient for personalized or transactional mail so recipients never see each other and one bad address does not fail the rest.
18. Do not wait for the provider's reply inside authentication callbacks: an awaited send changes the response time and reveals whether an account exists (see `auth`).
19. Store an `email_log` row per send: id, template, recipient hash or id, provider message id, status, timestamps, error. Do not store the rendered body of messages that contain personal data longer than needed.
20. Transactional e-mail must still send to a user who unsubscribed from marketing, but not to an address on the hard-bounce or complaint suppression list.

### Domain and deliverability
21. Send from a domain you own, not a shared or free one. Use a subdomain (Resend recommends this) so the sending reputation is isolated from the main domain, and separate subdomains for transactional and marketing streams.
22. SPF: one TXT record per sending domain that lists only the providers you use (a domain can have only one SPF record; more than one breaks it), ending in `~all` or `-all`, and staying under 10 DNS lookups.
23. DKIM: enable provider-generated DKIM with a 2048-bit key (Google requires at least 1024 and recommends 2048 when the DNS provider supports it); rotate when the provider advises.
24. DMARC: publish a TXT record at `_dmarc.<domain>`. Start with `v=DMARC1; p=none; rua=mailto:<monitored address>` to collect reports, fix every legitimate source that fails alignment, then move to `p=quarantine` and later `p=reject`. The visible `From` domain must align with the SPF or DKIM domain.
25. Use a custom Return-Path subdomain if the provider supports it and keep TLS on. A dedicated IP is only worth it at high, steady volume; shared IPs managed by a good provider are better for a new clinic product.
26. Warm up a new domain: start with small volumes to engaged recipients and increase gradually over weeks; follow the provider's warm-up plan. Never import a purchased or old list.
27. Google's bulk-sender rules (more than 5,000 messages a day to Gmail; other large mailbox providers publish similar ones, not verified here) require SPF, DKIM and DMARC, valid forward and reverse DNS, TLS, one-click unsubscribe for marketing, and a spam rate under 0.30% in Google Postmaster Tools (aim for under 0.10%). A small product should follow them from day one.
28. Monitor: provider dashboard (bounce and complaint rates), Google Postmaster Tools for the domain, DMARC aggregate reports (a free parser or service), and alert when the bounce rate passes about 2% or complaints pass about 0.1%.

### Bounces, complaints, webhooks
29. Register a webhook for the delivery events you act on. Resend's e-mail events include `email.sent`, `email.delivered`, `email.delivery_delayed`, `email.bounced`, `email.complained`, `email.failed`, `email.suppressed`, `email.opened`, `email.clicked`, `email.received` and `email.scheduled`.
30. Verify the signature before trusting the payload, on the raw body: with the Resend SDK use `resend.webhooks.verify({ payload, headers, webhookSecret })`, which needs the `svix-id`, `svix-timestamp` and `svix-signature` headers and throws if invalid. Re-stringifying parsed JSON breaks verification, so read the body as text.
31. Respond with a 2xx quickly, do the work in a queue, and deduplicate by event id. The provider retries failed deliveries up to 8 times over roughly a day (5 s, 5 min, 30 min, 2 h, 5 h, 10 h, 10 h) and lets you replay events.
32. On a hard bounce or a complaint, add the address to a `suppressions` table immediately and check it before every send. On soft bounces, retry a few times, then suppress after repeated failures. Never remove an address from suppression because a user "asks nicely" without confirming they own it.
33. Show users a clear message in the product when their address is suppressed ("não conseguimos entregar e-mails para este endereço") so they can fix it.

### Marketing, consent and opt-out (LGPD)
34. Decide and record the legal basis per message type (consent, legitimate interest or contract performance; see `lgpd`). Transactional messages needed to deliver the service rest on contract or legal obligation; newsletters and promotions normally need consent or a documented legitimate-interest assessment. This needs the lawyer or DPO.
35. Consent is revocable at any time by a simple expressed act (LGPD art. 8, par. 5; art. 18, item IX). Every marketing e-mail carries a visible unsubscribe link, and the unsubscribe takes effect without login and without questions.
36. Add one-click unsubscribe headers to marketing mail: `List-Unsubscribe: <https://.../unsubscribe?token=...>` and `List-Unsubscribe-Post: List-Unsubscribe=One-Click` (RFC 8058), using a signed, per-recipient token, handled by a POST endpoint that needs no authentication. Process opt-outs within a day and store the timestamp.
37. Keep a `consent_records` or preferences table (subject, purpose, text shown, date, channel, revocation date) and a preference page by topic (agenda reminders, news, billing). A revoked consent is never silently re-created by an import or a form default; no pre-ticked boxes.
38. Tracking pixels and link-click tracking: off for transactional messages (Resend suggests leaving tracking off for password resets and similar); on only for marketing, and disclose it in the privacy notice. Opens are unreliable anyway because of mail-privacy features.
39. Do not buy lists; do not e-mail patients for marketing only because they are in the clinic's database without a basis that the clinic can show.
40. Each message identifies the sender (name, legal entity) and how to reach support or the clinic's data protection contact (`encarregado`).
41. Open question: this skill found no ANPD guidance specific to e-mail marketing; ask the user's lawyer how the clinic should treat existing patients versus prospects.
42. Unsubscribing from marketing never blocks transactional messages (reset, verification, receipts, appointment changes), but offer a way to turn off optional appointment reminders.

### Health and personal data
43. Subjects and previews carry no clinical information (diagnosis, exam type, treatment, specialty that reveals a condition). Body text is minimal ("Você tem uma consulta amanhã, às 14h, na Clínica X"), with a link to the authenticated portal for details. Whether even the appointment time and clinic name may appear is a decision with the clinic and the DPO.
44. Links in e-mail that open personal pages use signed, single-use or short-lived tokens, are `https`, and still require login for anything sensitive. Never put a CPF, record number or token for a record in the URL query without expiry.
45. Never put user-controlled text into `From`, `To`, `Subject` or custom headers without stripping CR and LF characters (header injection); validate recipient addresses with a library and normalize case.
46. Never attach clinical documents. Send a link to the portal instead; if an attachment is unavoidable (for example a receipt), it contains only what the recipient needs.

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Sending domain verified; SPF has one record; DKIM passes; DMARC published | `dig TXT <domain>`, `dig TXT _dmarc.<domain>`; provider dashboard; send a test to a Gmail account and view "Show original" | high |
| 2 | DMARC policy progression is planned (none, quarantine, reject) and reports are read | Read DNS and the report mailbox owner | medium |
| 3 | Transactional and marketing use different subdomains/streams | Read provider domain list and `from` addresses in code | medium |
| 4 | API key only on the server, one per environment, not in the repo or client bundle | grep for `RESEND_API_KEY` and `re_`; inspect the client bundle | critical |
| 5 | Sending happens in a worker/queue, not in a request or transaction | Read call sites of `sendEmail` | high |
| 6 | Idempotency: key per business event, plus a unique database record | Read `sendEmail`; force a retry in a test | high |
| 7 | Retries only for 429/5xx with backoff and jitter; 4xx logged | Read retry policy | medium |
| 8 | Webhook verifies signature on the raw body | Read the endpoint; send an unsigned request locally | critical |
| 9 | Hard bounces and complaints suppress the address and are checked before every send | Read suppression table and send path | high |
| 10 | Every template has a plain-text version | Inspect sent message or render with `plainText: true` | medium |
| 11 | Templates use components, `pixelBasedPreset`, no flexbox/grid/media queries, PNG/JPG images with alt | Read templates; open preview | low |
| 12 | HTML size under about 102 KB | Render and check length | low |
| 13 | Marketing mail has a visible unsubscribe link and one-click headers (List-Unsubscribe, List-Unsubscribe-Post) | Inspect headers of a sent marketing message | high |
| 14 | Opt-out and consent are stored with timestamps and honored across all lists | Read the preferences table and sending filter | high |
| 15 | No clinical data in subject or body; links need login | Read each template's props and copy | critical |
| 16 | Tracking pixels and click tracking off for transactional messages | Read provider domain or message settings | medium |
| 17 | No user input in headers without CR/LF stripping; recipients validated | Read the send function | medium |
| 18 | Verification and reset links are signed, expiring and single use | Read the token generator (see `auth`) | high |
| 19 | `email_log` exists; failures and bounce rate alert someone | Read logging and alert config | medium |
| 20 | `Html` lang matches locale; dates and currency formatted for pt-BR | Read templates | low |
| 21 | Local and staging environments cannot send to real patients | Read provider config per environment (use a catch-all inbox or a sandbox domain) | high |

## Plan: what this department delivers
- **Foundation:** provider account and verified sending subdomain; SPF, DKIM, DMARC at `p=none`; template folder with a shared layout (header, footer, brand colors); `sendEmail` with queue and idempotency; `email_log` and `suppressions` tables; webhook endpoint with signature check; staging safety (catch-all).
- **MVP:** templates for verification, password reset, invitation, appointment confirmation, reminder and cancellation, receipt; plain text twins; preview and snapshot tests; bounce and complaint handling; alert on bounce rate; staff-facing notifications by e-mail where needed (see `notificacoes`).
- **Growth:** marketing stream on its own subdomain with unsubscribe, preference center and consent records; DMARC moved to `p=quarantine` then `p=reject`; Postmaster Tools monitoring; A/B tests of subject lines; localization beyond pt-BR; optional visual editor (`@react-email/editor`) for clinic-authored newsletters; provider failover if volume justifies it.
- **Decisions the user must make:** provider (recommendation: Resend, simple API and React Email support; alternatives with SMTP such as Amazon SES for cost at volume); sending subdomains and brand name; which reminders are on by default; whether any marketing e-mail exists at MVP (recommendation: no, transactional only); legal basis wording with a lawyer. Open question: Resend's current pricing, free-tier limits and API-key permission levels were not verified here; check the provider's pricing page before committing.
- **Dependencies:** `auth` (verification and reset triggers), `jobs-filas` (queue), `lgpd` (basis, consent, retention), `documentos-legais` (privacy notice text), `segredos-config` (API keys), `observabilidade` (alerts), `notificacoes` (multi-channel).

## Anti-patterns
- Sending inside the HTTP request and failing the signup when the provider is slow; enqueue instead.
- Hand-written table HTML pasted from a blog; use the component library and test in the preview.
- One domain and one stream for everything, so a newsletter complaint blocks password resets.
- `noreply@` as the only contact, with no support route and no unsubscribe.
- Ignoring bounces; sending to the same dead address for months destroys reputation.
- Clinical details in the subject line "so the patient sees it quickly".
- Re-adding unsubscribed people from an old export or a CRM sync.
- Rendering a different design for dark mode with `dark:` classes; unsupported, test with inverted colors instead.
- Testing only in the browser preview; also open it in Gmail, Outlook and a phone client (check feature support on caniemail.com).
- Trusting an unsigned webhook because "only the provider knows the URL".

## Handoffs
- `jobs-filas`: the queue, worker, retry and dead-letter plumbing for sends and webhook processing.
- `auth`: verification, reset and invitation e-mails (this skill builds them; `auth` owns the tokens and rules).
- `notificacoes`: when an event goes to several channels; e-mail becomes one channel there.
- `whatsapp`: appointment reminders by WhatsApp instead of or in addition to e-mail.
- `lgpd`, `documentos-legais`: legal basis, consent text, privacy notice, retention of e-mail logs.
- `segredos-config`: provider keys and webhook secrets.
- `seguranca`: header injection, link tokens, webhook verification review.
- `observabilidade`: bounce, complaint and queue-lag alerts.
- `testar-webapp`: end-to-end tests that read the e-mail (local SMTP catcher or provider sandbox) to follow a verification link.

## Sources
- [React Email skill and docs (resend/react-email, MIT)](https://github.com/resend/react-email) — components, `pixelBasedPreset`, styling rules, required classes, rendering to HTML and plain text, sending, i18n, 102 KB clipping, accessibility; read from `skills/react-email/SKILL.md` and its references in the local clone; rewritten in my own words.
- [Resend: Send Email API](https://resend.com/docs/api-reference/emails/send-email) — 50 recipients, 40 MB attachments, tags, headers, Idempotency-Key (24 h, 256 characters).
- [Resend: Domains](https://resend.com/docs/dashboard/domains/introduction) — subdomain recommendation, tracking per domain, DMARC and BIMI guidance.
- [Resend: Webhook event types, verification and retries](https://resend.com/docs/webhooks/event-types.md) — event names, `resend.webhooks.verify`, svix headers, 8 retry attempts.
- [Resend: Rate limit](https://resend.com/docs/api-reference/rate-limit) — 10 requests per second per team by default, 429 and Retry-After.
- [Google: Email sender guidelines](https://support.google.com/a/answer/81126) — SPF, DKIM (1024 minimum, 2048 recommended), DMARC, TLS, spam rate under 0.30%, one-click unsubscribe headers.
- [LGPD, Lei 13.709/2018](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm) — art. 8 par. 5 (consent revocable at any time), art. 18 item IX, art. 7 item IX.
