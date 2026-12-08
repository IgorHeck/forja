# Product analytics — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | A tracking plan exists and is versioned in the repo | find `tracking-plan*` or schema file; check git history | medium |
| 2 | Event names follow one convention, no dynamic names | list distinct event names from code/tool; regex check | medium |
| 3 | All events go through one typed wrapper | grep direct SDK calls (`posthog.capture`, `analytics.track`) outside the wrapper | medium |
| 4 | Every event has a named owner and a question | read the plan columns | low |
| 5 | No personal data in event properties | grep wrapper calls for `email`, `cpf`, `name`, `phone`; sample 20 events in the tool | critical |
| 6 | No health data or free text sent | review properties of clinical events; check autocapture/session replay masks | critical |
| 7 | Distinct id is an opaque id, not e-mail/CPF | inspect identify call | high |
| 8 | Tenant/account group on all events (client and server) | inspect group calls and server capture payloads | high |
| 9 | Business-critical events are sent from the server after commit | trace booking/payment/signup code paths | high |
| 10 | Server events are idempotent | look for event id or dedupe on retry | medium |
| 11 | Identify/reset at login/logout | read auth flow code | medium |
| 12 | Non-essential client tracking is consent-gated and reject works | load site in a clean browser, inspect cookies/requests before consent | high |
| 13 | Consent records and withdrawal exist | check storage and settings screen | high |
| 14 | Privacy policy lists analytics tools, purposes, retention | read policy text | medium |
| 15 | Tool hosting and processor contract documented (EU/self-hosted, DPA) | read infra docs; check account region | medium |
| 16 | Internal/test users excluded | check `is_internal` filter in dashboards | medium |
| 17 | Activation, retention and North Star defined with formulas | read metrics doc | high |
| 18 | Data quality monitoring (drop alert, plan validation) | check alerts or scheduled query | medium |
| 19 | Dashboards map to decisions and have owners | list dashboards | low |
| 20 | Retention period for raw events set | check tool settings | low |
| 21 | Analytics SDK failure cannot break the app | check try/catch and non-blocking send | medium |

## Plan: what this department delivers
**Foundation (before the first real user)**
- Product questions, North Star, activation definition, 15-30 core events in a tracking plan.
- Typed `track()` wrapper, identity and tenant grouping, server-side events for signup, booking and payment.
- Tool choice with hosting, legal basis, retention and consent gating; privacy policy entries.

**MVP**
- Activation funnel and weekly retention dashboard; data-quality alert; internal-user exclusion.
- Onboarding and feature-adoption events for the 3 features in the release.

**Growth**
- Cohort retention by segment, account health score, input-metric reviews, event deprecation process, warehouse export, experiment readouts with `feature-flags`.

**Decisions the user usually has to make:** tool (PostHog EU/self-hosted recommended for grouping plus flags in one tool); whether anonymous visitors are measured with cookies (recommend cookieless public-site analytics first); definition of activation; retention window for raw data.

**Dependencies:** `lgpd` (legal basis, policy, consent text), `auth` (user ids at login), `observabilidade` (health vs product data split), `feature-flags` (exposure events), `priorizar` (metrics feed decisions), `seo` (public-site traffic).
