---
name: priorizar
description: "Orders a backlog by value versus effort using an explicit, recorded method (RICE, MoSCoW, Kano, value/effort 2x2, cost of delay / WSJF), justifies the order, handles dependencies and produces a ranked list with reasons. Use when the backlog is long, stakeholders disagree, a release must be cut, or an existing roadmap/issue list needs auditing. Triggers: priorizar, priorização, backlog, ordenar tarefas, RICE, MoSCoW, Kano, WSJF, custo de atraso, valor versus esforço, o que fazer primeiro, roadmap, prioritize, rank features, what to build first. Not for: deciding MVP scope from scratch (definir-mvp), sizing effort (estimar), market data (pesquisar-mercado)."
license: MIT
metadata:
  department: produto
  argument-hint: "[review|plan] <backlog, issue list or roadmap>"
  forja-version: "0.2.0"
---

# Prioritization

This department turns an unordered list of ideas, issues and requests into a ranked list where every position has a stated reason, a named method and visible assumptions. It guarantees that dependencies are respected, that deviations from the scores are recorded, and that the ranking can be re-run when facts change.

## When to use
- The backlog has more items than capacity.
- Stakeholders disagree or the loudest request keeps winning.
- A release or cycle must be cut ("what is in, what is out").
- Auditing an existing backlog, roadmap or issue tracker for order and rationale.

**Not for:** defining the product vision or first-version scope (`definir-mvp`); estimating effort in detail (`estimar`, which supplies the effort input); researching what customers want (`pesquisar-mercado`, `jornadas-usuario`).

## Modes
- **build** — produces `docs/product/priorities.md`: method, scoring table, ranked list with reasons, dependencies and a "not now" list.
- **review** — audits the existing backlog, roadmap, issues and docs/ specs and how the code reflects the order; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of prioritization for a new project; output follows the Department Plan in the same contract

## Core principles
1. **Method is a conversation tool, not an oracle.** Scores expose assumptions; the final order may deviate, but each deviation is written down.
2. **Value needs a definition.** Choose one goal (activation, revenue, retention, risk reduction) per cycle and score value against it.
3. **Effort comes from sizing, not intuition.** Take effort from `estimar` ranges; do not score what is not understood.
4. **Delay has a cost.** Time-critical and risk-reducing work can outrank larger-value items.
5. **Fewer, firmer priorities.** A list with 40 "high" items is unprioritized.

## Workflow (build)
1. **State the goal** of the cycle in one line and the capacity (people x weeks). Result: the filter for "value".
2. **Collect and clean the backlog:** merge duplicates, rewrite each item as an outcome ("reception can reschedule in two clicks"), drop items that are already dead.
3. **Pick the method** with the table below; record why. Result: a one-line method decision.
4. **Gather inputs** with evidence: usage data, tickets, interview notes, revenue; mark each input `data` or `guess`.
5. **Score** every item with the same scale, in a table. Score in one sitting, and score the same dimension for all items before moving to the next.
6. **Sort, then sanity-check:** look at the top 10 and bottom 10; if the order feels wrong, find which input is wrong (not which score to nudge).
7. **Apply dependencies and constraints:** move enablers ahead of what they unlock; flag items that are blocked externally; set capacity cut line.
8. **Write reasons** for each position in one sentence, and list deviations from the score order with the reason.
9. **Publish** the ranked list, the cut line and the "not now" list; set a date to re-score.

### Choosing the method
| Situation | Method |
| --- | --- |
| Many items, data available, need a defensible order | RICE |
| Fixed scope for a release, stakeholders must agree what is out | MoSCoW |
| Unsure which features customers expect vs value | Kano |
| Quick workshop, small team, little data | Value / effort 2x2 |
| Work has deadlines, risk or enabling effects; flow of many items | Cost of delay / WSJF |

## Rules
### Method hygiene
1. Use one method per list; do not blend scores from different methods.
2. Record the method, scales, scoring date and who scored.
3. Score all items on one dimension at a time to avoid anchoring.
4. Mark every input `data` or `guess`; a ranking driven by guesses is labelled provisional.
5. Re-score when goals, capacity or evidence change, and at least every cycle.

### RICE
1. Formula: `(Reach x Impact x Confidence) / Effort`.
2. Reach = people or events affected per period (for example clinics per quarter); use the same period for all items and real metrics where they exist.
3. Impact scale: 3 massive, 2 high, 1 medium, 0.5 low, 0.25 minimal; impact is per person, measured against the cycle goal.
4. Confidence: 100% high, 80% medium, 50% low; anything lower is a moonshot and goes to research, not to the build list.
5. Effort = total person-months across product, design and engineering, using `estimar` ranges (use the expected value, keep the range in a note); round to whole numbers, 0.5 for small work.
6. Treat score differences below about 20% as ties and break them with dependencies or risk.

### MoSCoW
1. Must = the release fails without it; Should = important but there is a workaround; Could = only if time is left; Won't (this time) = agreed not now.
2. Keep Musts a minority of capacity; a house default is at most about 60% of the planned effort so Shoulds and Coulds can absorb surprises (house rule, not a universal standard).
3. Write "Won't" as "not in this release" with a revisit date; never leave it ambiguous with "never".
4. MoSCoW does not order inside a bucket; add RICE or value/effort inside Musts and Shoulds.

### Kano
1. Survey with a paired question per feature: how you feel if it exists, how you feel if it does not (like / expect / neutral / tolerate / dislike).
2. Classify: must-be (expected; absence hurts), one-dimensional (more is better), attractive (delighter), indifferent, reverse.
3. Use it to decide: always include must-be, invest in one-dimensional that match the goal, add one or two attractive items, skip indifferent and reverse.
4. Needs a segment-specific sample; do not mix clinic owners and receptionists in one tally.
5. Re-run periodically; today's delighter becomes tomorrow's must-be.

### Value / effort 2x2
1. Axes: value (high / low against the cycle goal) and effort (from `estimar`, split at a stated number of days).
2. Quadrants: high value + low effort = do first; high value + high effort = plan and break down; low value + low effort = fill gaps; low value + high effort = do not do.
3. Place items in a group session with evidence on the table; record the dot positions so the picture can be audited.
4. Use only for first cuts; follow with RICE when decisions are close.

### Cost of delay / WSJF
1. WSJF = cost of delay / job size, both relative to other items on the list.
2. Cost of delay = user/business value + time criticality + risk reduction or opportunity enablement, each scored on the same relative scale (a modified Fibonacci such as 1, 2, 3, 5, 8, 13, 20 is common).
3. Job size is relative duration, from `estimar`.
4. Ignore sunk costs: never raise an item's priority because effort was already spent.
5. Where a hard date exists (law change, contract, event), state the date and the loss per week of delay in currency.

### Dependencies and constraints
1. Build a dependency list (A needs B); order enablers first even if their standalone score is low.
2. Show the critical path and flag circular dependencies as items to split.
3. Mark external blockers (vendor, approval, legal) and schedule around them.
4. House default: reserve 10–20% capacity for bugs, incidents and tech debt; list that reserve explicitly rather than hiding it in feature work.
5. Security, legal and data-loss risks bypass scoring: put them first and state why.

### Output
1. Each ranked row has: rank, item, score or class, one-sentence reason, dependency, effort range, owner.
2. Draw the capacity cut line and name what falls below it.
3. Keep a "not now" list with revisit triggers.
4. Keep the list in the repository (`docs/product/priorities.md`) or the issue tracker labels, one source of truth.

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

## Anti-patterns
- Scoring on gut feeling and calling it RICE: label guesses and lower confidence.
- Everything is "must": cap Musts and use a cut line.
- Ignoring dependencies: enablers first.
- Re-ranking weekly by the latest request: re-score on a cadence.
- Hiding technical debt: reserve explicit capacity.
- Inflating a score to win: record deviation instead.

## Handoffs
- Receives goal and scope from `definir-mvp`, effort ranges from `estimar`, evidence from `pesquisar-mercado` and `jornadas-usuario`.
- Feeds `estimar` with items needing sizing, and the director's master plan with ordered tasks per phase.

## Sources
- [Intercom: RICE, simple prioritization for product managers](https://www.intercom.com/blog/rice-simple-prioritization-for-product-managers/) — factors, impact and confidence scales, effort in person-months, formula, record deviations.
- [Atlassian: Prioritization frameworks](https://www.atlassian.com/agile/product-management/prioritization-framework) — MoSCoW, Kano, value vs effort, RICE trade-offs and how to choose.
- [Wikipedia: MoSCoW method](https://en.wikipedia.org/wiki/MoSCoW_method) — category definitions and pitfalls (ambiguous Won't, no ordering inside a bucket).
- [Wikipedia: Kano model](https://en.wikipedia.org/wiki/Kano_model) — categories, paired questionnaire, evaluation table.
- [Scaled Agile Framework: WSJF](https://framework.scaledagile.com/wsjf) — WSJF as cost of delay over job size, cost-of-delay components, ignoring sunk cost.
