# Cutover runbook and sign-off

Read when: planning the cutover or the customer acceptance.

## Timeline template
| When | Step | Owner | Duration (from last dry run) | Check |
| --- | --- | --- | --- | --- |
| T-14 d | Mapping and rules frozen; final dry run scheduled | migration lead | | approvals filed |
| T-7 d | Final dry run under cutover conditions | executor | measured | report archived |
| T-2 d | Go/no-go pre-check; communication to users | project manager | | |
| T-0 start | Legacy set read-only (freeze window opens); backup of legacy and of target; restore test evidence | DBA / customer IT | | backups verified |
| T+0 | Final extract, staging, load, validation | executor | | report |
| T+go/no-go | Decision with the numbers | decision maker named | | criteria met? |
| T+go | Enable new system; re-enable triggers and integrations | | | smoke tests |
| T+1..N | Legacy read-only; issue triage | | | log |

## Go/no-go criteria (fill with numbers)
- Zero unexplained differences in counts; control sums within the agreed tolerance (default zero).
- Zero critical rejects; high rejects have approved handling.
- Key customer reports match.
- Backup restore verified; rollback rehearsed.
- Named people available during the window.

## Rollback
1. Stop the new system for users.
2. Restore target from the pre-load backup (or discard the loaded schema).
3. Re-enable the legacy system for writing; communicate.
4. Record the cause and plan a new window.

## Sign-off document
Scope; run id and date; reconciliation tables; accepted exceptions with owners; list of data not migrated and where it is archived; ID map delivery; name, role, date and signature of the customer's responsible person; name of the delivering person.

## LGPD checklist for the transfer
- Roles documented (controller, operator) and instruction on file.
- Transfer channel encrypted; access list of named people.
- No real data on personal devices or public tools.
- Masked data for development.
- Deletion of working copies scheduled and recorded.
- Incident contacts agreed.
