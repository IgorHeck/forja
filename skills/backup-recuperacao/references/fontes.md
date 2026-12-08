# Backup and Disaster Recovery — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [AWS, Disaster recovery options in the cloud](https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html) — four DR strategies, backups and PITR, cross-region/account copies, replication vs corruption, scheduled test restores.
- [Google Cloud, Disaster recovery planning guide](https://docs.cloud.google.com/architecture/dr-scenarios-planning-guide) — RTO/RPO definitions, setting them from business impact, DR testing, auditable recovery.
- [PostgreSQL, Continuous archiving and PITR](https://www.postgresql.org/docs/current/continuous-archiving.html) — base backup, WAL archiving, `restore_command`, `recovery_target_time`, caveats, `pg_dump` limits.
- [AWS, S3 Object Lock](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html) — WORM, governance vs compliance mode, legal hold, requires versioning.
- [CISA, Back up business data](https://www.cisa.gov/back-business-data) — the 3-2-1 rule, scheduled recovery tests, encryption.
- [CISA, #StopRansomware Guide](https://www.cisa.gov/stopransomware/ransomware-guide) — offline encrypted backups, testing restores, immutable storage caution.
- [Lei 13.709/2018 (LGPD), arts. 15-16, 46](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) — end of processing, deletion, conservation exceptions, security measures.
