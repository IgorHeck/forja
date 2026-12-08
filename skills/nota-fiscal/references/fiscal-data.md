# Fiscal data and schema

Read when: collecting data with the accountant, or creating the invoice tables.

## Questionnaire for the accountant (fill and keep in the repo, with date and approver)
| Item | Value | Confirmed by / date |
| --- | --- | --- |
| CNPJ (14 characters; letters may appear in new registrations from July 2026) | | |
| Legal name and trade name | | |
| Tax regime (Simples Nacional, presumed profit, real profit) | | |
| Municipality of establishment (IBGE code) | | |
| Municipal registration (needed or not in this city) | | |
| Route: national emitter, municipal system or provider-specific | | |
| Service code, national (6 digits) and LC 116 item (e.g. 1.05, 1.03, 1.07) | | |
| ISS rate, withheld or not, exemptions, special regimes | | |
| Place where ISS is due for this service | | |
| Service description template (text on the invoice) | | |
| Series / numbering rules | | |
| Fiscal event: payment, competence month, other | | |
| Invoice for individuals (CPF) allowed and required data | | |
| Retention period for XML/PDF | | |
| Cancellation and refund policy per case | | |
| Reform fields (IBS/CBS) required now? | | |

## Alphanumeric CNPJ
Per Receita Federal Q&A: the first alphanumeric CNPJs are scheduled from July 2026, existing CNPJs do not change, the number keeps 14 characters (12 root plus order, then 2 check digits), and check digits use module 11 over each character's ASCII value minus 48. Never store CNPJ in a numeric column and never strip letters.

## Tables
```sql
create table invoices (
  id uuid primary key,
  charge_id uuid not null,
  status text not null check (status in ('pending','authorized','rejected','cancelled','substituted','needs_attention')),
  provider text not null, provider_ref text not null,
  access_key text, number text, issued_at timestamptz,
  amount_cents bigint not null, service_code text not null,
  rejection_reason text, xml_path text, xml_sha256 text, pdf_path text,
  replaces_invoice_id uuid references invoices(id),
  created_at timestamptz not null default now()
);
create unique index invoices_one_active_per_charge on invoices (charge_id) where status in ('pending','authorized');
create unique index invoices_provider_ref on invoices (provider, provider_ref);

create table invoice_events (
  id bigserial primary key, invoice_id uuid not null references invoices(id),
  kind text not null, detail jsonb, actor text, created_at timestamptz not null default now()
);
```
