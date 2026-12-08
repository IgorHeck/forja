# Backup and Disaster Recovery — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | RPO and RTO are written and agreed with the business | Look for `docs/dr` or ask the owner | high |
| 2 | Automated database backups exist | Provider console/IaC; list latest backups | critical |
| 3 | PITR is enabled with at least 7 days of retention | Console/IaC; check earliest restorable time | high |
| 4 | Self-managed Postgres uses base backup + WAL archive, with archive monitoring | Read `postgresql.conf` and backup tool config | high |
| 5 | A restore has been done successfully, recorded, and timed | Ask for the log or run one now in a sandbox | critical if never done |
| 6 | Measured restore time and loss meet RPO/RTO | Compare the log with the objectives | high |
| 7 | Restore tests run on a schedule | Check CI/cron and last result date | high |
| 8 | A restore runbook exists and is reachable outside production | Open it from a clean device | high |
| 9 | Object storage has versioning and a lifecycle policy | Bucket config / IaC | high |
| 10 | Uploaded files are copied to another region and account | Replication or sync config | high |
| 11 | At least one copy is off-account and off-region | Check backup vault/target account | high |
| 12 | At least one copy is immutable or offline | Object lock / vault lock config; try a delete from the production role | high (critical when production data includes health or financial data and no copy is protected) |
| 13 | Backups are encrypted with a key held separately | KMS config, key policy | high |
| 14 | Production credentials cannot delete or shorten backups | IAM policy review | high |
| 15 | Backup monitoring alerts on age, failure and WAL lag | Alert rules | high |
| 16 | Secrets, DNS and infrastructure code can be recovered | Inventory and repo check | medium |
| 17 | Retention schedule is documented per data class | Docs / lifecycle config | medium |
| 18 | LGPD deletion vs backups position is documented and re-deletion after restore is planned | Docs, deletion log | medium |
| 19 | Changes to backup policies alert and require MFA | CloudTrail/audit alert rules | medium |
| 20 | A game day or DR exercise happened in the last 12 months | Ask for the report | medium |
| 21 | Backups are not stored only on the same host/disk/volume as the data | Storage config | critical |

## Plan: what this department delivers
- **foundation:** RPO/RTO table; managed database automated backups with PITR; bucket versioning; one backup copy in a second account and region; encryption; first manual restore test with timing; alert on failed or stale backup.
- **mvp:** immutable copy; restore runbook; automated weekly restore-and-verify; backup of secrets recovery material, DNS and IaC; retention policy and LGPD statement.
- **growth:** warm standby or pilot light in a second region if the RTO requires it; yearly game day; backup tooling audit; per-tenant restore tooling (restore one customer's data without touching others).

Decisions the user usually has to make: RPO/RTO and the budget for them; single-region vs multi-region; which backup copy is immutable and for how long; who holds the recovery keys; retention windows with legal.

Dependencies: `modelar-banco` (restore of single tenants, soft delete), `seguranca-conformidade` (keys, IAM, LGPD), `observabilidade` (backup alerts), `incidentes` (declaring and running a disaster), `brasil` skills (clinical record retention).
