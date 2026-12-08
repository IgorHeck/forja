# Retrospectiva — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Retros are held at milestone/incident close | list `docs/retros/` or calendar | medium |
| 2 | Each retro has a data section with numbers | open the last two retros | medium |
| 3 | Planned vs delivered is recorded | search the data table | low |
| 4 | Estimates vs actuals are compared | search the data table | low |
| 5 | Previous actions are reviewed in the next retro | compare consecutive retros | high |
| 6 | At most 3 actions per retro | count rows | low |
| 7 | Every action has owner and date | check table | medium |
| 8 | Actions exist in the tracker, not only in the doc | search issues by link | medium |
| 9 | Language is blameless (no names on failures) | read the text | medium |
| 10 | Severity high/critical incidents have an incident retro | match incident list with retros | high |
| 11 | Incident retros include a timeline and detection time | open the docs | medium |
| 12 | Actions dropped repeatedly without redesign | compare 3 retros | medium |
| 13 | A format is named and varied over time | read headers | low |
| 14 | Technical fixes were forwarded to `docs/solucoes/` | check links | low |
| 15 | No personal data (patients, citizens) in notes | grep names, CPF patterns | high |
| 16 | Cycle time is measured from a source, not guessed | look for a command or export | low |

## Plan: what this department delivers
- **foundation:** `docs/retros/` folder with the template; agree on cadence (per milestone plus after incidents) and on the three metrics to track (planned vs delivered, cycle time, incident count).
- **mvp:** first retro at the first milestone close; actions enter the tracker; first incident retro template tested on a simulated incident.
- **growth:** trend table across retros, rotate formats, retro on the retro every 4 cycles.
- **Decisions for the user:** team vs solo format (solo: monthly, 20 min), where actions live (recommended: the same tracker as work items), who facilitates (recommended: rotate).
- **Dependencies:** `progresso-marcos` (planned vs delivered data), `aprender` (technical causes), `infra-operacao` skills (incident timeline), `diretor`.
