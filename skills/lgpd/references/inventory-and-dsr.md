# Inventory, consent log, DSR and incident templates

Read when: you are about to create the data inventory, the consent and DSR tables, or the incident runbook. These are engineering templates; the legal content (bases, periods) must be confirmed by the lawyer or DPO.

## 1. Data inventory (RoPA) columns
| Column | Meaning | Example (clinic) |
| --- | --- | --- |
| id | stable id | INV-012 |
| category | what data | patient clinical notes (prontuário) |
| sensitivity | common / sensitive / child | sensitive (health) |
| subjects | whose data | patients |
| purpose | specific purpose | health care record keeping |
| legal_basis | art. 7 or art. 11 item | art. 11, II, health care by health professional/service; legal obligation (confirm) |
| source | where it comes from | patient, professional |
| systems | where stored | PostgreSQL `clinical_note`, object storage `attachments/` |
| recipients | who gets it | treating professionals; lab (with the patient's request) |
| transfer_abroad | yes/no and mechanism | no (region sa-east-1) |
| retention | period + trigger + legal ref | 20 years after last entry (Lei 13.787/2018 art. 6) - OPEN QUESTION on longer |
| deletion_method | how | scheduled purge after confirmation; backups expire in 35 days |
| owner | accountable person | clinic director / DPO |
| last_review | date | 2026-12-01 |

## 2. Suggested tables (PostgreSQL)
```sql
CREATE TABLE consent_records (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     uuid NOT NULL,
  subject_id    uuid NOT NULL,
  purpose       text NOT NULL,            -- e.g. 'marketing_email'
  text_version  text NOT NULL,            -- document version shown
  action        text NOT NULL CHECK (action IN ('granted','revoked')),
  occurred_at   timestamptz NOT NULL DEFAULT now(),
  channel       text NOT NULL,            -- web, app, paper
  evidence      jsonb NOT NULL DEFAULT '{}' -- ip, user agent, signature ref
);
-- append-only: no UPDATE/DELETE grant to the application role
CREATE TABLE dsr_requests (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     uuid NOT NULL,
  subject_id    uuid,
  right         text NOT NULL,            -- confirmation, access, correction, deletion, portability, ...
  received_at   timestamptz NOT NULL DEFAULT now(),
  due_at        timestamptz NOT NULL,     -- received_at + 15 days for full declaration (art. 19)
  identity_verified_at timestamptz,
  status        text NOT NULL DEFAULT 'open',
  decision      text,                     -- fulfilled, partially, refused (with legal reason)
  closed_at     timestamptz
);
```

## 3. DSR workflow
1. Intake (form, e-mail, in-app) creates a `dsr_requests` row and acknowledges receipt.
2. Identity check; if it fails, ask for more proof and stop the clock note in the record.
3. Locate data using the inventory (systems column) and the PII tags in the schema.
4. Execute per right: export, correct, anonymise/block/delete, revoke consent, list recipients.
5. Apply legal-retention exceptions: record the exception and its legal reference.
6. Notify recipients and operators of corrections and deletions; store proof.
7. Reply to the subject; close; write an audit event.
Targets: simplified answer immediately; full declaration within 15 days (art. 19); internal alert at day 10.

## 4. Incident runbook skeleton
- T0: discovery logged (who, when, what). Start the clock for 3 business days.
- Triage within 4 hours: is personal data affected? categories, number of subjects, sensitive or children's data, encrypted or not.
- Decide with DPO and lawyer: communication required? Record the reasoning either way.
- Contain, preserve evidence, rotate secrets.
- Notify ANPD via its electronic form and the subjects; prepare the items listed in Res. CD/ANPD 15/2024, arts. 6 and 9.
- Complementary information within 20 business days if needed.
- Register the incident (kept at least 5 years); post-mortem.
