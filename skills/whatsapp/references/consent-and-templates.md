# Consent model and template catalogue

Read when: designing consent storage or writing templates.

```sql
create table contact_consents (
  id uuid primary key, contact_id uuid not null,
  channel text not null check (channel in ('whatsapp','sms','email')),
  category text not null check (category in ('transactional','marketing','authentication')),
  granted_at timestamptz not null, wording_version text not null,
  source text not null, evidence jsonb,       -- form url, ip, staff user, paper form id
  revoked_at timestamptz
);
create index on contact_consents (contact_id, channel, category) where revoked_at is null;

create table outbound_messages (
  id uuid primary key, contact_id uuid not null, wamid text unique,
  template_name text, category text, status text not null,   -- queued, sent, delivered, read, failed
  error_code text, request_key text not null unique, created_at timestamptz not null default now()
);
```

Send rule: `send()` fails closed if there is no active consent for (contact, channel, category) or if the contact has opted out.

## Template catalogue (example rows)
| Name | Category (expected) | Purpose | Variables | Notes |
| --- | --- | --- | --- | --- |
| appointment_reminder | utility | Remind date and time | name, date, time, place | no promotion; confirm/reschedule buttons |
| appointment_confirmation_request | utility | Ask to confirm | name, date, time | handle replies in webhook |
| payment_pending | utility | Pending payment | name, amount, link | link to hosted payment |
| login_code | authentication | One-time code | code | use the template library format |
| recall_campaign | marketing | Return visit campaign | name | needs marketing opt-in |

Expected categories are guesses until Meta approves; record the approved category.

Wording for opt-in (adapt with a lawyer): names the business, says messages will arrive on WhatsApp, lists the categories, explains how to stop.
