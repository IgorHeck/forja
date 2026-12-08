---
name: jornadas-usuario
description: "User journeys, personas and screen flows with states and edge cases. Triggers: jornada do usuário, fluxo de telas, persona, passo a passo do usuário, user flow."
license: MIT
metadata:
  department: produto
  argument-hint: "[review|plan] <persona, feature or flow>"
  forja-version: "0.3.0"
---

# User journeys and flows

This department describes how each kind of person gets their job done, end to end, before anyone draws a screen. It guarantees that every persona has a mapped journey with evidence, every important task has a flow with a happy path and failure paths, and every screen has a known entry point and exit.

## When to use
- Before designing screens for a new feature or product.
- Onboarding, activation or conversion is weak and the cause is unknown.
- Several roles use the same system (for clinics: owner, doctor, reception, patient).
- Auditing whether an existing product's flows match real paths and handle failure.

**Not for:** visual and interaction design (`design-ui`); deciding what is in the MVP (`definir-mvp`); market research (`pesquisar-mercado`); test plans (`qualidade` department).

## Modes
- **build** — produces `docs/product/journeys/<persona>.md` (journey map) and `docs/product/flows/<flow>.md` (Mermaid diagram + failure table) and a screen inventory with entry points.
- **review** — audits flows, routes, error handling and docs/ and how the code reflects them; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of user journeys for a new project; output follows the Department Plan in the same contract

## Core principles
1. **One actor per map.** A map that tries to serve every persona serves none.
2. **Evidence or label.** Actions and quotes come from research; anticipated parts are marked as assumptions.
3. **Journey is wide, flow is narrow.** A journey covers a goal across channels and time with feelings; a flow covers one task inside the product as steps and system responses.
4. **Failure is part of the path.** Empty, error, slow, offline, denied and abandoned states are designed on purpose.
5. **No screen without an entry point.** Every screen is reached from somewhere and leads somewhere.

## Workflow (build)
1. **Read the Project Profile, product brief and market brief.** Take the primary persona from `definir-mvp`.
2. **Define personas** (see Rules): name, role, context, goals, jobs, frustrations, tools used today, level of tech skill. Result: 1 primary and up to 2 secondary personas.
3. **List jobs** per persona in solution-free form ("find a free slot for an urgent patient").
4. **Pick the scenario** for each journey: situation, goal, expectation. One scenario per map.
5. **Map the journey stages:** for example aware, sign up, first value, regular use, problem, renew. For each stage write actions, touchpoints (channel or screen), thoughts, emotion (high / neutral / low), pain points and opportunities.
6. **Mark the moment of first value** and count steps and minutes to reach it.
7. **Draw the flow** for each high-value task: trigger, steps, decisions, system responses, end states. Use Mermaid (see Rules).
8. **Enumerate failure paths** for each step: invalid input, no permission, no data, timeout or no network, duplicate action, third-party failure, user abandons. Result: a failure table with the user message and recovery.
9. **Build the screen inventory:** screen, persona, entry points, exits, data needed, states (empty / loading / error / success). Hand it to `design-ui`.
10. **Validate** with 3–5 real users or stakeholders walking the flow on paper; fix and date the maps.

## Rules
### Personas and jobs
1. Base personas on research (interviews, tickets, observation); when drawn from assumptions, put the label `assumption` in the title.
2. Include behaviour, attitudes and pain points, not only demographics.
3. Limit to 1 primary persona per release; secondary personas must not change the primary flows.
4. Write jobs without a solution and with a measurable outcome; link each job to the persona.
5. Where roles differ (owner, doctor, receptionist, patient), create one persona per role and a table of who can do what.
6. Never store real personal data in persona documents; use composites or anonymised excerpts.

### Journey map
1. Use these rows: stage, actions, touchpoints, thoughts or quotes, emotion, pain points, opportunities, owner.
2. Emotions are a single high-neutral-low line per stage, taken from evidence (quotes, observed behaviour), not inferred from the system.
3. Quotes are verbatim from research; if paraphrased, say so.
4. Tag each cell `evidence` or `assumption`.
5. Convert each pain point into an opportunity with an owner and a metric.
6. Keep the map to one page; split long journeys into phases (before use, onboarding, regular use, support, renewal).
7. Include offline and human touchpoints (phone call, WhatsApp message, paper form, front desk), since they often cause the failure.

### Flows (Mermaid)
1. Use `flowchart TD` for task flows and `flowchart LR` for short pipelines; one diagram per task, at most about 15 nodes.
2. Node shapes: `([Start/End])` for terminals, `[Step]` for actions, `{Decision?}` for decisions, `[(Data)]` for storage; label decision edges with `-->|yes|` and `-->|no|`.
3. Use `subgraph` per actor or system when several take part (patient, reception, system).
4. Never write the word `end` in lowercase as node text (it breaks Mermaid); use `End`.
5. Every decision has at least two labelled exits; every flow has at least one success end state and named failure end states.
6. Reference screen ids on nodes (`S3: Confirm`) so the screen inventory and the diagram agree.
7. Example:
```mermaid
flowchart TD
    A([Receptionist opens agenda]) --> B[Search patient]
    B --> C{Patient found?}
    C -->|yes| D[Pick free slot]
    C -->|no| E[Create patient]
    E --> D
    D --> F{Slot still free?}
    F -->|yes| G[Confirm booking]
    F -->|no| H[Show next free slots]
    H --> D
    G --> I([Booking confirmed])
```

### Happy path and failure paths
1. Write the happy path first in at most 7 steps; if longer, split the task.
2. For each step list failures in a table: failure, trigger, user-visible message, recovery, who is notified.
3. Always cover: validation error, unauthorised action, record not found, concurrent edit, duplicate submission, slow or lost network, third-party outage, session expiry, user cancel.
4. For sensitive actions (delete, payment, sending clinical data) add confirmation, undo or audit entries.
5. Define empty states for first use (no data yet) with the next action offered.

### Entry points and screen inventory
1. Each screen row lists: id, name, persona, entry points (menu, link, email, notification, deep link), exits, required permission, states.
2. Flag orphans (no entry point) and dead ends (no exit); each must be fixed or removed.
3. Define the first-run path and the deep-link path (link from email or WhatsApp) separately.
4. Check access per role: a screen shown to a role that must not see it is a finding.

### Handoff to design-ui
1. Deliver: personas, journeys, flows with failure tables, screen inventory, and the metrics tied to each key step.
2. State the constraints the design must honour (accessibility needs, devices, languages, regulatory text).
3. Agree what remains open as questions, not as silent assumptions.

### Maintenance
1. Date every map and flow, and re-validate when the product or the process around it changes.
2. Keep diagrams in the repository as Mermaid text so changes appear in code review.
3. Link each flow to the issue or epic that implements it, and each failure row to the test that covers it.
4. When analytics exist, annotate each step with the measured drop-off and compare it with the map.
5. Retire flows that no longer exist; stale maps mislead more than missing ones.

## Review and plan modes
In **review** or **plan** mode, read `references/revisao-e-plano.md` (checklist with severities and the deliverables per phase). Do not load it for build work.

## Anti-patterns
- Persona as a stock photo and demographics: add goals, behaviours, pains.
- A map with invented emotions: mark assumptions and validate.
- Only the happy path: add the failure table.
- Giant diagrams: split by task.
- Screens before flows: map first, then design.
- Ignoring non-software steps: include phone, paper and WhatsApp.

## Handoffs
- Receives the primary persona and scope from `definir-mvp`, jobs and workarounds from `pesquisar-mercado`.
- Feeds `design-ui` with the screen inventory, flows and states; feeds `qualidade` with scenarios; feeds `priorizar` with pain-point opportunities.

## Sources
Listed in `references/fontes.md` (for maintainers).
