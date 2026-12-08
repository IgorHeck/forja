# Incident templates

Read when declaring an incident, writing a status update, or running a postmortem.

## Severity table (default)
| Level | Meaning | Response | First public update | Cadence |
| --- | --- | --- | --- | --- |
| SEV1 | Product down, data loss/exposure, personal-data breach | Page now, IC, all hands | 15 min | 30 min |
| SEV2 | Major feature broken or severe degradation | Page now, IC | 15 min | 60 min |
| SEV3 | Partial/minor impact, workaround exists | Fix in working hours, owner assigned | optional | on change |
| SEV4 | Cosmetic / no customer impact | Ticket | none | none |

## Status page messages
**Investigating:** "We are investigating reports that <what users see>. Some customers may be unable to <action>. We will post the next update by <time>."
**Identified:** "We identified the cause of <impact> and are working on a fix. Next update by <time>."
**Monitoring:** "A fix is in place and we are monitoring. <Impact> should be resolved; tell us at <support> if you still see problems. Next update by <time>."
**Resolved:** "The incident is resolved as of <time, timezone>. Impact: <who/what/how long>. We will publish a summary by <date>."
**Data concern (only after legal/DPO review):** "We are investigating whether personal data was affected. We will inform affected customers directly and as required by law."
Avoid: guessing the cause, blaming vendors, promising fix times.

## Direct customer e-mail (SEV1)
Subject: [Incident] <product> <impact> - <date>
Body: what happened in one line; who is affected; what we are doing; what you can do; when the next update comes; contact.

## Timeline log
| Time (UTC) | Who | Event / action / hypothesis | Result |
| --- | --- | --- | --- |
| hh:mm | name | Alert fired / customer report | |
| hh:mm | IC | Declared SEV<n>; roles assigned | |

## Personal-data incident assessment (start on suspicion)
1. Time the incident became known (starts the 3-business-day clock): ____
2. Data involved (categories, sensitive?), number of data subjects, was it encrypted/protected: ____
3. Controller or processor? If processor: notify controller now: ____
4. Risk or relevant damage likely? (reasoning recorded): ____
5. Decision, decider, time; ANPD communication filed (date/protocol); data subjects informed (how/when): ____
6. Entry added to the incident register (also if not notified): ____

## Postmortem template
```markdown
# Postmortem: <title> (SEV<n>) - <date>
**Authors:** <one drafter>  **Reviewers:** <names>  **Status:** draft | reviewed | closed
## Summary
Two or three sentences: what happened, impact, duration.
## Impact
Customers affected, requests failed, data lost (yes/no), minutes of downtime, SLO/error budget consumed, support tickets.
## Timeline (UTC)
Detection, declaration, key actions, communications, mitigation, resolution (link the timeline log).
## Contributing causes (five whys)
<several causes; no names>
## Detection and response
How we found out; time to detect / mitigate / resolve; what delayed us.
## What went well / what went badly / where we were lucky
## Action items
| # | Action | Type (prevent/detect/mitigate) | Owner | Due | Priority | Tracker link |
| --- | --- | --- | --- | --- | --- | --- |
## Supporting material
Graphs, dashboards, logs (no personal data).
```
