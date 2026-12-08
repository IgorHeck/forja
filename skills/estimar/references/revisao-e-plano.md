# Estimation — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Estimates are ranges, not single numbers | read plan or issue estimates | medium |
| 2 | Confidence level is stated | look for P50/P80 or equivalent | medium |
| 3 | Work is decomposed to under 1 day per leaf | count tasks over 3 days | medium |
| 4 | Testing, review, deploy and migration are included | search task list for them | high |
| 5 | Unknowns have a spike before dependent estimates | look for spikes or research tasks | medium |
| 6 | Assumptions and exclusions are written | read the estimate doc header | medium |
| 7 | Buffers are explicit and sized with reasons | find the buffer line | medium |
| 8 | External dependencies have their own tasks and wait times | search for vendor, approval, homologation items | high |
| 9 | A history of actual vs estimated exists | look for a log, tracker fields, git history | medium |
| 10 | Estimates were adjusted by past ratios | compare the latest forecast with history | low |
| 11 | Targets are not presented as estimates | read contract or roadmap statements | high |
| 12 | Single-person dependency (bus factor) is noted in the schedule | check assignments | medium |
| 13 | The date promised to a customer or contract falls inside the P80 range | compare promise with forecast | critical if a contractual penalty exists, otherwise high |
| 14 | Estimate is current: updated in the last milestone or scope change | check dates | low |
| 15 | Code history shows scope growth not reflected in estimates | compare git log of the milestone with the original task list | medium |

## Plan: what this department delivers
- **foundation:** reference tasks, scale, focus factor, estimate template, tracking log.
- **mvp:** decomposed task list for the MVP with ranges, spikes for the top unknowns, shared buffer, milestone forecast as a date range. Acceptance: every leaf under 1 day and every range has a confidence level.
- **growth:** monthly estimate-vs-actual review, velocity or throughput from 3+ cycles, calibrated buffers.
- **Decisions the user must make:** confidence level for commitments (recommend P80), buffer policy, whether to commit dates or ranges to customers (recommend ranges early).
- **Dependencies:** `definir-mvp` (scope and appetite), `priorizar` (consumes effort), `infra-operacao` and integration departments (external lead times).
