---
name: trilha-auditoria
description: "Audit trail: who accessed or changed what, integrity, retention, health records. Triggers: trilha de auditoria, log de acesso, quem alterou, audit log."
license: MIT
metadata:
  department: seguranca-conformidade
  argument-hint: "[review|plan] <system, repository path or entity set>"
  forja-version: "0.3.0"
---

# Audit trail: who did what to which record, provably

This department guarantees that for every sensitive record the system can answer "who read, created, changed or deleted it, when, from where, and why", that the answer cannot be silently rewritten, and that the log itself is protected and retained for the right period. In a healthcare SaaS this is the evidence behind LGPD accountability and behind patient complaints about who saw a prontuário.

> **Engineering guidance, not legal advice.** Retention periods and what a regulator or court expects must be validated by a lawyer or the DPO. Anything marked **OPEN QUESTION** could not be confirmed in an official source and is undecided, not a rule.

## When to use
- Adding or reviewing logging of access and changes to prontuário, appointments, prescriptions, financial records, user permissions, exports.
- Answering "who opened this patient's record?" or investigating a leak or insider misuse.
- Designing tamper-evidence, retention and access control for the audit log itself.

**Not for:** debug, performance and error logs (`observabilidade`); privacy program and legal bases (`lgpd`); authentication events design (`auth`, though login events are written to this trail).

## Modes
- **build** — produces the event model, table(s), writer library/middleware, hash chain or WORM export, access controls, query endpoints and retention jobs
- **review** — audits audit-trail coverage and integrity in an existing system; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of audit and traceability for a new project; output follows the Department Plan in the same contract

If invoked without a mode, infer it. Read the Project Profile first; do not ask what it already answers.

## Core principles
1. **Audit is not logging.** Application logs are for engineers, are noisy and expire fast; the audit trail is a business record with a schema, retention and access control of its own.
2. **Log reads of sensitive data, not only writes.** Patient confidentiality is breached by looking, not only by editing.
3. **Append-only and tamper-evident.** Nobody, including admins and the application role, may update or delete events; any alteration must be detectable.
4. **The trail must not become a second leak.** It holds personal data; store references and field names, not full clinical content, unless needed.
5. **Written in the same transaction as the change.** If the change commits, its audit event exists.
6. **Auditing the auditors.** Reading or exporting the audit log is itself an audited event.

## Workflow (build)
1. **Scope the entities.** List sensitive entities and the actions that matter (`read`, `list`, `create`, `update`, `delete`, `export`, `print`, `share`, `login`, `permission_change`). Result: table entity / actions / reason required? Keep to the inventory from `lgpd`.
2. **Define the event schema** from the rules below and the DDL in `references/schema-and-integrity.md`. Result: migration with partitioned table and constraints.
3. **Capture context** once per request: actor, tenant, IP, user agent, request id, reason (from a request header or a "break-glass" form). Result: middleware that exposes an `auditContext` to the data layer.
4. **Write events.** Writes: insert in the same DB transaction (or transactional outbox). Reads: enqueue asynchronously and flush in batches. Result: tests proving that a rolled-back change leaves no event and a committed change always has one.
5. **Make it tamper-evident.** Revoke UPDATE/DELETE, add trigger guard, chain hashes per tenant, anchor the head externally on a schedule. Result: a `verify` command and a daily job that reports the first broken link.
6. **Protect access.** Separate role/schema for the audit store; a dedicated read permission; every read logged. Result: tests for denied access.
7. **Retention and archiving.** Partition by month; archive closed partitions to WORM storage; drop only after the retention date and confirmation. Result: retention table with legal reference per entity class.
8. **Investigation tooling.** Build the queries and reports (below). Result: patient access report and user activity report available to the DPO role with an export that is itself audited.
9. **Test and rehearse.** Seed events, simulate tampering, run verify. Result: documented drill.

## Rules

### What to record (event schema)
1. Always store: `id` (UUIDv7 or ULID), `tenant_id`, `occurred_at` (UTC, server clock, `timestamptz`), `actor_type` (user, service, system, support), `actor_id`, `actor_role`, `on_behalf_of` (impersonation or support access), `action`, `entity_type`, `entity_id`, `patient_id` (or data subject id) when applicable, `outcome` (success, denied, error), `request_id`, `ip`, `user_agent`, `source` (web, api, job, import).
2. For `update`: store `changed_fields` (names) and a `diff` of before/after values for non-sensitive fields; for clinical free text store a hash of before and after and a pointer to the record version table instead of the text. This keeps the trail useful without copying the prontuário into a second place.
3. Keep clinical content versioned in the domain model (append a new version row per edit); the audit event points to the version ids. Do not overwrite clinical records.
4. For `read`, store which view or export (summary, full record, attachment id), and the count of records for list/search calls (do not log each row of a list unless the list shows clinical content).
5. Require a `reason` (free text or code) for sensitive actions: break-glass access outside the care team, export, deletion, support access to a tenant, impersonation. Reject the action if absent.
6. Never store passwords, tokens, full document numbers or full card numbers in events; mask them (`***.456.789-**`).
7. Use server-side time; never trust a client timestamp. Keep clocks synchronised with NTP and monitor drift.
8. Treat the event `schema_version` as part of the row so old events stay readable after changes.

### Coverage
1. Cover at least: prontuário/clinical notes (all actions including read), appointments, prescriptions and documents issued, financial records and payments, patient registry, user and permission changes, authentication events (login, failure, MFA change, password reset), exports and downloads, deletion and anonymisation (DSR), configuration of integrations, support/impersonation sessions.
2. Log denied attempts (`outcome = denied`) for sensitive entities: repeated denials are an attack or misuse signal.
3. Instrument at the data-access layer (repository, ORM extension, DB trigger for writes) rather than only in controllers; a forgotten endpoint must not escape. With Prisma use a client extension on `$allOperations` for models tagged sensitive; with PostgreSQL triggers use them as a safety net for writes made outside the app.
4. Batch jobs, imports and migrations write events with `actor_type = system` and the job id.

### Storage and integrity
1. Keep the audit store separate from application logs and from the application tables: own schema or database, own role. The application role gets INSERT (and SELECT only for the query service); nobody gets UPDATE, DELETE or TRUNCATE.
2. Add a trigger that raises on UPDATE and DELETE as defence in depth; DDL changes on the audit schema require a separate privileged role and approval.
3. Chain hashes per tenant: `hash = SHA-256(prev_hash || canonical_json(event))`, with `prev_hash` and `hash` columns. Canonical JSON means sorted keys, UTC ISO timestamps, no insignificant whitespace.
4. Serialise chain writes per tenant with a single writer worker or an advisory lock per tenant; do not chain globally (it becomes a bottleneck).
5. Anchor the latest hash of each tenant chain at least daily outside the database (object storage with Object Lock in compliance mode, a signed ledger entry, or an external timestamping service) so that a database administrator cannot rewrite history unnoticed.
6. Ship closed partitions to WORM storage (for example S3 Object Lock) encrypted with a key separate from the application's; test restore yearly.
7. Run `verify` daily: recompute chains, compare with anchors, alert on the first break, and on gaps in the sequence number.
8. Encrypt the store at rest and in transit; restrict network access to the audit database.

### Access to the audit log
1. Give read access only to roles such as DPO, security and tenant administrator (tenant scope only); engineers get none in production by default.
2. Log every read, search and export of the audit log with actor, filter used and reason; the log of the log is stored in the same chain.
3. Never let a tenant admin delete or edit events of their own actions; tenants see their tenant only.
4. Provide the data subject a patient-facing access report (who accessed my record) only after the lawyer confirms the scope; it may reveal staff identities. This is an **OPEN QUESTION** for the product, not a stated legal duty.

### Retention
1. Define retention per entity class and keep the legal reference next to it in the retention table; never delete before the date and never delete without user confirmation of a dry-run.
2. For events about clinical records, align with the prontuário retention: Lei 13.787/2018 art. 6 allows disposal of records after at least 20 years from the last entry, and requires the final disposal to be recorded as regulation provides (art. 6, §4). Keep the disposal event itself permanently (the CFM opinion Parecer 19/2026 treats the disposal record as one to keep for traceability).
3. Marco Civil da Internet art. 15 requires application providers organised as companies to keep application access logs for 6 months; art. 13 sets 1 year for connection logs for autonomous system administrators. Treat 6 months as a floor for access events, not as the clinical retention.
4. Default recommendation (design default, not law): 20 years for events on clinical records, 5 years for financial events (confirm with the accountant: tax periods are outside this skill), 2 years for authentication events. Mark each as OPEN QUESTION until the lawyer signs.
5. CFM Resolução 1.821/2007 art. 7 speaks of permanent retention for electronically archived records; whether this overrides the 20-year minimum of Lei 13.787/2018 is an **OPEN QUESTION**. Until answered, do not delete clinical events and clinical records.
6. The CFM/SBIS certification manual (security level NGS2) is referenced by CFM 1.821/2007 for systems that replace paper; its specific audit-trail requirements were not read for this skill. If the product aims at that certification, read the manual's audit requirements first and add them as checks.

### Performance and operations
1. Write reads asynchronously: push to a queue or in-memory buffer and flush every 1 s or 500 events; accept losing at most the buffer on crash only for low-sensitivity reads, and write sensitive reads (full prontuário open, export) synchronously.
2. Partition by month (`PARTITION BY RANGE (occurred_at)`), index `(tenant_id, entity_type, entity_id, occurred_at DESC)`, `(tenant_id, actor_id, occurred_at DESC)` and `(tenant_id, patient_id, occurred_at DESC)`; create next partitions with a job and alert if a partition is missing.
3. Do not index jsonb diff columns fully; query structured columns, fetch the diff on demand.
4. Monitor ingestion lag, queue depth, dropped events (must be 0 for sensitive writes), verify failures, partition creation.
5. Never block a clinical action because the audit store is slow for low-sensitivity reads; do block writes to sensitive entities if the audit insert fails (fail closed).

### Investigations and reports
1. Provide these queries as endpoints or saved reports for the DPO role: access history of one patient record; all actions of one user in a period; all records read by a user outside the care team or schedule; exports and downloads in a period; denied attempts by user; after-hours access; access to records of staff, VIPs or relatives (flag list); permission changes.
2. Every report states its filter, time range and generator, and is exported with a hash so the result can be proven later.
3. Alert on patterns: more than N patient records opened per hour by one user (start with 50/hour and tune), access to a record with no appointment relationship, mass export, support access without ticket.

## Review and plan modes
In **review** or **plan** mode, read `references/revisao-e-plano.md` (checklist with severities and the deliverables per phase). Do not load it for build work.

## Anti-patterns
- Using the application logger (`console.log`, Winston) as the audit trail; use a dedicated store.
- Logging only writes; add reads of sensitive entities.
- A `deleted_at` flag on audit rows or an admin UI to "fix" events; corrections are new events that reference the old one.
- Storing full before/after JSON of prontuário text in the log; use version pointers and hashes.
- One global hash chain with locks on every insert; chain per tenant with a single writer.
- Letting developers query production audit data freely; use role-based, logged access.
- Retention decided by guess; keep the legal reference or the OPEN QUESTION.

## Handoffs
- `lgpd`: supplies inventory, retention and DSR; receives access reports for ANPD or subject requests and incident investigations.
- `modelar-banco`: versioned clinical tables, partition strategy, tenant keys.
- `seguranca` / `auth`: roles, impersonation, break-glass flows.
- `infra-como-codigo`: WORM bucket, key management, backup and alerting.
- `documentos-legais`: privacy policy states that access is logged.

## Sources
Listed in `references/fontes.md` (for maintainers).
