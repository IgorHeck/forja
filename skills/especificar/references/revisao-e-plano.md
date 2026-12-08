# Specify (proposal and delta specs) — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | `forja/` exists with `config.yaml` and `specs/` | `ls forja forja/specs` | medium |
| 2 | Every shipped capability (module, area) has a spec under `forja/specs/<capability>/spec.md` | Compare modules and routes in the code with the folders | high |
| 3 | Specs are named by durable capability, not by work item | Read folder names | low |
| 4 | Every requirement is one observable behavior with SHALL/MUST | Read each requirement; flag adjectives without a measure | high |
| 5 | Every requirement has at least one scenario with WHEN/THEN | Search for requirements with no `#### Scenario:` | high |
| 6 | Scenarios use exactly four `#` | `grep -n "^###\? Scenario" forja/specs -r` | high |
| 7 | Requirements cover errors, permissions and edge cases, not only the happy path | Read scenarios against the feature | medium |
| 8 | No technology names in requirements | Search for framework, library, table, class names | medium |
| 9 | Specs match what the code does | Compare scenarios with tests and code paths; list behavior with no spec and specs with no behavior | high |
| 10 | Every change in flight has a proposal and consistent capability list | Compare `proposal.md` capabilities with `specs/` folders | medium |
| 11 | Delta specs use ADDED/MODIFIED/REMOVED correctly against `forja/specs/` | MODIFIED headers exist in the main spec; ADDED headers do not | high |
| 12 | MODIFIED blocks are complete, REMOVED has reason and migration | Read the delta | medium |
| 13 | Requirements for sensitive data state privacy in business terms, legal terms cited or open | Read specs touching patient or payment data | high |
| 14 | Main specs have `## Purpose` and no leftover `TBD` or delta headers | `grep -rn "TBD\|## ADDED" forja/specs` | low |
| 15 | At most 3 open questions in approved proposals | Read "Suposições" and open items | medium |
| 16 | Project principles exist in `forja/config.yaml` and proposals respect them | Read `context` and `rules` | medium |
| 17 | Requirement length is at most 500 characters before the first scenario | Read long requirements | low |
| 18 | Archived changes still match `forja/specs/` (no drift) | Compare the last archived deltas with the main specs | medium |

## Plan: what this department delivers
**Applies:** yes for any project that will build features; `later` only for a pure spike with no users.

**Foundation phase**
- `forja/config.yaml` with `context` and the project principles in `rules` (privacy and tenancy, money handling, testing, security) agreed with the user, created through `mudanca iniciar` — acceptance: every proposal template reads them.
- A capability map when the product has several independent modules (module, responsibility, depends on, build order) — acceptance: approved; it fixes the folder names under `forja/specs/`.

**MVP phase**
- One change per MVP feature with `proposal.md` and delta specs, clarified — acceptance: quality bar passed, at most 3 open questions.
- Requirement checklists for risky areas (patient data, payments, accessibility) — acceptance: reviewed before `planejar`.
- After archive, `forja/specs/` holds the current behavior of every shipped capability.

**Growth phase**
- Changes that modify shipped behavior through MODIFIED deltas; periodic review of spec drift against the code — acceptance: each change links the capability it extends.

**Decisions the user usually has to make:** the project principles; how finely to split capabilities; which clarification answers to accept; whether legal rules for clinic data are confirmed (open until checked with official sources).

**Dependencies:** needs the product brief and `definir-mvp` scope; feeds `impacto`, `planejar`, `estimar`, `priorizar`, `tdd` and `virar-issues`; privacy specifics go to `lgpd`; screens to `jornadas-usuario`.
