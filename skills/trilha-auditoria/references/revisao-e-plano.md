# Audit trail: who did what to which record, provably — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | An audit store exists, separate from app logs | Find audit schema/table; compare with logger config | critical |
| 2 | Reads of prontuário are logged | Trigger a read in test; look for event; grep repository layer | critical |
| 3 | Create, update, delete of sensitive entities are logged | Run CRUD on each sensitive model, count events | critical |
| 4 | Events carry actor, tenant, timestamp, action, entity, IP, user agent, request id | Inspect schema and a sample row | high |
| 5 | Update events hold diff or version pointers; no clinical text duplicated | Inspect update events | medium |
| 6 | Reason captured for break-glass, export, delete, impersonation | Read code path, try without reason | high |
| 7 | Application role cannot UPDATE/DELETE audit rows | `\dp`, role grants, attempt UPDATE as app role | critical |
| 8 | Trigger or policy blocks update/delete | `\d+ audit_event` triggers | medium |
| 9 | Hash chain or WORM present and verified | Verify job, last successful run, anchor location | high |
| 10 | Chain head anchored outside the DB | Check object-lock bucket or external timestamp | medium |
| 11 | Audit insert is in the same transaction/outbox as the change | Read service code; rollback test | high |
| 12 | Failed audit write blocks sensitive writes | Simulate audit DB outage | high |
| 13 | Access to the audit log is restricted and itself logged | Roles; read the query endpoint code | high |
| 14 | No secrets, passwords or full documents in events | Sample events; grep masking function | high |
| 15 | Retention table with legal reference exists; no unreviewed deletion job | Retention docs; cron/jobs | high |
| 16 | Partitioning and indexes exist; future partitions created | `\d+`, scheduled job, alert | medium |
| 17 | Server-side UTC time and NTP | Column default, infra config | low |
| 18 | Investigation reports available to DPO role | Endpoints/reports exist and tested | medium |
| 19 | Denied attempts and authentication events recorded | Test failed login and forbidden access | medium |
| 20 | Tenant isolation in audit queries | Query as tenant A, look for tenant B events | critical |
| 21 | Backup/restore of the audit store tested | Restore record or runbook | medium |
| 22 | Disposal/anonymisation (DSR) events are recorded permanently | Run a DSR deletion in test | high |

## Plan: what this department delivers
- **foundation:** entity/action matrix, event schema and migration (partitioned, append-only grants), request context middleware, writer library, rule "no sensitive endpoint without audit", retention table with OPEN QUESTIONs sent to the lawyer.
- **mvp:** coverage of prontuário, appointments, patients, payments, permissions, auth, exports; hash chain with daily verify; audit-log access control and self-audit; patient-access and user-activity reports for the DPO; tests for tamper and rollback.
- **growth:** external anchoring and WORM archival, anomaly alerts, patient-facing access history (if approved), SIEM export, SBIS/CFM certification mapping if pursued, yearly restore drill.

Decisions the user usually has to make: log every read vs only full-record opens (recommend: log opens and exports, count list calls); synchronous vs async for reads (recommend: sync for prontuário opens, async for the rest); hash chain in PostgreSQL vs managed ledger vs object-lock only (recommend: PostgreSQL chain plus daily anchor to Object Lock); retention per class; whether patients see an access history.
Dependencies: `lgpd` (inventory, retention, DSR events), `modelar-banco` (versioned clinical tables, partitioning), `seguranca` (roles, break-glass), `infra-como-codigo` (WORM storage, backup), `documentos-legais` (privacy policy mentions of access logging).
