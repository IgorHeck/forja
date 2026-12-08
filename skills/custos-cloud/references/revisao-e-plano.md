# Cloud cost — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Account-level budget exists with actual and forecast alerts that reach a person | Billing console, budgets list | high |
| 2 | Budgets exist per paid API with provider-side spend limits | Provider consoles | high |
| 3 | Anomaly detection is on | Cost management console | medium |
| 4 | Mandatory cost tags are defined and activated for allocation | Billing console, tag settings | medium |
| 5 | Untagged spend is under 10% of the bill | Cost Explorer grouped by tag | medium |
| 6 | Production and non-production are separated (accounts/projects or tags) | Account list, tags | medium |
| 7 | Non-production is stopped or scaled down out of hours | Schedules, autoscaling configs | medium |
| 8 | Preview/temporary environments have TTL and no orphans exist | List resources tagged preview; unattached volumes, idle load balancers | medium |
| 9 | Instance and database sizes match measured usage | 14-day CPU/memory metrics vs size | medium |
| 10 | Production autoscaling has a floor and a ceiling | Read scaling config | medium |
| 11 | Buckets have lifecycle rules including abort of incomplete multipart uploads | Read bucket config or IaC | medium |
| 12 | Log retention is explicit and not unlimited | Log group settings | medium |
| 13 | Egress is measured and static content goes through a CDN | Bill line items for data transfer | medium |
| 14 | Commitments (if any) have utilization above ~95% and are reviewed before expiry | Budgets for utilization/coverage | low |
| 15 | No commitment bought for unproven workload | Ask owner, read purchases | high |
| 16 | Every paid API call is logged with feature, tenant and token counts | Read client wrapper code; query table | high |
| 17 | LLM calls have `max_tokens`, model choice justified, caching used where prompts repeat | Read call sites | medium |
| 18 | Per-tenant caps or rate limits exist on metered APIs | Read middleware and config | high |
| 19 | Separate API keys or workspaces per environment | Provider console, config | high |
| 20 | Logged usage reconciles with the provider report within 5% | Compare monthly numbers | low |
| 21 | Unit economics (cost per customer) are computed and tracked | Look for the sheet or dashboard | medium |
| 22 | A monthly cost review is scheduled and has recorded decisions | Calendar, notes, savings log | medium |
| 23 | Cost estimate precedes new infrastructure (PR comment or ADR) | Read recent PRs | low |
| 24 | Largest tenants by cost are known and compatible with pricing | Query cost per tenant | medium |

## Plan: what this department delivers
**Foundation:** account and per-API budgets with alerts, tag schema (applied via IaC), anomaly detection, provider-side limits on paid APIs, initial monthly cost estimate with low/high range, separate keys per environment.
**MVP:** LLM/API usage log per feature and tenant, non-production schedule or scale-to-zero, storage lifecycle and log retention, cost dashboard (cost by env, service, tag), per-tenant caps, first unit-economics figure, monthly review scheduled.
**Growth:** commitments covering the steady baseline, rightsizing cadence, egress and CDN optimization, showback to teams or tenants, cost in evaluation and CI regressions, pricing feedback loop with `pesquisar-mercado`, quarterly waste hunt.

Decisions the user usually has to make:
1. Monthly budget ceiling and who gets paged — recommend a realistic ceiling from the estimate plus 20%, with one named responder.
2. Allocation model for shared resources — recommend a simple driver (requests or rows per tenant) over perfect accuracy.
3. Commitments now or later — recommend later: only after 2–3 months of stable usage.
4. Hard stop vs soft alert when budget is hit — recommend alerts plus per-tenant caps for production; hard stops only for non-production and sandbox.
5. Target gross margin — user decision, input to pricing.

Dependencies: `infra-como-codigo` (tags, budgets as code, Infracost), `containers-ambientes` (preview and staging footprint), `pesquisar-mercado` (unit costs to prices), `performance` (efficiency work), `lgpd` and `backup-recuperacao` (retention before expiring data), `multi-tenant` (tenant tag and quotas), `ia-no-produto` (model choice and caps), `observabilidade` (usage metrics).
