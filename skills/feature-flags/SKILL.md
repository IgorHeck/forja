---
name: feature-flags
description: "Feature flags and gradual rollout - flag types (release, experiment, ops kill switch, permission/entitlement), naming and ownership, default off, server-side evaluation, per-tenant and percentage rollout, kill switch for risky features, flag lifecycle with removal deadline (flag debt), testing both paths, and tool choice (OpenFeature, Unleash, GrowthBook, PostHog, LaunchDarkly, or a simple DB-backed flag). Use to add, review or plan flags and staged releases. Triggers: feature flag, flag de funcionalidade, rollout gradual, liberar por clínica, kill switch, desligar funcionalidade, teste A/B, canary, dark launch, toggle, OpenFeature, Unleash, GrowthBook, flag debt, limpar flags, entitlement por plano. Not for - static environment config (segredos-config), authorization rules per role (auth), pricing plans logic (pagamentos-brasil), analysis of experiment results (analytics-produto)."
license: MIT
metadata:
  department: crescimento-producao
  argument-hint: "[review|plan] <feature, repo path or rollout question>"
  forja-version: "0.1.0"
---

# Feature flags and gradual rollout

This department lets the team deploy code that is not yet released, expose it to a few tenants first, and switch it off in seconds when it misbehaves, without leaving a graveyard of stale flags. It guarantees that every flag has a type, an owner, a safe default, a tested off path and a removal date.

## When to use
- Shipping a risky or unfinished feature behind a flag; rolling out to selected clinics or a percentage.
- Adding a kill switch to an integration, import, payment or heavy job.
- Gating features by plan (entitlement) or beta group.
- Running an A/B test.
- Auditing flag sprawl, choosing a flag tool or deciding if a DB table is enough.

**Not for:** environment settings such as URLs, secrets and ports (configuration in `segredos-config`); role-based permissions of users (`auth`); billing plans and invoicing (`pagamentos-brasil`); reading experiment results and metrics (`analytics-produto`); deploy strategies at infrastructure level such as blue/green (`containers-ambientes`).

## Modes
- **build** — produces the flag model or provider setup, evaluation wrapper, tests for both paths, rollout plan and cleanup tasks.
- **review** — audits flags in an existing system; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of release control for a new project; output follows the Department Plan in the same contract

## Core principles
1. **Deploy is not release.** Flags separate shipping code from exposing behaviour, which lets teams merge small changes to the main branch continuously.
2. **Every flag is debt with a due date.** Each one adds branches and test cost; the default lifetime is days or weeks, not forever.
3. **Off means the old behaviour.** The off path must be the proven legacy path so switching off is always a safe retreat.
4. **Decide at the edge, keep the toggle point thin.** Evaluate where the request context exists and pass the decision inward; do not scatter flag lookups through core logic.
5. **Different flags, different handling.** A release flag, a kill switch and an entitlement have different lifetimes and dynamics (Fowler/Hodgson), so classify before building.
6. **The flag system must fail safe.** If the flag service is down, evaluation returns the coded default without errors.

## Workflow (build)
1. **Classify the flag** (rules 1-4) and write its entry: key, type, owner, purpose, default, created date, planned removal date, ticket for cleanup.
2. **Choose the mechanism** (rules 29-33): simple DB/config flag, or a provider behind OpenFeature.
3. **Create the flag off in every environment** and merge the code with both paths in place.
4. **Evaluate on the server** with a wrapper (`isEnabled(flagKey, { tenantId, userId })`) that has a coded default and a short timeout; pass the result to the UI (rules 14-18).
5. **Write tests for both paths** (rules 22-25).
6. **Roll out in stages** (rules 8-13): internal tenant, 1-2 pilot clinics, 10 %, 50 %, 100 %, watching the agreed metrics at each step.
7. **Make it permanent or remove it:** at 100 % with no incident for the agreed soak time, open the cleanup change (rules 19-21), delete the flag and the dead path, archive the flag record.
8. **Record the rollout** (who changed what, when) for audit and post-incident review.

## Rules

### Types, naming and ownership
1. Classify every flag as one of: **release** (hide unfinished work; days to weeks), **experiment** (A/B; stable for the whole test), **ops** (kill switch or degrade under load; may be long-lived), **permission** (entitlement by plan, beta group or contract; may live for years). Keep a `type` field.
2. Do not use flags for static configuration (URLs, credentials, ports, CORS); those belong in configuration. Debug/tracing flags are allowed only while investigating.
3. Name flags uniquely and descriptively, with the area and purpose, in a single convention such as `release.agenda.waitlist-v2`, `ops.integration.tiss-export-enabled`, `perm.plan.pro.reports`. Use positive phrasing for booleans (`enabled`, not `disable_x`), never reuse a retired key.
4. Give each flag an owner (person or squad) and an expiry date at creation; a flag without both is rejected in code review.
5. Keep the flag inventory in one place (the tool, or a `flags.md`/table) with type, owner, created, expires, status, and the code location.
6. Cap active release flags (for example 10-15 per product at a time) and block new ones when the cap is hit until old ones are removed.
7. Prefer few, coarse flags: one flag per feature, not one per component; nested dependencies between flags are forbidden unless documented.

### Defaults and rollout
8. Create every new flag default off; the coded default in the SDK call must also be the safe state (off for features, on for kill-switch-protected paths).
9. Roll out per tenant first (allow-list of tenant ids), then by percentage; for B2B/clinic software a clinic should see one consistent experience, so hash on `tenant_id`, not on `user_id` or a random value per request.
10. Percentage rollouts must be sticky and deterministic: the same key always gets the same result; changing the percentage only adds or removes the edge, it does not reshuffle everyone.
11. Define stop criteria before each stage (error rate, latency, support tickets, core metric) and a soak time (for example 24 h at 10 %, 48 h at 50 %); only an owner raises the percentage.
12. Do not roll out irreversible changes (data migrations, schema drops, notifications to patients, anything that sends e-mail or SMS) by percentage alone: split the migration (expand, migrate, contract) so the flag controls reads/behaviour while the data remains compatible with the off path.
13. Changing flags in production that affect billing, patient communication or legal documents requires the owner's explicit confirmation and an audit entry.

### Evaluation
14. Evaluate flags on the server; send the client only the resulting values, never the flag rules, API keys with write access or targeting data of other tenants.
15. Evaluate once per request and reuse the result, so a single request never sees two different answers.
16. Build the evaluation context from trusted server data (`tenantId`, `userId`, `plan`, `environment`); never from request parameters the client can edit.
17. Give the client UI flag values through bootstrapping (server-rendered props or an initial payload) so first paint is right, instead of a loading flicker.
18. Use a short timeout (for example 100-200 ms) with cached last-known values; on provider failure return the coded default and log once, never throw.

### Lifecycle and removal
19. Treat removal as part of the feature: create the cleanup ticket when the flag is created, with the same owner and the expiry date.
20. A flag at 100 % for everyone with no targeting has finished its job; remove the flag and the losing code path within 2 sprints (release flags) or right after the experiment decision (experiments).
21. Add automation: a CI check or scheduled job that fails or alerts when a flag passes its expiry (a "time bomb"), plus a monthly stale-flag report (not evaluated in 30 days, or 100 %/0 % for more than 30 days). Archive removed flags to keep an audit trail.

### Testing both paths
22. Test the expected production state and the fallback state; do not test every combination of flags. Occasionally run an all-on configuration in staging.
23. Make tests override flags explicitly (provider in memory, test fixture), never rely on the shared flag service.
24. Add a test that proves the off path equals today's behaviour (snapshot, contract or characterization test) before the feature is built.
25. Test the kill switch: flipping it off at runtime must stop new work within the cache TTL, and in-flight jobs must either finish or stop safely.

### Kill switches
26. Add an ops kill switch to every risky dependency: external integrations, bulk imports/exports, e-mail/SMS/WhatsApp sending, payment capture, heavy reports, new AI features.
27. A kill switch must change without a deploy and take effect within about 30-60 seconds; document who is allowed to flip it and put it in the incident runbook.
28. When a kill switch is off, degrade gracefully: queue, show a clear message, or hide the entry point, and never lose user input.

### Tools and when a DB flag is enough
29. A DB-backed flag is enough when you have one app, fewer than about 10 flags, per-tenant on/off only, and no experiments: a table `feature_flags(key, type, enabled, owner, expires_at, created_at)` plus `tenant_feature_flags(tenant_id, key, enabled)`, cached in memory for 30-60 s, with an audit log of changes and an admin screen or SQL runbook.
30. Move to a flag tool when you need percentage rollouts, targeting rules, scheduled changes, multiple services, experiments or non-engineers changing flags.
31. Code against the OpenFeature client API (an open, vendor-neutral standard, a CNCF incubating project, with Node server and web SDKs) so you can swap providers; it defines evaluation API, evaluation context, providers and hooks. Wrap it in your own thin `flags` module anyway.
32. Tool options: Unleash (open source, self-hostable, strong lifecycle docs), GrowthBook (open source, experiments with sticky attribute-based rollouts), PostHog (flags plus product analytics, local evaluation on the server), LaunchDarkly (commercial SaaS). Choose by hosting and LGPD needs, experiments, cost per seat or per request, and OpenFeature provider availability.
33. Self-host or pick an EU/Brazilian region when the evaluation context includes personal data; prefer ids over e-mails in the context.

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Every flag has type, owner and expiry | inspect inventory or flag definitions | medium |
| 2 | A flag inventory exists and matches the code | compare flag keys in code (`grep isEnabled`) with the tool/table | medium |
| 3 | No expired flags still in code | list flags past expiry date | medium |
| 4 | Flags at 100 %/0 % for more than 30 days are tracked for removal | tool report or query | low |
| 5 | New flags default off and the coded default is the safe state | read the evaluation calls | high |
| 6 | Evaluation happens on the server; no rules or keys exposed to the browser | inspect network payloads and bundle for SDK keys | high |
| 7 | Context built from server data, not client input | read context-building code | high |
| 8 | Provider failure returns default without throwing; timeout set | read wrapper; simulate provider down | high |
| 9 | Rollout is sticky and keyed by tenant for B2B behaviour | inspect rule attribute | medium |
| 10 | Risky integrations/jobs have a kill switch | list external calls and bulk jobs vs flags | high |
| 11 | Kill switch works without deploy and is in the runbook | flip it in staging; read runbook | high |
| 12 | Tests cover on and off paths | search tests for flag overrides | medium |
| 13 | Flag changes are audited (who, what, when) | tool audit log or table | medium |
| 14 | Production flag changes limited to authorized people | check roles in the tool or admin screen | high |
| 15 | Irreversible changes are not controlled by percentage alone | review data migration design | high |
| 16 | Static config is not implemented as flags | scan inventory for URLs, ports, secrets | low |
| 17 | Nested/dependent flags are documented or absent | grep flags evaluated inside flagged code | medium |
| 18 | Client flag values are bootstrapped without flicker | load page, check first render | low |
| 19 | Tool/provider fits LGPD (no personal data in context, hosting region) | inspect context fields and hosting | medium |
| 20 | Number of active release flags is below the cap | count | low |

## Plan: what this department delivers
**Foundation**
- Flag policy (types, naming, owner, expiry, cap) in the repo; `flags` wrapper with coded defaults and a tenant-aware context; DB-backed implementation behind it.
- One kill switch for each risky integration and a runbook entry.

**MVP**
- Per-tenant rollout (allow-list) with audit log and an admin screen; entitlement flags by plan; both-path tests in CI; expiry check in CI.

**Growth**
- Move to Unleash, GrowthBook or PostHog via OpenFeature when percentage rollouts, experiments or non-engineer control are needed; stale-flag report; experiment pipeline with `analytics-produto`.

**Decisions the user usually has to make:** DB flag now vs tool now (recommend DB flag behind a wrapper until rollouts by percentage or experiments are needed); who may flip flags in production; rollout unit (tenant, recommended); self-hosted vs SaaS.

**Dependencies:** `auth` (who can change flags), `pagamentos-brasil` (plan entitlements source of truth), `github` (expiry check, test matrix), `observabilidade` (rollout dashboards, alerts), `analytics-produto` (exposure events), `lgpd` (context data).

## Anti-patterns
- Flags as permanent configuration - move to config or make the behaviour the default and delete the flag.
- Flag checks scattered across business logic - decide at the edge, inject the decision.
- Client-side only flags for security or entitlement - enforce on the server.
- Testing only the on path - always keep the legacy path tested until removal.
- Random per-request percentage in a multi-user clinic - hash by tenant.
- "We will remove it later" with no ticket - create the cleanup ticket with the flag.
- Reusing an old flag key for a new feature - old state may re-enable it; use a new key.
- Flag combinations that only one developer understands - flatten or merge.

## Handoffs
- `analytics-produto` receives: flag exposure events with flag key and variant; returns: metrics for the stop criteria.
- `auth` receives: the list of who can change flags; entitlement flags never replace authorization checks.
- `github` receives: expiry check and both-path test jobs.
- `observabilidade` receives: rollout markers on dashboards and alerts per flag.
- `notas-cliente` receives: the flag's release date to announce when the feature reaches 100 %.

## Sources
- [Pete Hodgson - Feature Toggles (Martin Fowler's site)](https://martinfowler.com/articles/feature-toggles.html) - toggle categories, longevity vs dynamism, toggle point separation, testing both paths, treating toggles as inventory, expiry and caps.
- [OpenFeature - Introduction and specification](https://openfeature.dev/docs/reference/intro) - vendor-neutral API, evaluation context, providers, hooks, events, CNCF incubating status.
- [OpenFeature - Specification](https://openfeature.dev/specification/) - structure of the spec sections (evaluation API, providers, context, hooks).
- [Unleash - Feature flag best practices](https://docs.getunleash.io/topics/feature-flags/feature-flag-best-practices) - unique names, owners and expiry, removal and archive, kill switches, server-side evaluation.
- [PostHog - Feature flag best practices](https://posthog.com/docs/feature-flags/best-practices) - determinism, local evaluation, bootstrapping, naming, cleanup, gate flag.
- [GrowthBook - Feature rules](https://docs.growthbook.io/features/rules) - forced values, percentage rollouts sticky by attribute, experiments.
