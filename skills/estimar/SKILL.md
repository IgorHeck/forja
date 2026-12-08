---
name: estimar
description: "Sizes tasks and milestones with explicit uncertainty: relative sizing, three-point / PERT estimates, ranges instead of single numbers, buffers, reference-class forecasting, breaking work down until tasks are under one day, and tracking estimate versus actual. Use when someone asks \"how long will this take\", a deadline or budget must be committed, a plan needs effort values, or an existing plan/estimates need auditing. Triggers: estimar, estimativa, quanto tempo leva, prazo, cronograma, story points, PERT, três pontos, buffer, margem, estimate, how long, timeline, sizing, forecast, deadline. Not for: ordering work (priorizar), deciding scope (definir-mvp)."
license: MIT
metadata:
  department: produto
  argument-hint: "[review|plan] <task list, milestone or project>"
  forja-version: "0.1.0"
---

# Estimation

This department produces estimates that are honest about uncertainty: ranges with a stated confidence, built from decomposed tasks and past data, with buffers made explicit and a loop that compares estimates with actuals. It guarantees no commitment is made from a single number or from an unexamined best case.

## When to use
- Someone asks how long or how much a task, feature or milestone will take.
- A deadline, price or contract depends on an estimate.
- The backlog needs effort values for `priorizar`.
- Auditing an existing plan: are estimates ranges, decomposed, and compared with actuals?

**Not for:** deciding what to build (`definir-mvp`), ordering (`priorizar`), infrastructure cost estimation (`infra-operacao` department).

## Modes
- **build** — produces `docs/product/estimates.md`: task table with ranges, assumptions, buffer, milestone forecast, and the actual-vs-estimate log.
- **review** — audits estimates, roadmap, issues and docs/ and how the code history reflects them; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of estimation for a new project; output follows the Department Plan in the same contract

## Core principles
1. **An estimate is a range with a probability, a target is a commitment.** Never present a target as an estimate.
2. **Uncertainty is largest early.** Early estimates can be off by a factor of about 4 either way (cone of uncertainty); the range narrows only by removing unknowns, not by time passing.
3. **People are optimistic.** Correct the inside view with the outside view: how long did similar work actually take?
4. **Smaller is more accurate.** Work under one day is easy to see; work over a week hides surprises.
5. **Estimates are learned.** Without recording actuals, the next estimate is no better.

## Workflow (build)
1. **Clarify the thing being estimated:** scope, definition of done, who works on it, what is excluded. Result: a one-paragraph scope statement.
2. **Decompose** into a work breakdown until each leaf is under 1 day (target 2–8 hours); include testing, review, deployment, migration, documentation and rework. Result: a task list.
3. **Identify unknowns** and convert each into a time-boxed spike (for example 1 day) before estimating the dependent work.
4. **Size relatively first:** compare each task with a reference task of known duration; assign T-shirt or point sizes (1, 2, 3, 5, 8). Result: sizes and the reference.
5. **Give three points per task** (best a, most likely m, worst b) where uncertainty is non-trivial; compute expected `(a + 4m + b) / 6` and spread `(b - a) / 6`.
6. **Roll up** expected values by sum and combine spreads as the square root of the sum of squared spreads (only for independent tasks); never sum the worst cases.
7. **Compare with a reference class:** pull actual durations of similar past projects or tasks (own history first) and check the forecast sits inside that distribution.
8. **Add explicit buffers** (see Rules) and report a range with a confidence level (for example "6–9 weeks, 80% confidence").
9. **Record assumptions and exclusions** and who the estimate is valid for.
10. **Track actuals** per task; after each milestone compute the ratio actual / estimate and adjust the next forecasts.

## Rules
### Estimate form
1. Always give a range with a confidence level (for example P50 and P80), never a single number; if asked for one number, give the P80 and the range.
2. Estimate effort (person-days) and calendar time separately; convert with focus factor (house default 0.6–0.7 productive days per calendar day for a small team) and availability.
3. State assumptions, exclusions and the date of the estimate; it expires when scope or team changes.
4. Use a distinct word for each concept: estimate (prediction), target (desired), commitment (promised), and forecast (updated prediction).
5. Never negotiate the estimate; negotiate scope, date or resources.

### Decomposition
1. Break down until every task is under 1 day; any task above 3 days is a plan smell and must be split or turned into a spike.
2. Include the invisible work: tests, code review, CI, migrations, data seed, documentation, accessibility, security fixes, deploy, support after release.
3. Split by vertical slices (user-visible capability) rather than by layers.
4. Add a task for each external dependency (vendor access, approval, certificate, homologation) with its own duration and wait time.
5. For integrations with third parties (government portals, payers, fiscal APIs), double the most-likely value on first contact and add a spike; unknown behaviour dominates.

### Relative sizing
1. Pick a reference task for each size and keep it in the doc; compare, do not guess hours.
2. Use a sparse scale (1, 2, 3, 5, 8, 13); anything larger than 8 is split.
3. Size in a group with independent first votes (planning poker style) and discuss only the outliers.
4. Convert points to time only with measured velocity from at least 3 completed cycles; never from a table.
5. Do not compare velocity across teams.

### Three-point and PERT
1. Use `E = (a + 4m + b) / 6` and `SD = (b - a) / 6`; the result is no better than the three inputs.
2. Make a the realistic best case, b the case when two reasonable things go wrong, not an extreme disaster.
3. If b / a is above 4, do not estimate; reduce the unknowns first.
4. For milestones, sum expected values and combine standard deviations as root-sum-of-squares; this assumes independent, unbiased tasks and works well only with about 20–30 tasks, so for small plans report the plain range of sums with a warning.
5. Express the final range as `E ± 1.28 SD` for roughly P80 on well-behaved plans, and keep the arithmetic in the sheet.

### Reference-class forecasting
1. Choose a class of similar past work (same stack, same domain, same team); document why it is similar.
2. Take the distribution of actual / estimated ratios and apply P50 and P80 ratios to the new estimate.
3. When there is no history, use a public rule of thumb and mark it `weak`; start logging immediately.
4. If inside and outside views disagree by more than 30%, believe the outside view and investigate the difference.

### Buffers
1. Add buffer explicitly and visibly as its own line, not hidden in tasks.
2. House-default project buffer: 20–30% for familiar work, 50% for new domains, and 100% for first integration with an unfamiliar external system; replace the default with measured overruns once you have 3 or more completed milestones.
3. Put the buffer at the end of a milestone (shared), not on each task.
4. Track buffer consumption; a buffer more than half spent before halfway is a signal to cut scope or re-forecast.
5. Never let the buffer be silently reassigned to scope.

### Tracking estimate vs actual
1. Log per task: estimate range, actual time, reason for gap (unknown, scope growth, interruption, rework).
2. Compute after each milestone: median and P80 of actual / estimate, and the share of tasks within the range (target 80% for a P80 range).
3. Re-forecast at every milestone and whenever scope changes; report the date range, and the trend.
4. Review misses without blame; convert causes into checklist items for the next decomposition.
5. Keep the log in the repo or the tracker, one source.

### Communicating estimates
1. Lead with the range and the confidence ("6–9 weeks, 80%"), then the main assumptions, then the top three risks.
2. Show the drivers of uncertainty (spikes pending, vendor access, unclear rules) so the reader knows what narrows the range.
3. Offer scope options at the same date ("drop X to finish by Y") instead of only a later date.
4. Re-issue the estimate in writing whenever scope, team or assumptions change, and keep the old versions.
5. Numbers marked as house defaults in this skill (focus factor, buffer percentages, 1.28 SD) are starting points; replace them with your own measured data.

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

## Anti-patterns
- One number as a promise: give a range and the confidence.
- Estimating without decomposing: split into under-1-day tasks.
- Padding every task silently: use a visible shared buffer.
- Counting only coding time: include review, tests, deploy.
- Treating story points as hours: calibrate by velocity only.
- Estimating the same task again from scratch each time: keep a library of reference tasks.
- Never looking back: record actuals every milestone.
- Letting one optimistic person set the number: collect independent estimates first.
- Anchoring on a stakeholder's target: estimate first, then negotiate scope.

## Handoffs
- Receives actuals from `progresso-marcos` and `retrospectiva` to calibrate ratios and buffers.
- Receives scope and appetite from `definir-mvp`; supplies effort to `priorizar` and milestone dates to the director's master plan.
- Receives external lead times from integration, security and compliance departments.

## Sources
- [Wikipedia: Three-point estimation](https://en.wikipedia.org/wiki/Three-point_estimation) — PERT formulas, standard deviation, triangular alternative, caveats about distribution and number of tasks.
- [Wikipedia: Cone of uncertainty](https://en.wikipedia.org/wiki/Cone_of_uncertainty) — early estimates off by 0.25x–4x, narrowing is not automatic.
- [Wikipedia: Reference class forecasting](https://en.wikipedia.org/wiki/Reference_class_forecasting) — inside vs outside view, the three steps, Flyvbjerg's method.
- [Mountain Goat Software: Agile estimating and planning presentations](https://www.mountaingoatsoftware.com/uploads/presentations/Introduction-Agile-Estimating-Planning-XP-Oslo-2008.pdf) — only the relative-estimation and shared baseline idea was confirmed.
- [Basecamp Shape Up, ch. 3: Set boundaries](https://basecamp.com/shapeup/1.2-chapter-03) — estimate vs appetite, fixed time and variable scope, small batches.
