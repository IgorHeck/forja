# Define the MVP — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | A product brief or equivalent exists and is current | look in `docs/`, README, issues; check dates | high |
| 2 | Problem is stated without a solution and has evidence | read the problem section | medium |
| 3 | A single primary user is named; buyer distinguished | read the user section | high |
| 4 | Assumptions are listed and ranked; riskiest has a test | read assumptions table | medium |
| 5 | Out-of-scope list exists with reasons | search brief and roadmap for it | high |
| 6 | Code contains features not in the brief | compare modules, routes and tables with in-scope list | medium |
| 7 | In-scope capabilities missing in code or issues | map each capability to code or an issue | high |
| 8 | Success metrics have definition, baseline, target and window | read metrics section | medium |
| 9 | Metrics are measurable: events or tables exist | grep for analytics events and queries | high |
| 10 | Stop/continue rule defined | read brief | low |
| 11 | Phases foundation / mvp / growth exist and have dated milestones | read roadmap | medium |
| 12 | Mandatory compliance is in the MVP, not deferred | check against sector rules (LGPD, health-record, fiscal) | critical if personal health data is handled without a legal basis; high otherwise |
| 13 | Scope changes are logged | git log of the brief, change section | low |
| 14 | MVP has no more than 3–5 capabilities or a justification | count in-scope items | medium |
| 15 | Appetite or time-box is stated and not silently extended | compare planned vs actual dates | medium |

## Plan: what this department delivers
- **foundation:** problem statement, target user, ranked assumptions with tests, appetite, draft scope with out-of-scope list. Acceptance: the user approves the brief.
- **mvp:** final scope, metrics with instrumentation list, milestones, pilot group definition, go / no-go review date.
- **growth:** metric review after launch, revisit triggers resolved, next-bet pitches.
- **Decisions the user must make:** primary user, appetite (weeks), the single outcome metric, which compliance items are mandatory. Recommend the smallest user group you can reach personally in the first month.
- **Dependencies:** `pesquisar-mercado` (segment, positioning), `priorizar` (order within scope), `estimar` (sizing against appetite), `jornadas-usuario` (flows), compliance skills.
