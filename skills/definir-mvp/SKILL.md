---
name: definir-mvp
description: "Defines what goes into the first version of a product and what waits: problem statement, target user, riskiest assumptions, MVP scope with an explicit out-of-scope list, appetite, success metrics, milestones and phases (foundation / mvp / growth). Produces a product brief. Use when starting a product or feature, cutting scope, writing a brief or PRD outline, or auditing whether an existing product's scope matches its goals. Triggers: definir MVP, escopo do MVP, o que entra na primeira versão, product brief, briefing de produto, problema, hipóteses, métricas de sucesso, marcos, fases, cortar escopo, lean startup, appetite. Not for: market research (pesquisar-mercado), ordering a backlog (priorizar), sizing work (estimar), screens (design-ui)."
license: MIT
metadata:
  department: produto
  argument-hint: "[review|plan] <product idea, feature or existing product>"
  forja-version: "0.1.0"
---

# Define the MVP

This department decides what the first version contains, what it deliberately leaves out, and how the team will know it worked. It guarantees a one-to-two page product brief with a problem statement, a named target user, ranked assumptions, a bounded scope with an out-of-scope list, measurable success criteria and a phased plan.

## When to use
- Starting a new product, module or large feature.
- Scope is growing and someone must cut.
- A brief, PRD outline or roadmap is needed.
- Auditing an existing product: does the scope still match the problem and the metrics?

**Not for:** competitor and market data (`pesquisar-mercado`); ordering items inside a scope (`priorizar`); sizing and scheduling (`estimar`); flows and screens (`jornadas-usuario`, `design-ui`); architecture (`arquitetura-dados` and other departments).

## Modes
- **build** — produces `docs/product/product-brief.md` and a phased scope list.
- **review** — audits the product's brief, roadmap, issues and docs/ specs and how the code reflects them; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of product definition for a new project; output follows the Department Plan in the same contract

## Core principles
1. **Start with the problem, not the solution.** The brief names who is hurt, how, and what it costs them before any feature appears.
2. **An MVP is an experiment.** Its purpose is validated learning about the riskiest assumption, not a small product. Progress is measured by what is learned and proven.
3. **Fix the time, flex the scope.** Set an appetite (how much time the problem is worth) first, then shape the solution to fit; do not estimate an open-ended wish list.
4. **Out of scope is as important as in scope.** An explicit "not now" list prevents silent growth.
5. **Safety and law are not optional features.** For health, finance and public sector, minimum compliance and data safety belong in the MVP, not growth.

## Workflow (build)
1. **Read the Project Profile and any market brief.** Do not re-ask answered questions.
2. **Write the problem statement:** "<User> struggles with <situation> because <cause>, which costs <time/money/risk>." Add evidence (interviews, tickets, data) and its grade. Result: 3–5 sentences, no solution words.
3. **Name the target user** for version 1: one primary persona, one economic buyer if different, and who is explicitly not served yet.
4. **State the job and the desired outcome** as measurable ("front desk confirms next-day appointments in under 2 minutes per patient").
5. **List assumptions** (value, usability, feasibility, viability) and rank by risk (impact if wrong x uncertainty). Mark the riskiest 1–3 as leap-of-faith assumptions.
6. **Design the cheapest test** for each leap-of-faith assumption (interview, concierge, clickable prototype, landing page, thin vertical slice). Result: a test with a pass/fail threshold.
7. **Set the appetite:** small batch (1–2 weeks) or big batch (about 6 weeks) per bet, or an explicit calendar for the whole MVP.
8. **Draw the MVP scope** as a thin end-to-end slice of the primary job. Write the in-scope list (capabilities, not screens) and the out-of-scope list with a reason and a revisit trigger.
9. **Define success metrics** (see Rules) with baseline, target and date.
10. **Split into phases and milestones:** foundation / mvp / growth, each milestone ending in something a user can do or a decision.
11. **Record risks and open questions**; get explicit user approval of the brief before it feeds other departments.

## Rules
### Problem and user
1. Write the problem without naming a feature, technology or screen.
2. Name one primary user for the MVP; "clinics" is a market, "reception staff of 1–3 doctor clinics" is a user.
3. Separate user, buyer and approver when they differ (clinic owner pays, receptionist uses).
4. Attach evidence to each claim, graded fact / estimate / assumption; an untested belief is listed as an assumption.
5. Write non-goals in the problem section too, for example "not replacing the hospital ERP".

### Assumptions and validation
1. Rank assumptions by (impact if false) x (uncertainty); test the top ones first.
2. Every leap-of-faith assumption gets a test with a metric, a sample size or time window and a decision rule ("if fewer than 5 of 10 book a second visit, narrow the segment").
3. Prefer tests that need days, not weeks: fake door, concierge service, manual back-office, prototype.
4. Record the result of each test in the brief; kill or pivot openly when a test fails.

### Scope
1. Define scope as a vertical slice: the user can complete the primary job end to end, however roughly.
2. Express scope as capabilities ("patient books online and receives confirmation") rather than screens or tables.
3. Keep an explicit out-of-scope list: each line has a reason (not needed for the job, high cost, unproven) and a trigger to revisit (metric or date).
4. Treat table-stakes and compliance items (authentication, backup, audit trail, LGPD basics for personal data, mandatory fiscal or health-record rules for the sector) as in scope; cite which rule requires them.
5. Cap the MVP at 3–5 capabilities; if there are more, the slice is not thin enough.
6. Run a cut pass: for each in-scope item ask "could the first 10 users succeed without it, using a manual workaround?" and cut when yes.
7. Use an appetite, then reduce scope to fit; if the work does not fit the time-box, cut scope or stop, do not extend by default.
8. Any scope change after approval is recorded in the brief with date and reason.

### Success metrics
1. Pick one primary outcome metric and at most 3 supporting ones; vanity totals (sign-ups, page views) do not count alone.
2. Each metric has a definition (formula), baseline, target, window and data source, for example "weekly active clinics: clinics with at least 10 appointments created in a 7-day window".
3. Include one learning metric tied to the riskiest assumption (retention at week 4, share of appointments booked online).
4. Define the stop/continue rule in advance: what result means persevere, change course or stop.
5. Make sure the metric can be measured by the MVP itself (events and tables exist); list instrumentation as scope.

### Phases and milestones
1. **foundation:** what must exist before the first real user (auth, environments, backups, legal base, baseline instrumentation, repository and CI).
2. **mvp:** the thin slice plus the learning instrumentation, released to a small named group.
3. **growth:** what is built after the learning signal: scale, secondary personas, integrations, billing sophistication.
4. Each milestone has a demonstrable outcome ("3 pilot clinics book real appointments"), a date range (not a single date) and an owner.
5. Insert a go / no-go review at the end of mvp using the success metrics.

### Brief template
```markdown
# Product brief: <name>  (version, date, owner)
## Problem  (statement, evidence + grade, non-goals)
## Target user and buyer
## Job and desired outcome
## Assumptions  (ranked; leap-of-faith marked; test, threshold, result)
## Appetite and constraints  (time, team, budget, legal)
## MVP scope  (in: capabilities; out: item, reason, revisit trigger)
## Success metrics  (definition, baseline, target, window, source, stop/continue rule)
## Phases and milestones  (foundation | mvp | growth)
## Risks and open questions
## Approval  (who, date)
```

### Governance of the brief
1. Keep one brief per product or bet, versioned in the repository; link it from the README.
2. Review the brief at each milestone end and at every scope change; update the date and the version.
3. Write open questions with an owner and a due date; an open question without owner is a hidden assumption.
4. Share the brief with design, engineering and, when relevant, support before approval; record objections.
5. Keep requirements detail out of the brief; when the bet is approved, move it into a PRD or specs under `docs/`.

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

## Anti-patterns
- "MVP" as a low-quality full product: define the learning goal instead.
- Feature list without a problem: write the problem first.
- Out-of-scope kept in someone's head: write it down.
- Metrics chosen after launch: define before building.
- Deferring legal basics to "later": they are foundation work.
- Extending the deadline when scope does not fit: cut scope or stop.

## Handoffs
- Feeds `analytics-produto` with the metric definitions and the events needed to measure them.
- Receives segment, jobs and positioning from `pesquisar-mercado`.
- Feeds `priorizar` with the in-scope capabilities and the phases.
- Feeds `estimar` with the scope and appetite.
- Feeds `jornadas-usuario` with the primary persona and job.
- Feeds the director's master plan with phases and milestones.

## Sources
- [The Lean Startup: Principles](https://theleanstartup.com/principles) — build-measure-learn, MVP as a learning tool, validated learning, innovation accounting.
- [Basecamp Shape Up, ch. 3: Set boundaries](https://basecamp.com/shapeup/1.2-chapter-03) — appetite vs estimate, fixed time and variable scope, small and big batches.
- [Atlassian: Product brief](https://www.atlassian.com/agile/product-management/product-brief) — brief sections, problem first, assumptions and open questions, keep it short.
- [BMAD Method: Create a product brief](https://alexeyv.github.io/BMAD-METHOD/how-to/workflows/create-product-brief) — executive summary, problem, solution, users, MVP scope, risks structure.
- [Atlassian: Prioritization frameworks](https://www.atlassian.com/agile/product-management/prioritization-framework) — MoSCoW as a way to define an MVP.
- [Wikipedia: MoSCoW method](https://en.wikipedia.org/wiki/MoSCoW_method) — Must / Should / Could / Won't definitions and pitfalls.
