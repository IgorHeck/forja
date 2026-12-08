---
name: analytics-produto
description: "Product analytics: event taxonomy, funnels, metrics, privacy-friendly tracking. Triggers: analytics, eventos, funil, métricas de uso, tracking."
license: MIT
metadata:
  department: crescimento-producao
  argument-hint: "[review|plan] <product, repo path or metric question>"
  forja-version: "0.3.0"
---

# Product analytics

This department makes sure the team can answer product questions ("do new clinics reach their first booking?", "who stops using us after month two?") with trustworthy data, collected with the minimum personal data and a legal basis. It guarantees a written tracking plan, consistent events, tenant-aware identity, a small set of metrics tied to decisions, and privacy by design.

## When to use
- Choosing an analytics tool or deciding what to measure before launch.
- Writing or reviewing a tracking plan; adding events to a feature.
- Defining activation, retention, funnels, North Star and input metrics.
- Auditing an existing setup: messy event names, missing tenant, personal data in events, cookie banner questions.
- Building dashboards for product decisions.

**Not for:** system health, logs, traces and alerts (`observabilidade`); flag rollout and experiments mechanics (`feature-flags`); consent texts, privacy policy and legal bases in depth (`lgpd`); search traffic and Search Console (`seo`); the decision of what to build next (`priorizar`).

## Modes
- **build** — produces or updates the tracking plan, the typed `track()` wrapper, identity/group wiring, consent gating and the first dashboards.
- **review** — audits analytics in an existing system; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of product analytics for a new project; output follows the Department Plan in the same contract

## Core principles
1. **Questions first, events second.** Every event must serve a named decision; data nobody will query is cost and privacy risk.
2. **The tracking plan is the contract.** Code, dashboards and analysts all read the same document; an event not in the plan does not ship.
3. **Count what matters on the server.** Business facts (booking created, payment succeeded) are recorded where they truly happen, so ad blockers, retries and tabs closed mid-request do not distort them.
4. **The customer is the account, not only the user.** In B2B/clinic SaaS, retention and revenue live at tenant level, so every event carries the tenant.
5. **Collect less.** Under LGPD, purpose and necessity limit what is gathered (arts. 6, I and III); analytics never needs names, CPF, e-mail or anything clinical.
6. **A metric that cannot move a decision is decoration.**

## Workflow (build)
1. **Write the questions.** List 5-10 product questions (activation, weekly use, churn signals, feature adoption). Result: a numbered list in the plan.
2. **Define the North Star and 3-5 input metrics** (rules 20-23). Result: each with a formula and an owner.
3. **Draft the tracking plan** as a versioned file (`docs/tracking-plan.md` or a typed schema in code): event, trigger, source (server/client), properties, owner, question served. Keep the first release to 15-30 events.
4. **Pick the tool and hosting** (rules 24-27) and record the legal basis and retention in the plan.
5. **Implement a single typed wrapper** (`track(event, props)`) whose event names and property types come from the plan; reject unknown events at compile time or in CI.
6. **Wire identity and tenant grouping** (rules 11-15) at login/logout and on every server event.
7. **Gate non-essential tracking by consent** where it needs client storage or identifiers (rules 28-31).
8. **Test:** unit test the wrapper, run an end-to-end smoke test that emits each activation event once, and check it appears in the tool with the right tenant.
9. **Build dashboards** (rules 36-39) and schedule a monthly data-quality review (rules 32-35).

## Rules

### Tracking plan and naming
1. Write the tracking plan before instrumenting, and keep it in the repository next to the code; one row per event with: name, description, trigger, source (server/client), properties with type and example, owner, question served, date added.
2. Name events `object_action` in snake_case with the action in the past tense (`appointment_booked`, `invite_sent`, `export_downloaded`). Segment and Amplitude suggest Title Case instead; what matters is one convention applied everywhere, because "song played" and "Song Played" become different events.
3. Keep event names static: no ids, dates or plan names inside the name. Put them in properties.
4. Prefer one event with a property over many near-duplicates (`payment_completed` with `method`, not `pix_paid` and `card_paid`).
5. Avoid generic events such as `button_clicked` or `page_clicked`; they are useless in journey analysis. Use `element_id` as a property only for the few real UI events you need.
6. Name properties in snake_case with one meaning each, fixed keys (never `feature_1`, `feature_2`), explicit units (`duration_ms`, `amount_cents`) and ISO 8601 for dates.
7. Define in the plan which properties must appear on every event of a funnel (for example `tenant_id`, `plan`, `appointment_id`) so steps can be joined.
8. Give each event an owner (a person or squad). Changing or deleting an event requires the owner's approval and a plan version bump.
9. Never rename an event in place; add the new one, dual-send for one release, migrate dashboards, then retire the old one.
10. Start with core events tied to business goals and add peripheral ones later; a plan with hundreds of events on day one will rot.

### Identity, tenant and source
11. Use an opaque internal id (UUID) as the user id; never use e-mail, CPF or phone as the distinct id.
12. Record a tenant (account) group on every event: client-side with the SDK group call after login, server-side by passing the group on each capture (backends are stateless, so it does not persist), and update group properties (`plan`, `created_at`, `segment`) when they change. PostHog documents this split.
13. Call identify before evaluating flags or tracking in the auth flow, and reset on logout so the next person on a shared computer is not merged into the previous user.
14. Send business-critical events from the server (signup completed, booking created, subscription started, payment succeeded, invoice issued): they survive ad blockers, consent refusal of client storage, and double submits. Use client-side only for UI interaction (page views, onboarding step viewed, feature discovered).
15. Make server events idempotent: include an `event_id` or use a deterministic insert id so retries do not double count; emit after the database commit, never before.

### Privacy and LGPD
16. Never put personal data in event names or properties: no names, e-mail, CPF, phone, free text typed by users, URLs with tokens or query strings that contain them. Use ids that only your database can resolve.
17. Never send health data (diagnosis, procedure names tied to a person, medical record content, appointment reasons) to analytics. It is sensitive personal data under LGPD (art. 5, II), and the tracking tool is a third-party processor. Count the event (`consultation_finished`), not its content.
18. Treat analytics that use cookies, local storage or persistent identifiers for logged-out visitors as non-essential: ANPD's cookie guide expects the user to be able to reject non-necessary cookies, with them disabled by default and no pre-ticked boxes. The guide treats audience measurement as a possible legitimate-interest case, so document that choice instead of assuming it; have legal counsel confirm. Open question: confirm the exact current text of the guide.
19. Inside the logged-in product, first-party analytics limited to product operation can use legitimate interest if documented in a legitimate-interest assessment and described in the privacy policy; honour an opt-out switch in account settings that stops capture completely (do not load or disable the SDK).

### Metrics
20. Define activation as the first moment a new account gets real value, observed as an event (for a clinic: first appointment booked plus first patient registered within 7 days), not as "signed up".
21. Define retention per cohort and per tenant, on a meaningful interval (weekly for daily-use products, monthly for lower frequency); report both user and account retention.
22. Choose one North Star that reflects delivered customer value and can be moved by the team (for example, "appointments completed per active clinic per week"), not revenue or signups alone.
23. Break the North Star into 3-5 input metrics (breadth, depth, frequency, efficiency) that each squad can influence, and give each a target and a review date.

### Tools and hosting
24. Prefer a tool that supports group/account analytics, a data export, and EU or self-hosted deployment; PostHog (cloud EU or self-hosted) covers product analytics, groups and flags in one place. Plausible fits only public-site traffic: it counts visits without cookies and stores no persistent visitor id.
25. When self-hosting, you become controller and processor of that data: HTTPS, restricted access, backups, retention limits and updates are your job.
26. Put the SDK behind a first-party reverse proxy path if ad blockers distort data, and document it in the privacy policy.
27. Never let a front-end snippet loaded from a tag manager add new trackers without review; list every third-party script in the plan.

### Consent implementation
28. Load client-side non-essential analytics only after consent; before it, either send nothing or use a cookieless, memory-only mode if the legal review accepts it.
29. Record consent state (purpose, version of the text, timestamp) and make withdrawal as easy as giving consent (LGPD art. 8, §5).
30. Reject must be as prominent as accept in the banner; no dark patterns.
31. Set a retention period for raw events (for example 13-25 months) and delete or aggregate after it.

### Data quality
32. Validate events against the plan in CI (schema/type check) and in production (a schema-enforcement or monitoring feature of the tool, or a weekly query listing events not in the plan).
33. Alert when a core event drops more than 30 % week over week or reaches zero; it usually signals a broken deploy, not user behaviour.
34. Exclude internal users, demo tenants and test accounts with an `is_internal` flag set server-side, and filter them in every dashboard.
35. Reconcile one number monthly with the database (accounts created, appointments booked); a gap above 2-3 % needs investigation.

### Dashboards
36. Each dashboard answers one named decision ("should we change onboarding?"), has an owner and a review cadence, and shows the number and the trend.
37. Keep a small set: acquisition-to-activation funnel, retention cohorts, feature adoption, North Star with inputs, and a data-health page.
38. Show segments that matter (plan, clinic size, acquisition channel); averages across all tenants hide the problem.
39. Delete dashboards no one opened in 90 days.

## Review and plan modes
In **review** or **plan** mode, read `references/revisao-e-plano.md` (checklist with severities and the deliverables per phase). Do not load it for build work.

## Anti-patterns
- Instrumenting everything with autocapture and "deciding later" - write the plan first, capture the few events that serve questions.
- E-mail as distinct id - use an internal UUID.
- Counting payments from the browser - emit from the server after the commit.
- Averages across tenants - segment by plan and clinic size.
- Free text or clinical detail in properties - send ids and categories only.
- Vanity dashboards (total signups) - show activation and retention.
- Renaming events in place - dual-send and migrate.

## Handoffs
- `lgpd` receives: tool list, data categories, purposes, retention; returns: legal basis, consent text, policy wording.
- `feature-flags` receives: flag exposure events to attribute metrics; returns: flag keys for the plan.
- `priorizar` receives: adoption and retention evidence; `feedback-clientes` receives: usage data to complement requests.
- `observabilidade` owns technical telemetry; do not duplicate.

## Sources
Listed in `references/fontes.md` (for maintainers).
