# Restore runbook and test record templates

Read when writing the restore runbook or recording a restore test.

## Restore runbook (database + files)
```markdown
# Restore runbook: <system>
**Owner / decision maker:** <role>   **Last tested:** <date>   **Measured RTO:** <h>   **Measured data loss:** <min>
**Objectives:** RPO <x>, RTO <y>

## 0. Decide
- What happened and when did the last good state exist? Target time (UTC): ______ confirmed by: ______
- Declare an incident first (see `incidentes`). Freeze deploys.

## 1. Access
- Break-glass account: <where, who can open>. Backup account id/region: <...>. KMS key: <...>.

## 2. Database
1. Restore the backup/PITR to a NEW instance at target time (command/console path).
2. Verify: row counts for <tables>, newest record time, a smoke query, migrations table version.
3. If partial recovery is enough, copy the needed rows into production instead of switching over.
4. Switch over: update connection string/secret, restart services, watch error rate.

## 3. Files
1. Restore the object versions at target time (versioning/lifecycle command).
2. Verify: sample 20 objects open correctly; count matches inventory.

## 4. Rebuild
- Infrastructure: apply IaC from <repo/tag>. Secrets: <procedure>. DNS: <export location>.

## 5. After
- Re-apply LGPD deletions executed since the backup (deletion log: <where>).
- Write the postmortem; update this runbook.
```

## Restore test record
| Date | Type (automated/full/game day) | Backup restored (time) | Target time | Time to restore | Data loss | Verified by | Result | Fixes opened |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
