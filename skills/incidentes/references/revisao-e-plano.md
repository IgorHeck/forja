# Incident Response — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Severity levels are written with criteria | Look for `docs/incidents/` or equivalent | high |
| 2 | An incident commander and a backup are named for every shift | Roster / on-call tool | high |
| 3 | A paging tool reaches a human out of hours, tested in the last 3 months | Tool config and test log | critical if production has no way to be paged |
| 4 | Escalation exists if the primary does not answer (5 min) | Escalation policy | high |
| 5 | A status page exists on separate infrastructure | Open it while the app is down (or check hosting) | high |
| 6 | Customer message templates exist | Template folder | medium |
| 7 | A timeline/incident document template exists | Template folder | medium |
| 8 | Runbooks exist for the top alerts and are linked from them | Alert rules and docs | high |
| 9 | Rollback is a documented, tested, single action | Deploy docs, last rollback | high |
| 10 | Postmortem template and blameless policy exist | Template folder | medium |
| 11 | Past SEV1/SEV2 incidents have postmortems | Postmortem folder vs incident list | medium |
| 12 | Action items have owner, date and tracker link, and are closed | Tracker | high |
| 13 | There is a documented procedure for personal-data incidents with the 3-business-day deadline | Docs | critical when the system holds personal or health data |
| 14 | Contacts for DPO, legal and key customers are in the runbook | Docs | high |
| 15 | An incident register (including non-notified incidents) is kept | Register file | medium |
| 16 | Processor contracts define breach notice times to controllers | Contracts/DPA | high |
| 17 | A game day or incident drill happened in the last 12 months | Report | medium |
| 18 | On-call load is sustainable (pages per week reviewed) | Paging stats | medium |
| 19 | Incident access to production is available to responders and logged | IAM review | medium |
| 20 | Evidence preservation steps exist for security incidents | Runbook | high |

## Plan: what this department delivers
- **foundation:** severity table; named on-call person with a phone-reaching alert route; status page; rollback procedure; personal-data incident checklist with ANPD deadline; contact list.
- **mvp:** roles and runbooks for the top alerts; message and postmortem templates; incident channel convention; postmortem for each SEV1/SEV2; incident register.
- **growth:** primary+backup rotation with an escalation policy; quarterly game days; weekly action-item review; incident metrics (time to detect, mitigate, resolve); customer-facing postmortems for major incidents.

Decisions the user usually has to make: who is on call and with what compensation; status page vendor; SEV1 criteria and update cadence; who is DPO/encarregado and who may talk to customers; whether the company is controller or processor for each dataset.

Dependencies: `observabilidade` (alerts, runbooks, dashboards), `backup-recuperacao` (restore procedures), `seguranca-conformidade` (forensics, containment, DPO), `brasil` skills (LGPD, ANPD forms), `deploy`/CI (rollback).
