# Reference schema (PostgreSQL)

Read when: creating the payment tables or reviewing them. Names are examples; keep the shape.

```sql
-- Money is integer cents. Provider events are stored raw and deduplicated.
create table charges (
  id              uuid primary key,
  order_id        uuid not null,
  method          text not null check (method in ('pix','boleto','card','pix_automatico')),
  status          text not null check (status in
                  ('created','pending','paid','expired','failed','cancelled','refunded','partially_refunded','disputed','dispute_lost','dispute_won')),
  amount_cents    bigint not null check (amount_cents > 0),
  currency        char(3) not null default 'BRL',
  installments    smallint not null default 1 check (installments between 1 and 24),
  provider        text not null,
  provider_charge_id text,
  idempotency_key text not null unique,
  paid_at         timestamptz,
  last_event_at   timestamptz,          -- used to ignore stale events
  created_at      timestamptz not null default now(),
  unique (provider, provider_charge_id)
);

create table provider_events (
  id              bigserial primary key,
  provider        text not null,
  event_id        text not null,
  event_type      text not null,
  payload         jsonb not null,
  received_at     timestamptz not null default now(),
  processed_at    timestamptz,
  error           text,
  unique (provider, event_id)           -- duplicate delivery is a no-op
);

create table refunds (
  id uuid primary key, charge_id uuid not null references charges(id),
  amount_cents bigint not null check (amount_cents > 0),
  status text not null check (status in ('requested','done','failed')),
  provider_refund_id text, reason text, created_at timestamptz not null default now()
);

create table ledger_entries (            -- append only
  id bigserial primary key, charge_id uuid not null references charges(id),
  kind text not null,                    -- charge_paid, fee, refund, chargeback, adjustment
  amount_cents bigint not null, occurred_at timestamptz not null, note text
);

create table subscriptions (
  id uuid primary key, customer_id uuid not null, plan text not null,
  status text not null check (status in ('trialing','active','past_due','suspended','cancelled')),
  current_period_end timestamptz, provider_ref text, authorization_status text
);

create index on charges (order_id);
create index on charges (status, created_at);
create index on provider_events (processed_at) where processed_at is null;
```

## Webhook handler skeleton
1. Authenticate (token, HMAC or mTLS as the provider documents).
2. `insert into provider_events ... on conflict (provider, event_id) do nothing`; if nothing inserted, return 200.
3. Return 200 immediately; a worker reads unprocessed events.
4. Worker: lock the charge row (`select ... for update`), compare event time with `last_event_at`, apply an allowed transition, write a ledger entry, call `onPaymentConfirmed` in the same transaction when moving to `paid`, mark the event processed.
