---
name: whatsapp
description: "Integrate WhatsApp through the official WhatsApp Business Platform (Cloud API) for notifications, appointment reminders and confirmations, support and payment messages in Brazil. Covers Meta business verification, template categories (utility, marketing, authentication), the 24-hour customer service window, opt-in and opt-out, webhooks for delivery and read status, messaging limits and quality, BSP vs direct Cloud API, LGPD consent, fallback to SMS or e-mail, and why unofficial libraries must never be used. Triggers: WhatsApp, API oficial do WhatsApp, Cloud API, template de mensagem, lembrete de consulta, confirmação de agendamento, janela de 24 horas, opt-in, opt-out, webhook do WhatsApp, número banido, BSP; WhatsApp Business Platform, send WhatsApp messages, appointment reminders. Not for: chatbot AI design, payments (see pagamentos-brasil)."
license: MIT
metadata:
  department: brasil
  argument-hint: "[review|plan] <use case, e.g. clinic reminders, or repo path>"
  forja-version: "0.2.0"
---

# WhatsApp (official Business Platform)

This department owns every message a product sends or receives through WhatsApp: account setup, templates, consent, webhooks, limits and fallbacks. Outcome: messages are delivered through the official Cloud API, only to people who opted in, every status is tracked, and the business number is protected from bans.

## When to use
- Sending appointment reminders, confirmations, payment notices, support replies or codes by WhatsApp.
- Choosing between the Cloud API directly and a Business Solution Provider (BSP).
- Auditing templates, consent records, webhook handling and quality.

**Not for:** designing conversational AI agents; charging customers (see `pagamentos-brasil`); SMS or e-mail design in itself, except as fallback; legal advice on consent.

## Modes
- **build** — sets up and implements the integration: account checklist, template catalogue, send service, webhook handler, consent store, fallbacks.
- **review** — audits WhatsApp usage in an existing system; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of messaging for a new project; output follows the Department Plan in the same contract

## Core principles
1. **Official channel only.** The platform's terms and enforcement can remove access; an unofficial client puts the number and the business at risk.
2. **Consent first.** No message without recorded opt-in, and opt-out is honored immediately everywhere.
3. **Templates are the product surface.** Outside the 24-hour window only approved templates can be sent, so design, category and wording are engineering work.
4. **Statuses are events, not facts.** Delivery and read statuses arrive late, duplicated and sometimes never; the system must work without them.
5. **Quality is capacity.** Blocks and reports reduce limits and can pause templates; send less, send relevant.
6. **Meta rules, prices and limits change.** Link the official page; never hardcode.

## Workflow (build)
1. Read the Project Profile; list message types (reminder, confirmation, payment, support), languages, volume per day, who the sender is (clinic, SaaS). Result: a message catalogue with category guess per message.
2. Decide the route with `references/setup-and-routes.md` (direct Cloud API vs BSP). Result: decision recorded; owner of the Meta Business portfolio named.
3. Complete account prerequisites: Meta Business portfolio, business verification when needed, WhatsApp Business Account, phone number and display name. Result: checklist in `references/setup-and-routes.md` ticked.
4. Create the consent model (`references/consent-and-templates.md`): `contact_consents`, `opt_out`. Result: no send function works without a consent lookup.
5. Create and submit templates; store `template_name`, language, category, status. Result: all required templates `APPROVED` in the test account.
6. Implement the send service: one function per message type, building the template payload, with idempotency on your side and a stored `wamid` per message. Result: a send creates one `outbound_messages` row.
7. Implement the webhook endpoint: verification handshake, signature check, store raw event, ack 200, process async, update statuses, handle inbound messages and opt-outs. Result: replaying an event is harmless.
8. Implement fallbacks (e-mail or SMS) and the failure rules. Result: a failed template send triggers the fallback within the defined delay.
9. Monitor quality and limits; alert on template pause, tier change, error spikes. Result: dashboard or alert exists.
10. Show the user the go-live list (verified business, permanent token in secret store, webhook URL, templates approved, consent text) and wait for explicit confirmation before messaging real people.

## Rules

### Official platform and bans
1. Use only the WhatsApp Business Platform (Cloud API) or a BSP built on it. Never use unofficial libraries or automation of the regular app or WhatsApp Web (for example libraries that emulate a session by QR code): the messaging policy lets WhatsApp limit or remove access for violations, and the number and its history can be lost. The policy page does not name unofficial clients explicitly; the rule is the conservative reading and the user must accept it.
2. Never send unsolicited bulk messages; never buy or scrape contact lists.
3. The business platform forbids sharing customer chat information with other customers and sharing full payment card numbers or similar sensitive identifiers in messages. Never put card data or document numbers in a message.
4. Meta can change the policy without notice; review the policy page on every major release.

### Account setup
5. Create a Meta app and use a permanent access token from a **system user** with the permissions `business_management`, `whatsapp_business_messaging` and `whatsapp_business_management`, as the get-started guide describes. Never use the temporary token in production and never commit tokens.
6. Business verification affects capacity: per the messaging-limits page it is one of the paths to move from the initial 250 to 2,000 recipients per 24 hours. Start verification early (company documents match the CNPJ data).
7. Keep one number per clear purpose where possible; limits are shared at portfolio level, so a marketing burst on one number can consume capacity for appointment reminders on another.
8. Register the display name that matches the clinic or company; the template limit is higher for verified portfolios with an approved display name (templates overview).
9. Store `phone_number_id`, WABA id and app secret in the secret store; the app secret signs webhooks.

### Templates and categories
10. Choose the category by purpose: **utility** follows a user's action or request and must be non-promotional; **marketing** covers promotion and relationship building (mixed or unclear content is treated as marketing); **authentication** is only for one-time passcodes with specific button rules. Meta may recategorize templates; you are notified by webhook and can request a review within a limited window.
11. Appointment reminders and confirmations: the categorization page does not mention them explicitly; they are expected to be utility if the text is transactional (patient, date, time, place, confirm or reschedule) and contains no promotion. Treat the category as an open question until Meta approves it, and never add offers to a reminder.
12. Write templates with variables for name, date, time, location and a short action; avoid sensitive health details in the body (see LGPD rules); prefer neutral text such as "your appointment on 12/03 at 14:00".
13. Templates are reviewed automatically; status values include `APPROVED`, `REJECTED`, `PAUSED`; low quality or low read rates can pause or disable a template. Subscribe to `message_template_status_update` and `template_category_update` webhooks and alert on them.
14. Keep a template catalogue in the repository (name, language, category, body, variables, purpose, owner). Version templates by name suffix; edits go back through review.
15. Limits: unverified portfolios can hold 250 templates, verified ones up to 6,000; creation is capped per hour (per the templates overview). Do not generate templates dynamically per customer.
16. A template sent outside the window must be sent as a template message; a template can be sent at any time, a free-form message only inside the window.

### 24-hour window and conversations
17. The customer service window opens when the user writes or calls and lasts 24 hours, resetting at each new user message. Inside it you can send free-form messages; outside it only templates.
18. Track `window_expires_at` per contact from inbound messages. Before sending free-form text, check it; otherwise send a template that invites the user to reply.
19. Automation inside the window is allowed but must offer a prompt, clear path to a human (transfer, phone, e-mail or web support), as the policy requires.
20. Click-to-WhatsApp ads open a longer free entry-point window according to Meta's pricing page; check current terms before building on it.
21. Billing is per delivered message by category and recipient country since 1 July 2025; rates change only on the first day of January, April, July and October. Never hardcode rates; read Meta's current rate card and ask the user to confirm the budget.

### Opt-in, opt-out and LGPD
22. Message only people who gave their number and agreed to receive messages from your business; the opt-in must name the business and be clear that messages will come. Methods may be web form, SMS, IVR or signed paper form.
23. Record for each consent: contact, channel, message categories, wording version, timestamp, source (form URL, user agent or staff user), and evidence. Store in `contact_consents`; never infer consent from a phone number found in the database.
24. Ask separate consent for marketing vs transactional messages; a patient who booked an appointment can reasonably expect reminders, but marketing needs its own opt-in.
25. Honor opt-out requests made on or off WhatsApp: provide a clear way (keyword or button such as STOP/PARAR, or the clinic's channel) and block all further sends, including templates, immediately. Process inbound keywords in the webhook handler.
26. Legal basis under LGPD (Lei 13.709/2018) is chosen with a lawyer: consent or another basis for transactional messages. Health information is sensitive personal data; keep message text minimal and avoid diagnoses, procedures or results in templates. Note the open question that I could not open the law's text for this research; verify articles on planalto.gov.br.
27. Keep a retention policy for conversations and webhook payloads; honor data subject requests (access, deletion) across `outbound_messages`, `inbound_messages` and raw events.
28. Never send messages to numbers that bounced as invalid repeatedly (error rows); flag them and ask the customer to update.

### Webhooks
29. Verification: Meta calls your endpoint with `hub.mode=subscribe`, `hub.verify_token` (your chosen string) and `hub.challenge`; answer 200 with the challenge only if the token matches.
30. Every POST carries `X-Hub-Signature-256` (`sha256=<hash>`): compute HMAC-SHA256 of the raw body with the app secret and compare in constant time; reject with 4xx otherwise. Use the raw bytes, not re-serialized JSON.
31. Return 200 fast and process asynchronously. Failed deliveries are retried with decreasing frequency for up to 7 days, and duplicates can occur; deduplicate by message id plus status.
32. Status values on messages: `sent`, `delivered`, `read`, `failed` (and `played` for voice). A read can arrive without a delivered event if the user was in the chat. Never require a strict order; only move status forward.
33. On `failed`, store `errors[].code`, title and details; map codes to actions (retry, fallback, mark invalid number, template problem). Do not retry blindly.
34. Phone numbers may be absent from webhooks if a user adopts a username; Meta advises identifying users by the business-scoped user id (`user_id`). Store both and do not use the phone number as the only key.
35. Expect a payload up to 3 MB and multiple subscribed apps receiving the same events.
36. Subscribe the minimal fields: `messages`, `message_template_status_update`, `template_category_update` and account alerts.

### Limits and quality
37. New portfolios start at 250 unique recipients per rolling 24 hours outside service windows; tiers go to 2,000, 10,000, 100,000 and unlimited with automatic scaling when you use at least half the limit and keep high quality (per the messaging-limits page). Read the current value from the API field `whatsapp_business_manager_messaging_limit` or WhatsApp Manager.
38. Plan volume per day against the limit; spread sends and prioritize utility messages over marketing.
39. Watch quality signals (blocks, reports, low read rates): reduce frequency, tighten audience, fix templates. Rate quality thresholds and throughput numbers must be read from Meta's current documentation (open question: not confirmed here).
40. Add a per-contact send cap (default max 3 template messages per day, product decision) to protect quality.

### Fallbacks
41. If a message fails or stays unread past a threshold (default: no `delivered` in 30 min for a reminder due in less than 24 h), send the same information by e-mail or SMS if consent covers that channel.
42. For appointment confirmations, define the full loop: reminder at T-24 h and T-3 h (clinic decision), reply handling (confirm, cancel, reschedule), and a human task when the patient does not answer.
43. Keep channel preference per contact; stop the fallback when the user opts out of that channel.

### BSP vs direct
44. Default for a small SaaS with Meta-savvy developers: direct Cloud API (fewer layers, direct control). Choose a BSP when you need onboarding assistance for many client businesses (embedded signup), a shared inbox UI, or local support. Compare on: price transparency, markup over Meta rates, template and webhook access, data ownership and export, number portability, support in Portuguese. The get-started guide lists Tech Provider onboarding and partner solutions without details; read them before building multi-tenant onboarding.
45. If clinics are your customers and each needs its own number and verified business, treat onboarding as a product feature and decide early who owns each account (you or the clinic). Recommendation: the clinic owns its portfolio and number.

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Only the official API is used (no unofficial library) | Grep dependencies for session/QR-based WhatsApp libraries | critical |
| 2 | Consent recorded before any send | Read send path; query `contact_consents` | critical |
| 3 | Opt-out blocks all sends | Test STOP flow end to end | critical |
| 4 | Webhook signature validated on raw body | Read handler; send bad signature | critical |
| 5 | Verify-token handshake implemented | Run GET verification | high |
| 6 | Tokens and app secret in secret store | Grep repo and env | critical |
| 7 | Permanent system-user token, not temporary | Check token source | high |
| 8 | Templates cataloged with category and status | Read catalogue and API list | medium |
| 9 | Template status/category webhooks handled | Read handler | medium |
| 10 | 24-hour window tracked before free-form sends | Read send service | high |
| 11 | Webhook idempotent and async | Replay test | high |
| 12 | Status updates only move forward | Read status logic | medium |
| 13 | Failure codes mapped to actions, fallback exists | Read error handling | high |
| 14 | Message text has no sensitive health or card data | Read templates | high |
| 15 | Messaging limit and quality monitored | Find alert/dashboard | medium |
| 16 | Per-contact send cap | Read config | low |
| 17 | Users identified by BSUID where available | Read contact model | medium |
| 18 | Retention and deletion for messages | Read policy and jobs | medium |
| 19 | Rates and limits not hardcoded | Grep for values | low |
| 20 | Business verification done or planned | Ask owner | medium |

## Plan: what this department delivers
- **foundation:** use-case catalogue; route decision (direct vs BSP); Meta portfolio and verification started; consent model and text; secrets.
- **mvp:** templates approved; send service; webhook endpoint; reminder and confirmation loop; opt-out handling; e-mail fallback; basic dashboard.
- **growth:** quality and limit monitoring; SMS fallback; inbound conversation handling with human handoff; multi-clinic onboarding; analytics on confirmation rate.

Decisions the user must make: direct vs BSP (recommend direct Cloud API for the first release), who owns the number, reminder timing, SMS fallback budget, lawful basis and consent wording (with a lawyer). Dependencies: `pagamentos-brasil` (payment messages), a scheduler/jobs department, `seguranca-conformidade` (LGPD), `nota-fiscal` (invoice link).

## Anti-patterns
- Using a QR-session library "just to test". Use the Cloud API test number.
- Sending marketing inside a utility template to save a template. It is reclassified and hurts quality.
- Treating `delivered` as guaranteed for business logic. Use it as information only.
- Putting diagnoses or results in message text. Send a neutral reminder and a link behind login.
- Mass-sending to the whole base the first day. Respect tier limits and ramp up.
- Verifying webhooks against parsed JSON. Use the raw body.
- Keeping opt-outs only in WhatsApp. Share the block list across channels.

## Handoffs
- `pagamentos-brasil`: dunning and payment-confirmation messages.
- `nota-fiscal`: invoice delivery after authorization.
- `seguranca-conformidade`: LGPD basis, retention, secrets.
- A scheduler/queue skill: reminder timing and retries.

## Sources
- [Pricing on the WhatsApp Business Platform](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing) — per-message billing from 1 July 2025, categories, rate-change dates, free entry-point window.
- [Send messages](https://developers.facebook.com/documentation/business-messaging/whatsapp/messages/send-messages) — customer service window, free-form vs template, opt-in.
- [Templates overview](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/overview) — statuses, quality, limits.
- [Template categorization](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/template-categorization) — category definitions and recategorization.
- [Webhooks overview](https://developers.facebook.com/documentation/business-messaging/whatsapp/webhooks/overview) — retries up to 7 days, payload fields, BSUID.
- [Create a webhook endpoint](https://developers.facebook.com/documentation/business-messaging/whatsapp/webhooks/create-webhook-endpoint) — verification handshake and X-Hub-Signature-256.
- [Message status webhook reference](https://developers.facebook.com/documentation/business-messaging/whatsapp/webhooks/reference/messages/status) — status values and errors.
- [Messaging limits](https://developers.facebook.com/documentation/business-messaging/whatsapp/messaging-limits) — tiers, scaling, verification path.
- [Get opt-in](https://developers.facebook.com/documentation/business-messaging/whatsapp/getting-opt-in) — opt-in requirements and opt-out.
- [Get started](https://developers.facebook.com/documentation/business-messaging/whatsapp/get-started) — system user token permissions, test number.
- [WhatsApp Business Messaging Policy](https://whatsappbusiness.com/policy/) — opt-in, prohibited content, automation and escalation, enforcement.
- [Lei 13.709/2018 (LGPD)](https://www.planalto.gov.br/ccivil_03/leis/l13709.htm) — cited for the consent and sensitive-data framework; text could not be opened in this research.

## Open questions
- Whether Meta classifies appointment reminders as utility in practice: confirm on template approval.
- Quality rating thresholds, throughput limits and business-verification document requirements: not confirmed in the pages opened.
- Whether unofficial clients are named in the terms: the policy page opened did not name them; the ban rule is a conservative choice.
- LGPD article-level requirements for WhatsApp messaging: validate with a lawyer or ANPD guidance.
- Details of BSP programs and Tech Provider onboarding: read the partner pages before choosing.
