# Prioritization — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | The backlog has an explicit order and not only labels | open tracker or roadmap; check for ranks or milestones | medium |
| 2 | The method is named and consistent | search docs for RICE, MoSCoW, Kano, WSJF or a stated rule | medium |
| 3 | Each top item has a written reason | read the top 10 rows | medium |
| 4 | The goal of the cycle is stated | look in roadmap or planning doc | high |
| 5 | Inputs are labelled data or guess | scan scoring table | low |
| 6 | Effort values come from sizing, not blanks | check effort column filled | medium |
| 7 | Dependencies are recorded and respected in the order | compare dependency list with ranks | high |
| 8 | Deviations from scores are documented | compare score order and final order | low |
| 9 | Security, legal and data-integrity items are ranked first or scheduled | search backlog for them | critical where unaddressed vulnerabilities or legal duties exist |
| 10 | Capacity cut line exists and the "not now" list is visible | read the roadmap | medium |
| 11 | More than ~30% of items marked top priority | count high labels | medium |
| 12 | Items older than 6 months at top without progress | check dates in tracker | medium |
| 13 | Code reflects the order: work merged recently matches the top ranks | compare git log of last cycle with ranks | high |
| 14 | Reserve for bugs and tech debt is visible | search for a capacity allocation | low |
| 15 | A re-scoring date or cadence exists | read the document | low |

## Plan: what this department delivers
- **foundation:** cycle goal, capacity, chosen method, backlog cleaned and rewritten as outcomes.
- **mvp:** scored and ranked backlog for the MVP, cut line, dependency map, "not now" list. Acceptance: the user can explain the top 5 reasons without the table.
- **growth:** re-scoring each cycle with real usage data; a deviation log; a Kano survey per major segment once there are users.
- **Decisions the user must make:** the cycle goal, the method, the capacity reserve. Recommend RICE for the backlog and MoSCoW only for the MVP cut.
- **Dependencies:** `definir-mvp` (scope and goal), `estimar` (effort), `pesquisar-mercado` and `jornadas-usuario` (value evidence).
