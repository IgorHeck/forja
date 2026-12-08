---
name: notificacoes
description: "Notification department: turning product events into messages on the right channel (in-app, e-mail, WhatsApp, SMS, push, chat alerts) with user preferences, quiet hours, consent per channel, fallback chains, deduplication, retries and per-channel templates. Includes using Apprise (one URL syntax for 100+ services such as Telegram, Discord, Slack, e-mail) through its REST API for operator and team alerts from a TypeScript stack, with tags, config outside git and SSRF-safe settings. Triggers: notificação, notificações, notificar, alerta, aviso, lembrete, preferências de notificação, horário de silêncio, canal, fallback, Apprise, Telegram, Discord, Slack, webhook de alerta, push, notification, alert, reminder, notification preferences, multi-channel, routing. Not for: building the e-mail templates and deliverability (emails), WhatsApp Business API rules and templates (whatsapp), queue mechanics (jobs-filas), generic monitoring and alert thresholds (observabilidade)."
license: MIT
metadata:
  department: backend-integracoes
  argument-hint: "[review|plan] <event to notify, or path to notification code>"
  forja-version: "0.2.0"
---

# Notifications

This department owns the layer between "something happened" and "the right person heard about it on the right channel". The outcome it guarantees: every notification is triggered by a named event, routed by the recipient's preferences and consent, sent once, retried safely, rendered for its channel with minimal personal data, and visible in a delivery log; and operators get alerts in the chat tools they already use, without secrets in git.

## When to use
- Defining which events notify whom (appointment reminders, schedule changes, payment failures, new patient message, system alerts).
- Designing preferences, quiet hours, channel fallback (for example WhatsApp, then SMS, then e-mail) and an in-app notification inbox.
- Sending operator or team alerts to Telegram, Discord, Slack, e-mail and similar with Apprise.
- Reviewing notification code for duplicates, missed sends, spam, or leaked data.

**Not for:** the e-mail templates, SPF/DKIM/DMARC and provider details (`emails`); the WhatsApp Business API, template approval and opt-in rules (`whatsapp`); the queue and worker implementation (`jobs-filas`); monitoring thresholds and on-call design (`observabilidade`, `incidentes`).

## Modes
- **build** — produces the event catalog, preference model, routing function, channel adapters, templates, delivery log and the Apprise setup for operator alerts
- **review** — audits an existing notification system; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of notifications for a new project; output follows the Department Plan in the same contract

## Core principles
1. **Events, not messages.** Business code emits a named event (`appointment.reminder_due`); the notification layer decides who hears what, where. Business code never picks a channel.
2. **Recipient choice and consent come first.** Preferences and per-channel consent are inputs of routing, not afterthoughts; some messages (security, billing) are mandatory, the rest are optional.
3. **At-least-once delivery needs idempotency.** Queues retry; the notification layer must make sure a retry never produces a second message.
4. **Less is more.** Every extra notification trains people to ignore the next one. Batch, digest and rate-limit.
5. **Channels differ.** A WhatsApp template, an e-mail and a push notification are different artifacts with different limits and rules; share the event and the data, not the text.

## Workflow (build)
1. Read the Project Profile (channels available, volume, audience: patients, clinic staff, operators). List the events that notify and classify each: mandatory or optional, urgent or not, audience, default channels. Result: the event catalog table (name, trigger, audience, category, priority, channels, template ids, contains personal data?).
2. Model preferences and consent (Rules 6-12): categories, channels, quiet hours, time zone, per-channel opt-in records.
3. Write the dispatcher (Rules 13-22): `notify(event, recipient, data, idempotencyKey)` resolves preferences, picks channels and enqueues one job per channel (see `jobs-filas`). Result: one function that business code calls.
4. Write one adapter per channel behind a common interface `send({to, template, data, locale}) -> {providerId}` (Rules 23-28). E-mail goes through the `emails` skill, WhatsApp through `whatsapp`, in-app writes to a table.
5. Add the delivery log, status callbacks and retry or fallback rules (Rules 29-33).
6. Add operator alerts with Apprise (Rules 34-44).
7. Test: preference matrix, quiet hours across the time zone and daylight changes, duplicate event, provider failure with fallback, opt-out mid-flight.
8. Summarize: events wired, channels live, items left to decide.

## Rules

### Events and catalog
1. Name events as `<domain>.<past or due fact>` (`appointment.created`, `appointment.reminder_due`, `invoice.payment_failed`, `message.received`). Each event has an owner, a payload schema and a documented audience.
2. Classify every notification: **mandatory** (security alerts, password and e-mail changes, billing failure, appointment cancelled by the clinic), **optional** (reminders, news, tips). Mandatory notifications ignore marketing opt-outs but still respect channel validity, and must use the safest available channel.
3. Give each event a priority (`critical`, `high`, `normal`, `low`) that controls fallback, quiet-hour override and batching. Only security and imminent care changes may override quiet hours.
4. Payloads carry ids and the minimum fields needed, not whole records. The template fetches nothing; the dispatcher resolves data once.
5. Keep one template per event, per channel, per locale (default `pt-BR`), versioned in the repository, with a typed variable list that is validated before send (missing variable fails the job, never sends "Olá undefined").

### Preferences, consent, quiet hours
6. Store preferences per user, per category, per channel (`notification_preferences`: user, category, channel, enabled, updated_at). Provide defaults per user type and a preferences page and an unsubscribe path in every optional message.
7. Store consent per channel as a separate record (channel, purpose, text shown, timestamp, source, revoked_at); WhatsApp and SMS marketing and reminders need a documented opt-in (see `whatsapp`, `lgpd`). No consent record, no optional message on that channel.
8. Honor opt-outs immediately and across channels where the user asked ("stop" on WhatsApp disables WhatsApp for that category at once); keep a suppression list that routing checks first.
9. Quiet hours are per recipient, in the recipient's time zone (default `America/Sao_Paulo`, store the zone, never an offset), for example 21:00-08:00 for optional messages. Held messages are delivered at the end of the quiet window, not dropped, unless they expire (a reminder for an appointment that has passed is discarded).
10. Verify channel addresses before use (e-mail confirmed, phone confirmed by a code); keep a `last_failure` flag so bad addresses stop being used and the user is asked to update them.
11. Rate-limit per recipient and category (for example at most 3 optional messages a day) and batch or digest low-priority items; never send the same reminder on two channels at once unless priority requires it.
12. Staff users decide their own channels for operational alerts; clinic admins set clinic-wide defaults, but patients' contact preferences belong to the patient.

### Routing and dispatch
13. One entry point: `notify(event, recipientId, data, { idempotencyKey })`. Build the key from the business fact (for example `appointment.reminder_due:<appointmentId>:<scheduledFor>`), and enforce it with a unique constraint on a `notifications` table so a duplicate event is a no-op.
14. Routing is a pure, testable function of (event, recipient preferences, consent, channel health, time): returns the ordered list of channels and the earliest send time. Keep it free of I/O so it can be unit-tested with a table of cases.
15. Fallback chain per event, for example reminders: WhatsApp, then SMS, then e-mail; security: e-mail plus in-app. Move to the next channel only on a permanent failure or a defined delivery timeout (for example no delivery confirmation in 15 minutes for urgent items), never on a user opt-out.
16. Persist before sending: write a `notifications` row (status `queued`) and one `notification_deliveries` row per channel attempt, then enqueue. The send job reads state, so a crash neither loses nor duplicates work.
17. Send asynchronously from workers; business transactions must not wait for a provider (see `jobs-filas`). Emit events after the database transaction commits (outbox pattern) so a rollback never sends a message about something that did not happen.
18. Scheduled notifications (reminders 24 h and 2 h before) are computed from the appointment time at send time; if the appointment changed or was cancelled, recheck and cancel the pending job.
19. Retry transient failures (network, 429, 5xx) with exponential backoff and jitter, a cap of about 5 attempts, honoring provider `Retry-After`; do not retry permanent errors (invalid number, blocked, unsubscribed). Park exhausted jobs in a dead-letter queue and alert.
20. Throttle sends per provider to its rate limit; one provider outage must not block other channels (separate queues or concurrency per channel).
21. Never block the user-facing flow because a notification failed; log, retry and surface failures to staff in a "notifications" admin view.
22. Make operations replayable: a failed delivery can be re-sent by id with the same idempotency key, and the log shows who did it.

### Channels and templates
23. Common adapter interface and one implementation per channel; adding a channel must not change business code or the routing function's signature.
24. In-app: a `notifications` table is the source of truth (read, unread, archived), delivered live by SSE or WebSocket with polling fallback; the in-app channel is the only one guaranteed to be available, so use it as the final fallback for important items.
25. E-mail: delegate to `emails` (queue, templates, suppression); WhatsApp: delegate to `whatsapp` (approved templates, opt-in, 24-hour window rules); SMS and push: provider adapters with their own length limits (plain, no personal clinical content).
26. Keep message text short and actionable: what, when, one link or reply option. Include the clinic name so the patient recognizes the sender.
27. Never include clinical information (diagnosis, exam, treatment) in any push, SMS, WhatsApp or lock-screen preview; send "Você tem uma nova mensagem da Clínica X" with a link to the authenticated area. Whether appointment date and doctor name may appear is a decision with the clinic and the DPO (see `lgpd`).
28. Links in messages are `https`, short-lived or signed, and lead to a login for anything sensitive; do not use third-party URL shorteners for personal links.

### Delivery log and observability
29. Log every attempt: notification id, channel, provider, provider message id, status (`queued`, `sent`, `delivered`, `read`, `failed`, `suppressed`), error code, timestamps. Do not log full message bodies with personal data longer than needed.
30. Consume provider status callbacks (delivery receipts, bounces) through verified webhooks (see `integracoes-webhooks`) and update the delivery row; they drive fallback decisions.
31. Track per channel: send rate, delivery rate, failure rate, queue lag, dead-letter size, opt-out rate. Alert on delivery rate drops and growing queues (see `observabilidade`).
32. Provide a support view to answer "did the patient get the reminder?" from the log, with the channel and time, without exposing message bodies beyond what staff may see.
33. Retention for delivery logs is a decision with `lgpd` (they hold phone numbers and e-mails); set an automatic purge.

### Operator and team alerts with Apprise
34. Use Apprise for alerts to people running the system (errors, failed jobs, deploys, payment webhook failures, backup status), not as the patient-facing notification engine: patient messages need per-patient consent, templates and delivery receipts, which the dispatcher above provides. Apprise (BSD-2) is a Python library and CLI; from a TypeScript backend run the Apprise API container (`caronc/apprise`, port 8000) and call it over HTTP, or call the `apprise` CLI from scripts.
35. Apprise describes every destination as one URL (for example `tgram://<bot token>/<chat id>`, `mailto://...`), so adding Telegram, Discord or Slack is a config change, not code. Find each service's URL format in the Apprise service list; do not guess it.
36. Keep destination URLs in a configuration file or environment variables outside git; they contain tokens. Use the YAML configuration's `template:` section with `${NAME}` placeholders for secrets and fill them from the environment (`APPRISE_TEMPLATE_<NAME>`) or per call, so the file itself can be committed safely.
37. Group destinations with tags in the configuration (for example `ops`, `critical`, `billing`, `product`) and notify by tag. Multiple tags to the CLI `-g` switch are OR (union); a comma between tags is AND (intersection); the reserved tag `all` notifies everything. Tags may carry a priority prefix for escalation (`1:alerts`, `5:alerts`): notifying `alerts` tries priority 1 first and only escalates to the next group if the first fails.
38. A tag can carry a per-call retry count (for example `alerts:3` retries each matched service up to 3 times) but also keep your own retry and dead-letter handling around the HTTP call.
39. REST usage with the Apprise API: `POST /notify/{KEY}` sends through a saved configuration and `tag` selects destinations; `POST /notify` is stateless and takes `urls` in the request. JSON fields are `body` (required), `title`, `type` (`info`, `success`, `warning`, `failure`), `format` (`text`, `markdown`, `html`) and `tag`. Send `Content-Type: application/json`. A missing configuration key returns 404.
40. Secure the Apprise API: it has no authentication by default, so set `APPRISE_AUTH_REQUIRED=yes`, bind it to the private network only (never publish port 8000 to the internet), mount `/config` as a volume, and prefer the hardened deployment (non-root, read-only filesystem, dropped capabilities). Treat stateless mode as dangerous when callers are not fully trusted: it will send to whatever URL it is given.
41. Never accept an Apprise URL or a template value from an end user. A URL can point at internal hosts (server-side request forgery) and template values can change any part of a URL, including the host; for less-trusted callers disable templates (`APPRISE_ALLOW_TEMPLATES=no` or `AppriseAsset(allow_templates=False)`) or use named settings only, and set `STRICT_MODE=yes` for known routes and tighter rate limits.
42. Alerts must be deduplicated and rate-limited before they reach Apprise (a crash loop sending 1,000 messages is its own incident): group by fingerprint, send the first immediately, then a summary every few minutes.
43. Alert text must not contain secrets, patient data or full stack traces with personal data; include the service, environment, what failed, a link to the dashboard and a request id.
44. Know the failure modes: Apprise reports per-service success; if one service is down others still send. A template variable that is required and missing skips that service and the CLI exits with status 4; use `--dry-run` to check configuration without sending.

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Business code calls one `notify` entry point; no channel chosen in business logic | grep provider SDK and channel calls outside adapters | medium |
| 2 | Every notification has an idempotency key with a unique constraint | Read schema; replay an event twice in a test | high |
| 3 | Events are emitted after commit (outbox) | Read where `notify` is called relative to the transaction | high |
| 4 | Preferences per category and channel exist and are checked in routing | Read the routing function and tests | high |
| 5 | Per-channel consent records exist for WhatsApp and SMS; no record means no optional message | Read consent table and routing | critical |
| 6 | Opt-out takes effect immediately across queued messages | Opt out with a pending job; confirm it is suppressed | high |
| 7 | Quiet hours use the recipient's time zone, not a fixed offset; held messages are sent or expire | Read time code; test around the daylight boundary and midnight | medium |
| 8 | Mandatory versus optional is explicit; only urgent items override quiet hours | Read the event catalog | medium |
| 9 | Routing is a pure function with table-driven tests | Read tests | low |
| 10 | Fallback happens on permanent failure or timeout, not on opt-out | Read fallback logic | medium |
| 11 | Retries are limited with backoff and jitter; permanent errors are not retried; dead-letter exists | Read job config | high |
| 12 | One provider outage does not block other channels | Read queue and concurrency separation | medium |
| 13 | No clinical data in push, SMS, WhatsApp text or e-mail subjects | Read templates | critical |
| 14 | Message links are https, signed or short-lived, and need login for sensitive pages | Read link generation | high |
| 15 | Delivery log covers every attempt with status and provider id; receipts update it | Read schema and webhook handler | medium |
| 16 | Webhook callbacks verify signatures | Read handlers (see `integracoes-webhooks`) | high |
| 17 | Per-recipient rate limits and digest for low priority items | Read rate-limit logic | medium |
| 18 | Scheduled reminders recheck state and cancel when the appointment changed | Change an appointment in a test; confirm the old job is cancelled | high |
| 19 | Delivery log retention and purge defined | Read retention job and policy | medium |
| 20 | Apprise (if used): API behind private network with auth required; not exposed publicly | Read compose or deployment config | critical |
| 21 | Apprise destination URLs and tokens are outside git (env or secret store) | grep repo for `tgram://`, `discord://`, `slack://`, `mailto://` with credentials | critical |
| 22 | No user-supplied Apprise URLs or template values; templates disabled where callers are untrusted | Read call sites | high |
| 23 | Operator alerts are deduplicated and rate-limited; contain no secrets or patient data | Read the alert helper | medium |

## Plan: what this department delivers
- **Foundation:** event catalog; `notifications` and `notification_deliveries` tables with idempotency; the `notify` dispatcher with pure routing; in-app channel; preferences table with sensible defaults; Apprise API (private network, auth required) with a `critical` and an `ops` tag wired to the team's Telegram, Discord or Slack for error and job-failure alerts.
- **MVP:** e-mail channel via `emails`; WhatsApp channel via `whatsapp` for appointment confirmation and reminders with consent capture; quiet hours; fallback chain; delivery receipts and webhooks; preferences page; cancel-on-change for reminders; support view of delivery status.
- **Growth:** SMS and push channels; digests and batching; per-clinic notification settings and branding; template editor with approval; notification analytics (delivery, read, opt-out rates); A/B testing of reminder timing to reduce no-shows; channel cost tracking (see `custos-cloud`).
- **Decisions the user must make:** which channels patients get at the MVP (recommendation: WhatsApp plus e-mail, in-app for staff); quiet hours defaults (recommendation: 21:00-08:00 local, urgent items excepted); fallback order and timeouts; whether patients can choose categories or only on/off; what appointment details may appear in a message (with the DPO); whether operator alerts go to Telegram, Discord or Slack.
- **Dependencies:** `jobs-filas` (queues and schedules), `emails`, `whatsapp`, `lgpd` (consent and data in messages), `integracoes-webhooks` (receipts), `observabilidade` (metrics and alerts), `auth` (security notices), `segredos-config` (tokens).

## Anti-patterns
- Calling the e-mail or WhatsApp SDK directly from a controller, so every new channel touches business code.
- Sending inside the database transaction and notifying about a record that was then rolled back.
- No idempotency key: a retried job sends the reminder twice and patients complain.
- Treating Apprise as the patient notification system; it has no concept of per-patient consent or delivery receipts.
- Committing `tgram://token/chat` URLs to the repository, or exposing the Apprise API port to the internet without authentication.
- Passing a URL typed by a user to Apprise "so they can set their own Slack".
- Quiet hours computed with a UTC offset instead of a time zone, breaking twice a year.
- Putting the diagnosis or exam name in the push text so the patient "sees it right away".
- Fallback that re-sends on a channel the user opted out of.
- Alerts with no deduplication: one crash loop floods the team channel and hides the real problem.

## Handoffs
- `jobs-filas`: delayed, scheduled and retried sends; dead-letter queue; per-channel concurrency.
- `emails`: the e-mail channel (templates, domain, suppression, unsubscribe).
- `whatsapp`: the WhatsApp channel (opt-in, approved templates, conversation window, status webhooks).
- `integracoes-webhooks`: verified delivery-receipt endpoints from providers.
- `lgpd`, `trilha-auditoria`: consent records, retention of delivery logs, audit of manual re-sends.
- `observabilidade`, `incidentes`: delivery metrics, alert routing and on-call, where the Apprise alerts are consumed.
- `segredos-config`: Apprise URLs, bot tokens and API keys.
- `seguranca`: SSRF review of any place that accepts a URL; Apprise API exposure.
- `auth`: security notices (new device, password change) as mandatory notifications.

## Sources
- [Apprise (caronc/apprise, BSD 2-Clause)](https://github.com/caronc/apprise) — URL-per-service model, tags with OR and AND logic, priority prefixes and per-call retry on tags, YAML configuration with `template:` placeholders and `APPRISE_TEMPLATE_<NAME>`, Python API (`notify`, tags, attachments), exit status 4 and `--dry-run`, template-security notes; read from the README and `apprise/apprise.py` in the local clone, written in my own words.
- [Apprise API (caronc/apprise-api)](https://github.com/caronc/apprise-api) — `POST /notify` and `POST /notify/{KEY}`, JSON fields (`body`, `title`, `type`, `format`, `tag`, `template`), port 8000, `/config` volume, `APPRISE_AUTH_REQUIRED`, `APPRISE_ALLOW_TEMPLATES`, `STRICT_MODE`, hardened deployment advice. Read from the GitHub page; the first 100,000 characters only, so some environment variables may be missing here.
- [Apprise documentation site](https://appriseit.com/getting-started/) — referenced by the README for service URL formats (not opened individually; look up each service there).
- [LGPD, Lei 13.709/2018](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm) — art. 8 par. 5 and art. 18 item IX on revoking consent; relevant to per-channel opt-out.
- Patterns (outbox, idempotency keys, retry with jitter, dead-letter queue): general engineering practice, not taken from a single source.
