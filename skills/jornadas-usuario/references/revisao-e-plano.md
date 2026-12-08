# User journeys and flows — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Personas exist and match the product brief | read `docs/` product files | medium |
| 2 | Persona claims are tagged as evidence or assumption | scan persona docs | low |
| 3 | A journey map exists for the primary persona | look for the map | medium |
| 4 | Primary tasks have flow diagrams with a happy path | read flows | medium |
| 5 | Failure paths are documented | search for failure tables or error states | high |
| 6 | Routes in code match the screen inventory | list routes (for example `app/` or router file) and compare | medium |
| 7 | Each route has an entry point; no orphans | grep links or menu to each route | low |
| 8 | Code handles each documented failure (validation, 401/403, 404, 409, timeout) | read handlers and UI error states | high |
| 9 | Empty, loading and error states exist in the UI | grep for those components | medium |
| 10 | Time or steps to first value are measured | look for analytics events | medium |
| 11 | Permissions per role are enforced in routes | compare role table with guards | critical if data of other users or patients is exposed |
| 12 | Destructive or sensitive actions have confirmation, undo or audit | read the code paths | high |
| 13 | Offline and human touchpoints are considered | read the journey map | low |
| 14 | Journeys were validated with real users in the last 6 months | look for notes, dates | low |
| 15 | Diagrams render (valid Mermaid) | paste into a Mermaid renderer or run a linter | low |

## Plan: what this department delivers
- **foundation:** personas (primary first), jobs, journey stages for the primary persona, role-permission table.
- **mvp:** flows for the 3–5 key tasks with failure tables, screen inventory with entry points, first-run path, handoff pack for `design-ui`. Acceptance: every in-scope capability from the brief has a flow and every screen has an entry point.
- **growth:** journeys for secondary personas, support and renewal journeys, funnel analysis against the mapped steps, usability test notes.
- **Decisions the user must make:** primary persona, which flows are critical for the MVP, which channels (web, mobile, WhatsApp) the journey includes. Recommend one persona and one channel at first.
- **Dependencies:** `definir-mvp` (scope and persona), `pesquisar-mercado` (jobs, workarounds), `design-ui` (receives), `qualidade` (flows become test cases), security departments (role matrix).
