# Notifications — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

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
