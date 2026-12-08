# Customer feedback — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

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
