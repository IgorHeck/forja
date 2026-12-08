---
name: backup-recuperacao
description: "Designs and audits backup and disaster recovery, covering RPO/RTO agreed with the business, automated database backups with point-in-time recovery, the 3-2-1 rule, encrypted off-account and off-region copies, object storage and file backups, scheduled restore tests, restore runbooks, retention, LGPD deletion versus backups, backup job monitoring and ransomware-resistant immutable copies. Use when setting up backups, planning disaster recovery, or checking whether data can really be restored. Triggers: \"backup\", \"restore\", \"recuperação de desastres\", \"RPO\", \"RTO\", \"point-in-time recovery\", \"PITR\", \"perdi o banco\", \"ransomware\", \"backup imutável\", \"disaster recovery\". Not for: incident handling (incidentes), alerting setup (observabilidade), database schema design (modelar-banco)."
license: MIT
metadata:
  department: infra-operacao
  argument-hint: "[review|plan] <system, repo path or product description>"
  forja-version: "0.2.0"
---

# Backup and Disaster Recovery

This department guarantees that the data and the service can be brought back after a mistake, a failure, an attack or a lost cloud account, within limits the business agreed to in advance. Its central rule: a backup that was never restored is not a backup.

## When to use
- Setting up backups for a database, object storage or uploaded files.
- Defining RPO/RTO, a disaster recovery plan, or a restore runbook.
- Checking whether current backups can actually be restored, and how fast.
- Hardening against ransomware, accidental deletion or loss of the cloud account.
- Deciding retention, including how LGPD deletion requests interact with backups.

**Not for:** running an active incident or communicating with customers (`incidentes`); setting up the alerting platform itself (`observabilidade`); schema and migration design (`modelar-banco`); legal retention periods of clinical records (`brasil` skills).

## Modes
- **build** — configures automated backups, PITR, copies, immutability, monitoring, the restore runbook and the first restore test, then reports the achieved RPO/RTO.
- **review** — audits backup and recovery in an existing system; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of recovery for a new project; output follows the Department Plan in the same contract

If invoked without a mode: existing infrastructure + "check/audit" means review; a product description + "plan" means plan; otherwise build. Read the Project Profile first.

## Core principles
1. **RPO and RTO are business decisions.** Engineering shows the cost of each option; the business picks. Everything else follows from them.
2. **Untested equals nonexistent.** Only a successful, timed restore proves a backup, and proves the RTO.
3. **Backups must survive the thing that kills production.** Different credentials, different account, different region, and at least one copy nobody can delete from production.
4. **Replication is not backup.** A replica copies a bad delete or a corruption within seconds; you need versions and point-in-time history.
5. **Data is more than the database.** Uploaded files, secrets, infrastructure code and configuration are needed to rebuild.

## Workflow (build)
1. Read the Project Profile. Inventory data stores: database, object storage, queues with durable state, secrets, config, DNS, repos. Classify each (critical / important / reproducible). Result: `docs/dr/inventory.md`.
2. Agree RPO and RTO per data class with the business (see Rules). Result: signed-off table in `docs/dr/objectives.md`.
3. Pick the strategy that meets them (backup-and-restore, pilot light, warm standby, active/active) and show the monthly cost difference. Result: decision recorded.
4. Configure automated database backups with PITR, and object-store versioning and copies. Result: a backup exists and the latest restorable time is visible.
5. Add copies in a second account and second region, encrypted, with immutability. Result: a deletion attempt from the production account fails.
6. Add backup monitoring (success, age, size, WAL archive lag). Result: an alert fires when the newest backup is older than 1.5 times the interval.
7. Write the restore runbook and run the first full restore into an isolated environment, timed. Result: measured RTO, verified data, runbook corrected.
8. Schedule recurring restore tests and a yearly game day. Result: calendar entries and a log of results.

## Rules

### Objectives
1. Define for every critical data class: RPO (maximum tolerable data loss, as time) and RTO (maximum tolerable downtime). Start from a business impact question: "what does one hour of lost appointments or one day of downtime cost?"
2. Use a starting default for a small SaaS if the business has no answer yet: RPO 15 minutes (or less) and RTO 4 hours for the production database; RPO 24 hours and RTO 24 hours for uploaded files and derived data. Mark it as provisional and revisit within 3 months.
3. Remember that lower RPO/RTO costs more and adds complexity; present at least two options with cost.
4. Match the strategy to the objectives: backup-and-restore is cheapest and slowest (RPO set by backup frequency, RTO by rebuild time); pilot light and warm standby shorten RTO; active/active approaches zero but costs most. A single-region backup-and-restore design is a legitimate choice for an early product if the numbers are accepted in writing.

### Database
5. Enable automated backups plus point-in-time recovery on the managed database (for example RDS/Aurora, Cloud SQL, Supabase, Neon with PITR). Set retention of at least 7 days of PITR (35 days where offered, for undetected corruption).
6. On self-managed PostgreSQL use a base backup plus continuous WAL archiving (`wal_level` replica or higher, `archive_mode = on`, an `archive_command` that returns success only after the file is safely stored and never overwrites; restore with `restore_command` and `recovery_target_time` plus a `recovery.signal` file). Use a tool such as pgBackRest or WAL-G rather than hand-written scripts.
7. Do not treat `pg_dump` as the backup of record: it is a logical dump, cannot replay WAL and cannot do PITR. Use it as an extra, portable copy (for example weekly) in addition.
8. Monitor WAL archiving: a failing archive_command makes `pg_wal` grow until the disk fills and the database stops. Alert on archive lag and free disk.
9. Back up configuration that is not in the data stream (`postgresql.conf`, `pg_hba.conf`, roles, extensions list) in the infrastructure repo.
10. Restoring is cluster-level in PITR: plan to restore into a new instance, then copy back the rows needed, instead of overwriting production.

### Files, object storage, secrets and code
11. Enable versioning on object-storage buckets that hold user data, with a lifecycle rule that expires old versions after a stated period (for example 30-90 days).
12. Copy buckets to a second region and second account (cross-region/cross-account replication or a scheduled sync). Replication alone is not enough; keep versions so a delete or overwrite can be undone.
13. Keep infrastructure as code, container images and CI configuration in the repository and rebuildable; a restore must not depend on someone's laptop.
14. Back up the secrets manager or the means to recreate secrets, and record where each secret originates. Store recovery keys (backup encryption key, root account MFA) in two sealed, separate locations, never only inside the system they protect.
15. Export DNS zones and domain registrar settings regularly; losing DNS can add hours to the RTO.

### 3-2-1 and isolation
16. Keep at least 3 copies of critical data (production plus 2 backups), on 2 different storage types or services, with 1 copy off-site; for cloud, read "off-site" as a different region and a different account with different credentials. Add 1 immutable/offline copy (the 3-2-1-1 variant) for ransomware.
17. Encrypt every backup at rest and in transit; keep the key in a KMS separate from the backup storage and restrict who can decrypt. Test restoring with the key from its separate location.
18. Give the backup account no standing delete rights from production: production credentials may write, not delete or shorten retention.

### Ransomware and immutability
19. Make at least one copy immutable: object lock in compliance or governance mode with a retention window (7-30 days minimum), vault lock in a backup service, or an offline copy. Governance mode can be bypassed by privileged users, so protect those permissions with MFA and separate duties; compliance mode cannot be shortened, so test settings in governance mode first.
20. Require MFA and a break-glass procedure for the backup account; alert on any change to backup policies, retention or deletion events.
21. After a suspected compromise, restore only from a point before the intrusion and rebuild hosts from clean images; scan the restored data before reconnecting.
22. Never change retention or delete backups in production without showing the change and obtaining explicit confirmation from the user.

### Testing and runbook
23. Test restores on a schedule: automated restore-and-verify of the latest database backup weekly (restore to a temporary instance, run row counts and a smoke query, tear down); full documented restore including application, monthly or at least quarterly; a game day for the whole DR plan at least yearly and after any architecture change.
24. Measure and record restore time and data loss against RPO/RTO. If the measured value exceeds the objective, it is a finding, not a note.
25. Write the restore runbook so someone who did not build the system can follow it: where backups are, how to get credentials, exact commands, how to choose the target time, how to verify, how to cut over, who decides. Keep a copy outside the system it describes.
26. Record in the runbook how to restore to a point just before a bad deploy or a mass delete, and who confirms the target time.

### Monitoring
27. Monitor each job for success, age of the newest backup, size trend (a backup that shrank 50% is suspect), duration, and restore-test result. Alert if no successful backup exists within 1.5 times the schedule interval.
28. Page only when the RPO is at risk (no restorable point inside the RPO); open a ticket for single failed jobs that retried successfully.

### Retention and LGPD
29. Set retention per data class: for example daily backups 35 days, weekly 3 months, monthly 12 months, and PITR 7-35 days; retention beyond that needs a purpose or a legal duty.
30. LGPD (Lei 13.709/2018): personal data must be deleted when processing ends, within technical limits, except for the conservation cases in art. 16 (legal duty, research with anonymisation, and similar). Document that deleted data persists in backups only until they expire, that backups are not used for any other purpose, and that on any restore the deletions executed since the backup are re-applied before the system returns to service (keep a deletion log for this).
31. Open question: no official ANPD guidance specifically on deletion requests and backups was found; have the DPO or legal counsel confirm the position and the maximum backup retention to state in the privacy notice.
32. Clinical records and other regulated data may have mandatory retention periods that override deletion: take them from the `brasil` skills and official sources, never from this file.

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

## Anti-patterns
- "The cloud provider backs it up": read what is covered, for how long, and whether it survives account loss; add your own copy.
- Replica or multi-AZ presented as backup: it replicates mistakes. Add PITR and versions.
- Backups in the same account with the same admin credentials: one compromise deletes everything. Separate account, no delete rights.
- A backup script that exits 0 even when the dump is empty: verify size and run a restore test.
- Restoring for the first time during the disaster: schedule rehearsals.
- Keeping the backup encryption key only in the system being backed up: store it separately.
- Deleting old data "for LGPD" while keeping backups forever: define retention and document expiry.

## Handoffs
- `observabilidade`: backup job metrics and alerts feed its alert routes.
- `incidentes`: a disaster is an incident; the runbook here is linked from its playbooks.
- `seguranca-conformidade`: key management, IAM separation, LGPD basis for retention.
- `modelar-banco`: per-tenant export/restore, soft delete, deletion log.
- `testes-carga`: not related, except restore tests may reuse its staging environment.
- See `references/restore-runbook.md` for the runbook and test-record templates.

## Sources
- [AWS, Disaster recovery options in the cloud](https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html) — four DR strategies, backups and PITR, cross-region/account copies, replication vs corruption, scheduled test restores.
- [Google Cloud, Disaster recovery planning guide](https://docs.cloud.google.com/architecture/dr-scenarios-planning-guide) — RTO/RPO definitions, setting them from business impact, DR testing, auditable recovery.
- [PostgreSQL, Continuous archiving and PITR](https://www.postgresql.org/docs/current/continuous-archiving.html) — base backup, WAL archiving, `restore_command`, `recovery_target_time`, caveats, `pg_dump` limits.
- [AWS, S3 Object Lock](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html) — WORM, governance vs compliance mode, legal hold, requires versioning.
- [CISA, Back up business data](https://www.cisa.gov/back-business-data) — the 3-2-1 rule, scheduled recovery tests, encryption.
- [CISA, #StopRansomware Guide](https://www.cisa.gov/stopransomware/ransomware-guide) — offline encrypted backups, testing restores, immutable storage caution.
- [Lei 13.709/2018 (LGPD), arts. 15-16, 46](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) — end of processing, deletion, conservation exceptions, security measures.
