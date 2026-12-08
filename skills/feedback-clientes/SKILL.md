---
name: feedback-clientes
description: "Collecting and triaging customer feedback for a SaaS - channels (in-app, support, sales, interviews), a single inbox, tagging taxonomy, bug vs request vs question, linking feedback to backlog items and to customers (counting demand and revenue), avoiding loudest-voice bias, closing the loop with customers, and a monthly synthesis that hands off to prioritization. Triggers: feedback de clientes, pedidos de funcionalidade, caixa de entrada de feedback, triagem, tags de feedback, fechar o ciclo, avisar o cliente que foi entregue, síntese mensal, voz do cliente, NPS, entrevistas com clientes, feature request, customer feedback, voice of customer, close the loop. Not for - deciding the order of the backlog (priorizar), usage metrics (analytics-produto), bug fixing workflow and incident handling (incidentes), the release announcement (notas-cliente)."
license: MIT
metadata:
  department: crescimento-producao
  argument-hint: "[review|plan] <product, feedback source or process question>"
  forja-version: "0.2.0"
---

# Customer feedback

This department turns scattered comments from clinics, receptionists, support chats and sales calls into one searchable body of evidence that shows what customers need, how many ask, how much revenue stands behind each need, and what we told them in return. It guarantees a single inbox, a stable tagging scheme, demand linked to backlog items, and a closed loop.

## When to use
- Starting a feedback process for a new product or after the first customers arrive.
- Feedback lives in WhatsApp, e-mail, spreadsheets and people's heads.
- Preparing a monthly or quarterly product review, or writing a synthesis.
- Deciding how to count demand for a feature and who to tell when it ships.
- Auditing whether the roadmap reflects evidence instead of the loudest customer.

**Not for:** ranking and scheduling the backlog (`priorizar`); behavioural data and funnels (`analytics-produto`); the support desk itself, SLAs and bug triage by severity (the team's support and bug workflow); writing the announcement (`notas-cliente`); personal-data rules for storing messages (`lgpd`).

## Modes
- **build** — produces the inbox, taxonomy, intake templates, linking convention, loop-closing templates and the monthly synthesis document.
- **review** — audits the feedback process in an existing system; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of customer feedback for a new project; output follows the Department Plan in the same contract

## Core principles
1. **One inbox, many channels.** Collecting is easy; the value comes from centralising so patterns become visible.
2. **Record the problem, not only the proposed solution.** "Export to Excel" is a solution; "the accountant needs monthly totals" is the need.
3. **Demand is counted in customers and revenue, not in messages.** Ten messages from one clinic is one voice.
4. **Evidence beats volume of voice.** Compare against usage data and the target segment before acting.
5. **Closing the loop is part of the job.** People who were asked and never answered stop giving feedback.
6. **Feedback is personal data.** Names, phones and patient details must not leak into the backlog.

## Workflow (build)
1. **Map channels and owners** (rules 1-4): list where feedback appears today and who is responsible for pushing it into the inbox.
2. **Create the single inbox** (rule 5): a table in the issue tracker, Notion/Airtable/Sheet, or a feedback tool, with the fields in rule 6.
3. **Define the taxonomy** (rules 7-12) and write it as a one-page guide.
4. **Set the intake routine** (rules 13-16): who triages, how often, target response times.
5. **Link every item** to a customer account and to a backlog item (rules 17-22).
6. **Close the loop** (rules 23-27) with templates and a trigger when an item ships or is declined.
7. **Run the monthly synthesis** (rules 28-32) and hand the top themes to `priorizar`.
8. **Review the process** quarterly: Are all channels feeding the inbox? Is the untagged backlog under 10 %? Are replies on time?

## Rules

### Channels and intake
1. Cover at least five channels: in-app (a feedback button or short survey at key moments), support conversations, sales and onboarding calls, customer interviews (at least 4-6 per month, different roles), and public/behavioural sources (reviews, WhatsApp groups, community).
2. Assign each channel an owner who copies or forwards items to the inbox within one business day (support lead, sales lead, product).
3. Prefer asking at the moment of use: a one-question in-app prompt after a completed task (for example after the first booking) outperforms a quarterly mass survey; do not ask the same user more than once per 30-60 days.
4. In interviews ask about the last time they did the task and what happened; do not ask "would you use X?".
5. Use one inbox as the source of truth. Anything not in the inbox does not count; channel-specific tools may stay, but they feed the inbox by integration or a daily copy.
6. Use a standard record: id, date, source channel, reporter (internal user), customer account, customer contact role, verbatim quote (cleaned of personal data), interpreted need, type, tags, product area, status, linked backlog item, linked bug, severity/urgency, revenue at the time (MRR of the account), segment.

### Taxonomy and triage
7. Classify every item by type: **bug** (existing behaviour is wrong), **request** (new or changed capability), **question** (the product already supports it; the user did not know how), **praise**, **complaint** (price, service, process). Questions are documentation or onboarding gaps; count them, they point to UX debt.
8. Route bugs to the bug tracker immediately (with reproduction details), keep the feedback record linked; never let a bug wait for the monthly review.
9. Tag by product area (agenda, patients, billing, reports...), by job or need, by user role (reception, doctor, owner), and by customer segment (plan, clinic size, specialty).
10. Keep the tag list small and controlled (under about 40 tags), with definitions; add a tag only after it has been needed three times, review merges quarterly.
11. Add urgency separately from importance: urgency (blocking daily work), impact on revenue or retention (churn risk), strategic fit.
12. Keep an "Unclear" status for items needing a follow-up question; ask within 2 business days or close.
13. Triage the inbox at least twice a week at the start, weekly later; a triaged item has type, tags, account and next status.
14. Merge duplicates into one "need" record that keeps the list of linked accounts and quotes, instead of copying text.
15. Acknowledge a reporter within 1 business day ("received, here is what happens next").
16. Strip or mask patient data and health details from quotes; ask the reporter to remove them or store only a reference.

### Linking: demand and revenue
17. Link every request to a customer account (not just a contact) so demand is counted as distinct accounts.
18. Link every need to one backlog item (or create it); the backlog item holds the demand counts, never copy the text across systems.
19. For each backlog item compute: number of distinct accounts, number of mentions, total MRR/ARR of those accounts, share of segment accounts asking, number of churned or at-risk accounts citing it, and number of sales opportunities lost or blocked by it.
20. Weigh revenue and segment fit, but show raw counts too; a single large account is a different signal from twenty small ones.
21. Record churn and cancellation reasons as feedback with the account attached; they are the most expensive feedback.
22. Mark requests from outside the target segment as such; they inform but do not drive the roadmap.

### Closing the loop
23. Send a personal follow-up to each requester (not a mass newsletter) at three moments: receipt, decision (planned, not now, declined), and delivery.
24. When saying no, give the reason in one or two sentences and a workaround if one exists; an honest "not now" is better than silence.
25. Do not promise dates or features; say "under consideration" or "planned" until it is scheduled in a release.
26. Log every outbound message in the record so customers do not receive duplicate or conflicting answers.
27. When an item ships, notify the linked accounts and attach it to the release notes (`notas-cliente`); invite them to try it and tell you what is missing.

### Bias and synthesis
28. Counter loudest-voice bias: rank by distinct accounts and segment fit, ask quiet accounts directly (proactive interviews with accounts that never write), and cross-check against usage data before acting.
29. Counter recency bias: review the whole month, not only the last week; keep a rolling 90-day count per need.
30. Counter the sales bias: record who reported (sales, support, customer) and weight direct customer evidence higher than second-hand claims.
31. Produce a monthly synthesis (one to two pages): top 5 needs with counts and MRR, new emerging themes, notable churn reasons, questions that reveal documentation gaps, loop closure stats (items answered in time, items shipped with notification), and decisions requested. Hand the top needs to `priorizar`.
32. Track process metrics: share of items triaged within 5 business days, share linked to an account and to a backlog item (aim above 90 %), median time to first reply, share of shipped items with a customer notification (aim at 100 %).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | A single inbox exists and every channel feeds it | inspect the tool; compare with support/sales sources | high |
| 2 | Each channel has a named owner | read the process doc | medium |
| 3 | Records have the standard fields | open 10 random records | medium |
| 4 | Items are typed (bug/request/question/...) | count untyped items | medium |
| 5 | Bugs reach the bug tracker with reproduction details | sample 10 bug-type items | high |
| 6 | Tag list is controlled and documented | export tags; look for duplicates and singletons | low |
| 7 | Untriaged backlog is small and old items are closed | count items older than 14 days untriaged | medium |
| 8 | Requests are linked to customer accounts | percentage with an account | high |
| 9 | Requests are linked to a backlog item with demand counts | open 5 backlog items; check counts | high |
| 10 | Demand is counted in distinct accounts and revenue | check the formula | high |
| 11 | Churn reasons are captured and attached to accounts | search cancellation records | high |
| 12 | Personal and patient data are not stored in quotes | scan 20 records for names, CPF, health data | critical |
| 13 | Retention period and access to the inbox defined | read policy and access list | medium |
| 14 | Requesters are acknowledged and notified on decision | sample 10 closed items for outbound messages | medium |
| 15 | Shipped items trigger customer notification | compare the last 5 releases with notifications | medium |
| 16 | A monthly synthesis exists and was handed to prioritization | find the last 2 syntheses | medium |
| 17 | Interviews happen on a schedule, including quiet accounts | check interview log | low |
| 18 | Roadmap items trace back to evidence | pick 5 recent features; find their records | medium |
| 19 | Out-of-segment requests are marked | search the field | low |
| 20 | Process metrics tracked (triage time, linking rate) | find the dashboard | low |

## Plan: what this department delivers
**Foundation**
- Inbox with the standard record, type and tag guide, one named owner per channel, a rule to strip patient data, response templates.
- Link convention: account and backlog item on every record.

**MVP**
- In-app feedback entry point and one contextual question after the first completed task; weekly triage routine; first monthly synthesis; "feature shipped" notification flow with `notas-cliente`.

**Growth**
- Demand and revenue counts per backlog item automated from CRM/billing; cancellation survey; interview programme with quiet accounts; public roadmap or feature-request board if volume justifies it; AI-assisted clustering with human review.

**Decisions the user usually has to make:** the tool (a table in the tracker or Notion is enough at the start; a feedback tool when volume exceeds roughly 50 items per month); who triages; how revenue is attached to requests (needs a customer list with MRR); whether to expose a public board (recommend not at launch).

**Dependencies:** `priorizar` (consumes synthesis), `analytics-produto` (usage evidence), `notas-cliente` (loop closure), `lgpd` (retention and personal data in feedback), `pagamentos-brasil` (MRR per account).

## Anti-patterns
- Feedback in the founder's inbox and memory - one shared inbox.
- Counting messages instead of accounts - count distinct accounts and revenue.
- Building exactly what the loudest customer proposes - extract the need, test with others.
- Tag explosion with no definitions - small controlled taxonomy.
- Mixing bugs into the wishlist - route bugs to the bug tracker at once.
- Silence after a request - at least acknowledge, decide and notify.
- Promising dates in replies - promise nothing not scheduled.
- Saving full chat dumps with patient data - keep a cleaned quote and a reference.

## Handoffs
- `priorizar` receives: the monthly synthesis with counts, revenue and evidence; returns: decisions to reply to requesters.
- `analytics-produto` receives: questions to validate with usage; returns: adoption data to cross-check requests.
- `notas-cliente` receives: shipped items with requester accounts.
- The bug tracker receives: bugs with reproduction details.
- `lgpd` receives: what personal data lives in the inbox, retention and access.

## Sources
- [Productboard - A guide to building effective product feedback loops](https://www.productboard.com/blog/a-guide-to-building-effective-product-feedback-loops/) - sources to collect from, centralising in one place, analysing and closing the loop as a continuous process.
- [Productboard - How to organize customer feedback](https://www.productboard.com/blog/how-to-organize-customer-feedback/) - central repository with a standard entry, broad categories plus specific tags, segments, mitigating bias through varied sources and criteria.
- [UserVoice - 7 best practices for closing the customer feedback loop](https://uservoice.com/blog/close-customer-feedback-loop) - personal follow-ups, timing (receipt, decision, shipment), logging messages, honest no.
