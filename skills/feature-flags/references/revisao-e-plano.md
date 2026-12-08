# Feature flags and gradual rollout — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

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
