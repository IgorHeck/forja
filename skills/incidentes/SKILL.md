---
name: incidentes
description: "Designs and runs incident response for a small team, covering severity levels, declaring an incident, roles (incident commander, operations, communications), status page and customer message templates, timeline logging, mitigate-before-root-cause, blameless postmortems with owned action items, on-call basics, and the LGPD/ANPD notification of security incidents involving personal data (Resolução CD/ANPD nº 15/2024). Use when production is broken, when setting up an incident process, or after an incident. Triggers: \"incidente\", \"sistema fora do ar\", \"outage\", \"postmortem\", \"pós-mortem\", \"plantão\", \"on-call\", \"página de status\", \"vazamento de dados\", \"comunicar ANPD\", \"severidade\", \"incident response\". Not for: alert design (observabilidade), restoring backups step by step (backup-recuperacao), fixing the bug itself."
license: MIT
metadata:
  department: infra-operacao
  argument-hint: "[review|plan] <system, repo path or product description>"
  forja-version: "0.2.0"
---

# Incident Response

This department makes sure that when production breaks, a small team knows who decides, how to restore service fast, what to tell customers, and how to learn from it without blame. It also covers the legal duty to notify the ANPD and data subjects when an incident involves personal data.

## When to use
- Production is down, degraded, leaking data or losing data right now.
- Creating the incident process: severities, roles, templates, on-call, status page.
- Writing or reviewing a postmortem; tracking its action items.
- A suspected breach of personal data (decide whether ANPD and data subjects must be told).

**Not for:** designing alerts and dashboards (`observabilidade`); the restore procedure itself (`backup-recuperacao`); security investigation and forensics depth (`seguranca-conformidade`); contractual SLA credits (legal).

## Modes
- **build** — creates the incident process: severity table, roles, runbook folder, status page, templates, on-call schedule, postmortem template; or, during a live incident, coaches the response step by step and writes the timeline.
- **review** — audits incident readiness of an existing system; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of incident readiness for a new project; output follows the Department Plan in the same contract

If invoked without a mode: a live outage means build (live response, see Live response below); "audit/are we ready" means review; a new product description means plan. Read the Project Profile first.

## Core principles
1. **Mitigate first, understand later.** Restore service (roll back, disable a feature, fail over) before hunting for the root cause; keep evidence while doing so.
2. **One person decides.** An incident commander coordinates; everyone else works in a defined role. A single owner removes the argument.
3. **Declare early.** An unneeded incident costs minutes; a late one costs hours and trust.
4. **Say something quickly, then keep saying it.** Customers forgive outages more than silence.
5. **Blameless, but not consequence-free for the system.** Ask what let the mistake happen; every postmortem ends in owned, dated action items.

## Workflow (build)
1. Read the Project Profile. Identify who can be on call, the status page host, the customer channels and the personal data held. Result: roster and contact list.
2. Define severity levels (Rules, Severity) and write them into the runbook folder. Result: `docs/incidents/severity.md`.
3. Set up a status page on infrastructure separate from the product, and an internal incident channel convention (`#inc-YYYYMMDD-short-name`). Result: page reachable when the product is down.
4. Write the message templates and postmortem template from `references/templates.md`. Result: templates stored in the repo.
5. Set the on-call rotation, escalation path and a paging tool; run one test page. Result: acknowledged test page in under 5 minutes.
6. Rehearse a game day (fake incident, 30 minutes). Result: gaps fixed in the runbooks.
7. After every SEV1/SEV2, run the postmortem process (Rules, Postmortem). Result: published postmortem and action items in the tracker.

## Live response (what to do when it is on fire)
1. Declare: pick a severity (if unsure, take the higher), open the incident channel and a timeline document, name the commander.
2. Assign: commander, one operations lead who alone changes production, a communications owner. In a team of two, one is commander+comms and the other operations.
3. Post the first status update within 15 minutes for SEV1/SEV2 (acknowledge, impact, next update time).
4. Mitigate: check the last deploy and flags first; roll back or disable before debugging. Log every action and time in the timeline.
5. Update every 30 minutes (SEV1) or 60 minutes (SEV2) even when nothing changed, and state the next update time.
6. Resolve: confirm with metrics and a user-level check, post the resolution, schedule the postmortem.
7. Ask at every 30 minutes: is this a possible personal-data incident? If yes, start the ANPD assessment (Rules, ANPD) in parallel.

## Rules

### Severity and declaring
1. Use four levels and write the criteria down. Default for a small SaaS: SEV1 = product down or data loss/exposure for many customers, or a security breach of personal data; SEV2 = major feature broken or severe degradation for a significant share of customers; SEV3 = partial or minor impact with a workaround; SEV4 = cosmetic or no customer impact, handled as a ticket.
2. When unsure between two levels, choose the higher and reassess in the postmortem.
3. Declare an incident if any holds: customers can see the problem, a second person is needed to fix it, or one hour of focused work has not solved it.
4. Any suspected exposure, loss or unauthorised access to personal data is at least SEV2 until assessed, and always triggers the ANPD assessment.

### Roles
5. Name an incident commander (IC) for every SEV1/SEV2. The IC holds the big picture, assigns work, decides and removes blockers; the IC does not type commands in production. Any trained person can be IC; the role rotates.
6. Name an operations lead; only operations changes the system during the incident, so changes are never concurrent and untracked.
7. Name a communications owner who writes the status page, customer messages and internal updates, and may also keep the timeline. In a 2-3 person team, combine roles but never combine IC with the person debugging.
8. Hand off the IC role explicitly ("you are IC now", wait for acknowledgement) and brief the incoming person; announce changes in the channel.
9. A responder who is stuck or unsure escalates; never wait alone for more than 15 minutes on SEV1.

### Timeline and mitigation
10. Keep a timeline document from minute one with UTC timestamps: detection, declaration, each action and who did it, each hypothesis and result, each customer update, resolution.
11. Prefer reversible mitigations in this order: roll back the last deploy, disable a feature flag, scale or restart, fail over, restore data. Never make irreversible changes (dropping data, manual production edits) during an incident without the IC's explicit approval, a stated rollback and a recorded command.
12. Preserve evidence before cleaning up: snapshot logs, take database and instance snapshots, keep copies of malicious requests; do not wipe a suspected compromised host before capture.
13. Keep the incident channel to responders; side discussions go elsewhere.

### Communication
14. Run a status page hosted independently from your product, with subscribers and statuses Investigating, Identified, Monitoring, Resolved; link it from the app and support e-mail.
15. First public message within 15 minutes of declaring SEV1/SEV2: acknowledge, describe the user-visible impact in plain language, say what is being done, give the next update time. Do not speculate on cause.
16. Update at least every 30 minutes for SEV1 and every 60 minutes for SEV2 while customers are affected, even with "no change"; always state the next update time.
17. Notify key (B2B/clinic) customers directly by e-mail or phone for SEV1; give them a support contact. Keep wording plain; no blame on vendors in public text.
18. Involve legal or the DPO early in any incident that may involve data loss or exposure; do not delay customer communication for it, but have them review wording that mentions personal data.
19. Never promise a fix time you cannot control; promise the next update time instead.

### Postmortem
20. Write a postmortem for every SEV1 and SEV2, any data loss, any incident that needed a rollback or manual intervention, and any incident found by a customer before monitoring. Anyone may request one.
21. Hold the review meeting within 1-2 business days of resolution and publish the draft within 5 business days; use the template in `references/templates.md`.
22. Keep it blameless: describe decisions given what people knew then, and ask what in the system allowed or hid the failure; never name an individual as the cause.
23. Use "five whys" to reach contributing causes, usually several, rather than one root cause. Include detection (how long until we knew), response and what went well.
24. Every action item has one named owner, a due date, a priority and a tracker link; distinguish prevent, detect and mitigate actions. Review open items weekly until done; unreviewed postmortems are worthless.
25. Store postmortems in a searchable place and exclude personal customer data from them.

### On-call (small team)
26. Run a weekly rotation with a primary and a backup; the backup shift should follow the primary so handoff carries context. With fewer than three people, rotate weekly and set a clear limit on night pages, and compensate time off.
27. Escalate to the backup if the primary has not acknowledged within 5 minutes; start with push, then phone/SMS repeating each minute.
28. The page tool must bypass Do Not Disturb; the on-call person needs a laptop, connectivity, access and credentials tested before the shift.
29. Hand off at shift end with a short summary: open issues, flapping alerts, likely repeats. An incident that starts in your shift is yours until handed off with agreement.
30. Page only for actionable, urgent, user-visible problems; everything else is a ticket (see `observabilidade`). On-call is not "fix everything alone": escalating is expected.

### LGPD / ANPD
31. A security incident that may cause relevant risk or damage to data subjects must be notified to the ANPD and to the affected data subjects (LGPD art. 48; Resolução CD/ANPD nº 15, de 24/04/2024, the Regulamento de Comunicação de Incidente de Segurança). According to the ANPD's official incident page, the deadline for both is three business days (dias úteis), counted from when the controller knows the incident affected personal data, unless specific legislation sets another deadline. Confirm the current text on the ANPD page before notifying, because the regulation may be revised.
32. The communication is mandatory when the incident is confirmed, involves personal data under the LGPD, and may cause relevant risk or damage. Treat health data (sensitive), data of children, financial data, authentication data and large-scale data as strong indicators of relevance; the controller assesses context, volume, data type, harm potential, whether data was protected (for example encrypted) and mitigation.
33. Notifying data subjects: plain language, direct where possible, covering the nature of the data, risks and impacts, measures taken or planned, the date the incident became known, a contact (and DPO), and reasons for any delay.
34. Record every security incident, notified or not, with the risk assessment and the reason for not notifying; the regulation (as reproduced in a consolidated-text mirror, not yet checked against the official Diário Oficial) asks for at least five years of retention of these records.
35. Open questions to confirm with the DPO or legal counsel before relying on them: whether small-size processing agents (agentes de tratamento de pequeno porte) get double deadlines under the regulation and whether the company qualifies; the 20-business-day window for complementary information; whether the company is controller or processor for each affected dataset (a processor must tell the controller promptly and contract terms may set shorter deadlines); the current ANPD submission channel and form.
36. If a clinic customer is the controller and you are the processor, notify the customer immediately with the facts you have; the controller then decides and files with the ANPD, and your contract should fix this timing.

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

## Anti-patterns
- Debugging to find the root cause while the site stays down: roll back or disable first.
- Everyone fixing at once with no commander: conflicting changes and no record. Name an IC.
- Silence until the fix: update on a cadence, even "no change".
- Postmortem that names a person: fix the system; ask why it was possible.
- Action items "improve monitoring" with no owner or date: make them specific, owned and dated.
- Status page hosted on the same infrastructure as the app: host it elsewhere.
- Waiting to be sure before deciding about ANPD: the three business days run from awareness; start the assessment on suspicion.

## Handoffs
- `observabilidade`: alert priorities become severities; every page links a runbook.
- `backup-recuperacao`: data-loss incidents invoke the restore runbook.
- `seguranca-conformidade`: containment, credential rotation, forensics, DPO role.
- `brasil` skills: LGPD detail and ANPD submission specifics.
- See `references/templates.md` for status messages, the timeline log and the postmortem template.

## Sources
- [Google SRE Book, Managing Incidents](https://sre.google/sre-book/managing-incidents/) — roles, declaring early, live incident document, handoffs.
- [Google SRE Book, Postmortem Culture](https://sre.google/sre-book/postmortem-culture/) — blameless principles, triggers, review, follow-up.
- [Atlassian, Incident management handbook](https://www.atlassian.com/incident-management/handbook) — incident manager role, chat room, tracking.
- [Atlassian, Incident communication](https://www.atlassian.com/incident-management/incident-communication) — status page as source of truth, update cadence, templates, security incidents.
- [Atlassian, Postmortems](https://www.atlassian.com/incident-management/postmortem) — blameless review, five whys, template sections, review timing.
- [PagerDuty, Incident response guide](https://docs.pagerduty.com/ops-guides/incident-response-guide) — structure of roles and process.
- [PagerDuty, Severity levels](https://docs.pagerduty.com/ops-guides/incident-response-guide/severity-levels) — severity criteria; treat the higher level when unsure.
- [PagerDuty, Being on-call](https://docs.pagerduty.com/ops-guides/incident-response-guide/being-oncall) — on-call duties, 5-minute escalation, backup, handoff.
- [ANPD, Incidente de segurança](https://www.gov.br/anpd/pt-br/assuntos/incidente-de-seguranca) — official page: three business days, content for data subjects, criteria for mandatory notification.
- [Resolução CD/ANPD nº 15/2024 (consolidated text, Normas Brasil)](https://www.normasbrasil.com.br/norma/resolucao-15-2024_458235.html) — articles on deadlines, content, record keeping; secondary mirror, to be checked against the Diário Oficial da União.
- [Lei 13.709/2018 (LGPD), art. 48](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) — duty to notify ANPD and data subjects.
