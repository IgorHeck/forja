# LGPD: privacy and data protection engineering — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Data inventory exists and is current | Look for `docs/privacy/` or inventory table; compare with schema columns | high |
| 2 | Each purpose has a legal basis (art. 7 / art. 11) | Inventory rows without basis | high |
| 3 | Health data not processed on consent bundled in Terms | Read signup/consent flows | critical |
| 4 | Health data not shared with third parties for economic gain | Grep analytics, ads pixels, data exports, integrations | critical |
| 5 | Consent records are immutable and versioned | Check `consent_records` schema and update/delete grants | high |
| 6 | Revocation of consent is possible and effective | Trace the revoke path to stopping the processing | high |
| 7 | DSR channel exists with identity check and deadlines | Look for endpoints, forms, ticket table, due dates | high |
| 8 | Access/export returns all data incl. derived copies | Run an export on test subject, compare to inventory | medium |
| 9 | Deletion handles legal retention exceptions | Read deletion code; check medical record rule | high |
| 10 | Retention jobs exist and are logged | Cron/queue, job logs, dry-run capability | medium |
| 11 | PII absent from logs, URLs, error trackers, analytics | Grep log statements, Sentry config, query strings | high |
| 12 | Staging/test uses no production patient data | Inspect seed scripts, restore procedures | high |
| 13 | Vendors and storage regions listed; transfer mechanism documented | Vendor register, infra regions | high |
| 14 | DPA/operator terms with each vendor holding personal data | Contract folder or register | medium |
| 15 | Encarregado designated; contact published | Website footer/privacy page | high |
| 16 | RIPD exists for health data processing | `docs/privacy/ripd*` | high |
| 17 | Incident runbook has the 3-business-day clock, owners, templates | Runbook file, tabletop record | critical |
| 18 | Incident register kept (5 years) | Table/doc of incidents | medium |
| 19 | Children's data flow reviewed (age, guardian consent) | Signup and patient registry flows | high |
| 20 | Access to sensitive data is least-privilege and logged | Roles, row-level checks, audit trail (handoff) | critical |
| 21 | Encryption in transit and at rest for health data | TLS config, DB/volume/backup encryption settings | high |
| 22 | Privacy by default in new features (review step exists) | PR template, design checklist mentions privacy | low |

## Plan: what this department delivers
- **foundation:** roles table (controller/operator), inventory v1, legal-basis map, retention table, encarregado designation, vendor register, incident runbook, decision on small-scale status, PII tagging in schema, no PII in logs rule, RIPD scoping.
- **mvp:** DSR intake + export + correction + deletion with legal-retention checks, consent records (for marketing/optional purposes), privacy settings in app, RIPD v1 signed, transfer mechanisms in place, DPA signed with vendors, publication of DPO contact.
- **growth:** automated retention jobs and reports, DSR dashboard and SLA alerts, periodic review of inventory (every 6 months), tabletop incident exercise yearly, privacy review in the delivery process, vendor reassessment.

Open questions to hand to the lawyer or DPO: (a) whether a clinic SaaS counts as small-scale agent; (b) retention beyond the 20-year minimum and the CFM 1.821/2007 wording; (c) legal basis for children's health data; (d) applicability of ECA Digital; (e) whether the SaaS vendor is operator for all patient data flows; (f) whether the 12-month adaptation to ANPD standard clauses ended on 23 Aug 2025.

Decisions the user usually has to make: controller/operator split per flow; whether to appoint a DPO internally or an external service; which Brazilian region to host; retention default for prontuário beyond the legal minimum; whether analytics will exist at all on health data; how to handle minors. Dependencies: `trilha-auditoria` (who accessed what), `documentos-legais` (policy, DPA), `seguranca` (access control, encryption), `backup-recuperacao` (backup expiry, regions), `modelar-banco` (PII tags, soft delete).
