---
name: custos-cloud
description: Cloud and paid-API cost control (FinOps). Sets budgets and alerts, tagging and cost allocation per environment and tenant, right-sizing, autoscaling and scale-to-zero, reserved instances and savings plans trade-offs, storage lifecycle policies, egress costs, database sizing, LLM/API cost tracking per feature, unit economics (cost per customer), and a monthly review routine based on FinOps Foundation principles. Use to estimate, track, explain or reduce infrastructure and API spend, or to price a SaaS plan. Triggers - custo de nuvem, conta da AWS veio alta, orçamento, alerta de gasto, finops, reduzir custo, savings plan, instância reservada, custo por cliente, margem, custo de LLM, tokens, egress, lifecycle S3, right-sizing, escalar para zero, cloud bill. Not for - provisioning (infra-como-codigo), pricing strategy and plans (precificacao), performance tuning (performance).
license: MIT
metadata:
  department: infra-operacao
  argument-hint: "[review|plan] <cloud account, bill, service or feature to analyse>"
  forja-version: "0.2.0"
---

# Cloud cost

This department owns knowing what the system costs, why, and whether it is worth it. It covers cloud infrastructure and paid APIs (including LLM providers): budgets with alerts, cost attribution by environment, feature and tenant, sizing, commitments, storage and network cost, and a monthly routine that turns the bill into decisions. The outcome is no surprise invoices, and a cost-per-customer figure that the business can use for pricing.

## When to use
- Estimating monthly cost of a new system or feature before building it.
- A bill rose and nobody knows why.
- Setting up budgets, alerts, anomaly detection and cost allocation tags.
- Choosing between on-demand, savings plans and reserved capacity.
- Tracking LLM or other metered-API cost per feature or customer.
- Computing unit economics (cost per customer, per clinic, per appointment).

**Not for:** writing the Terraform that applies tags or budgets (`infra-como-codigo`); choosing a plan price and packaging (`pesquisar-mercado`); making the code faster (`performance`); LLM feature design and evaluation (`ia-no-produto`); capacity and stress testing (`testes-carga`).

## Modes
- **build** — produces a cost model, tag schema, budgets and alerts, dashboards or reports, lifecycle rules, LLM usage logging, unit-economics sheet and a monthly review template
- **review** — audits cost visibility and waste in an existing system or bill; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of cloud cost for a new project; output follows the Department Plan in the same contract

## Core principles
These follow the FinOps Foundation principles and the AWS Well-Architected cost pillar.
1. **Engineers own the cost of what they build.** Cost is a design input, visible to the people who make the decisions, not a finance surprise at month-end.
2. **Measure value per unit, not just total spend.** A bill that doubles while customers triple is good news; cost per customer says which it is.
3. **Make data timely and attributable.** If a cost cannot be traced to an environment, feature or tenant, it cannot be managed. Tag from day one.
4. **Use the variable-cost model.** Pay for what is used: scale down, scale to zero, switch off non-production out of hours; commit only to what is stable.
5. **Inform, optimize, operate, repeat.** See the spend, pick the changes, ship them, measure the result.
6. **Cost is a trade-off against reliability, speed and quality.** Optimize to the best cost-to-value ratio, not the lowest bill.

## Workflow (build)
1. Read the Project Profile (cloud, services, paid APIs, tenant model, revenue model). Result: list of cost drivers.
2. Build a first estimate (Rules: estimating). Result: a monthly cost range per environment and per driver.
3. Define the tag schema and activate it as cost allocation tags (coordinate with `infra-como-codigo`). Result: bill can be grouped by `env`, `project`, `owner`, `tenant` where possible.
4. Create budgets and alerts (account total, per environment, per paid API). Result: alerts at 50 / 80 / 100 percent actual and 100 percent forecast reach a person.
5. Add anomaly detection. Result: unusual daily spend triggers a notification.
6. Instrument paid APIs and LLM calls to log usage per feature and tenant. Result: a table of calls, tokens, cost estimate per feature/tenant/day.
7. Apply the quick wins (Rules: waste). Result: list of actions taken with monthly saving each.
8. Compute unit economics. Result: cost per active customer and per key transaction, trended monthly.
9. Schedule the monthly review. Result: calendar entry and a one-page template.
10. Run the Review checklist on your own output, then report using the build summary.

## Rules

### Visibility, budgets and alerts
1. Always set a budget on day one, even a small one. Create an account-level monthly cost budget plus one per environment and one per paid API (LLM, maps, SMS, e-mail, WhatsApp).
2. Always alert on both actual and forecasted spend: actual at 50%, 80% and 100%, forecasted at 100%. Forecast alerts fire before the money is gone. Send them to e-mail plus a chat channel and name a person who acts.
3. Expect delays: AWS Budgets data updates a few times per day and charges can keep accruing after an alert, so set thresholds with margin and check daily during the first month of a new system.
4. Turn on the provider's anomaly detection (for example AWS Cost Anomaly Detection) and treat an anomaly like an incident: find the cause, record it.
5. For paid APIs with no native budget, set hard monthly spend limits in the provider console and add an application-level circuit breaker (daily token or call cap per tenant) that fails safe.
6. A budget action that blocks provisioning at a threshold (for example applying a deny policy) changes production behaviour; show the user and confirm before enabling it.
7. Enable the provider's cost reports (Cost Explorer, Cost and Usage Report or billing export to a warehouse) and keep at least 13 months to compare year over year.

### Tagging and allocation
8. Define the mandatory tag keys once (`project`, `env`, `owner`, `cost-center`, `tenant` or `customer-tier`, `feature`) and apply them through IaC default tags. Do not put personal data or secrets in tag values.
9. Activate user-defined tags as cost allocation tags in the billing console; they do not appear in cost reports until activated, and can take up to 24 hours to show. Tags apply going forward, not retroactively.
10. Use separate accounts or projects for production and non-production when possible; account boundaries are the most reliable allocation.
11. For shared resources (one database for all tenants, one cluster), allocate by a documented usage driver (requests, rows, GB, CPU seconds) and log the driver per tenant. Make the rule explicit, even if approximate.
12. Report untagged spend as its own line and drive it under 10% of the bill; review it monthly.

### Estimating before building
13. Estimate every new system with a short table: component, unit price, expected quantity, monthly cost, low and high. Use the provider's pricing calculator and the IaC cost tool (Infracost) on the planned code; record assumptions.
14. Include the costs people forget: data transfer out (AWS gives a free monthly allowance, then charges per GB with volume tiers), NAT gateways and load balancers (hourly plus per GB), cross-zone traffic, log ingestion and retention, backups and snapshots, support plans, and per-seat SaaS.
15. Estimate non-production separately and cap it: a good default is non-production under 20–30% of production cost.

### Right-sizing, autoscaling and scale-to-zero
16. Right-size using at least 14 days of metrics: if peak CPU stays under ~40% and memory under ~60%, move one size down; if p95 latency stays within SLO afterwards, keep it. Re-check quarterly and after each major release.
17. Use autoscaling for stateless services with a floor of 2 instances in production (availability) and a ceiling that bounds worst-case cost; scale on a metric tied to load (requests per instance, queue depth), not only CPU.
18. Scale non-production to zero or off outside working hours (scheduled stop of dev databases and instances, serverless or scale-to-zero containers for preview environments). Typical saving on dev and staging is over 60% for a 10 h x 5 d schedule.
19. Delete preview environments on PR close and by TTL; hunt orphans monthly (unattached volumes, idle load balancers, unused Elastic IPs, old snapshots).
20. Prefer managed serverless or scale-to-zero for spiky, low-traffic workloads; prefer provisioned capacity for steady, high-utilization ones; compute the break-even with real numbers.

### Commitments (savings plans, reservations)
21. Commit only after the workload has run steadily for at least 2–3 months; never commit on a forecast for a product that has not launched.
22. Prefer flexible commitments (Compute Savings Plans, or the equivalent at your provider) over instance-specific reservations: AWS describes Savings Plans as an hourly dollar commitment for 1 or 3 years that applies across instance families, sizes and regions, while Reserved Instances suit stable workloads on a specific instance type. Maximum advertised savings are higher with less flexibility, and commitments cannot be cancelled.
23. Start by covering 50–70% of the steady baseline with a 1-year, no-upfront commitment; raise coverage only after utilization stays above ~95%. Track utilization and coverage with budgets of those types.
24. A commitment is a financial obligation: present the amount, term, expected saving and downside to the user and get explicit confirmation before purchasing.

### Storage, egress and databases
25. Add lifecycle rules to every bucket: transition infrequently accessed objects to cheaper classes (for example after 30 days), archive after 90–365 days, expire temporary objects (uploads, exports, logs) on a schedule, and abort incomplete multipart uploads after 7 days. Check minimum storage durations and per-request transition fees before choosing small objects. Never expire objects subject to legal retention (clinical records, fiscal documents) without confirming the retention period with `lgpd` or `backup-recuperacao`.
26. Keep log retention explicit (for example 30 days hot, 1 year archive) and sample or drop debug logs in production; log ingestion often outgrows compute.
27. Reduce egress: serve static assets and downloads through a CDN, keep chatty services in the same region and zone where reliability allows, compress responses, and do not fetch large objects from another cloud or region per request. Check egress in the bill by line item every month.
28. Size databases from measurements: storage growth per month, IOPS, connections, CPU. Start one size small with room to scale vertically; use read replicas only when reads are the bottleneck; turn on storage autoscaling with a ceiling; set backup retention deliberately (7–35 days) and delete old manual snapshots.
29. Never delete data, snapshots or volumes to save money without showing the list to the user and getting explicit confirmation; take a final snapshot first.

### LLM and metered API cost
30. Log every paid API call with: timestamp, `feature`, `tenant_id`, model or endpoint, input tokens, output tokens, cached tokens, latency, status, and computed cost in a fixed currency. Store in your own table; do not rely only on the provider dashboard.
31. Reconcile your log against the provider's usage and cost reports monthly (for Anthropic, the Admin Usage and Cost API reports tokens and cost grouped by workspace, model and key and needs an admin key; separate workspaces per environment or product make attribution easier). Investigate differences over 5%.
32. Use a separate API key and, where offered, a separate workspace/project per environment and per product; never share the production key with dev.
33. Control cost by design: choose the smallest model that meets quality on your evaluation set; cap `max_tokens`; trim context; cache stable prompt prefixes (provider docs list write and read multipliers; with Anthropic prompt caching, a 5-minute write costs 1.25x base input and a cache read about 0.1x of base on most models, so it pays back after one reuse); use batch endpoints for non-interactive work; cache identical responses; set per-tenant rate and spend limits.
34. Show cost in evaluations: report quality and cost per task together before switching models or prompts.
35. Alert on cost per request and tokens per request regressions in CI or monitoring, since a prompt change can double spend without any traffic change.

### Unit economics
36. Define 2–4 unit metrics and compute them monthly: cost per active customer (clinic, tenant), cost per key transaction (appointment, document, export), infrastructure cost as percent of revenue, and cost per feature for AI features. Choose the unit that matches how the product is sold.
37. Start with cloud plus paid-API cost; add people and support costs for a fully loaded figure when pricing. State which one each number is.
38. Find the heavy tail: rank tenants by cost; if the top 10% cause more than 50% of spend, adjust pricing, quotas or architecture.
39. Track the metric over time. Rising total cost with flat unit cost means growth; rising unit cost means waste or a pricing problem.
40. Feed the numbers to `pesquisar-mercado`: plan prices should keep gross margin above the target agreed with the user (a common SaaS target is 70–80%, to be confirmed).

### Monthly review routine
41. Hold a 30-minute review in the first week of each month with the person who ships and the person who pays. Agenda: (1) total vs budget and forecast, (2) top 5 services and changes vs last month, (3) anomalies, (4) untagged percentage, (5) unit costs, (6) commitment utilization, (7) waste list and owners, (8) decisions and next-month actions.
42. Record each decision with an owner, a date and an estimated saving; check the realized saving next month. Keep a running "savings log".
43. Review commitments 90 days before expiry, and run a quarterly pass on right-sizing and unused resources.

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

## Anti-patterns
- No budget until the first big bill — set one on day one.
- Alerts only at 100% actual — add earlier and forecast thresholds.
- Looking at total spend only — use per-unit cost and trends.
- Buying a 3-year commitment for a product that has not launched — wait for steady usage, start with 1 year.
- Always-on dev and staging environments — schedule or scale to zero.
- One shared production API key used everywhere — per environment and product keys with spend limits.
- Trusting the provider dashboard alone for LLM spend — log per feature and tenant yourself.
- Deleting "unused" volumes or snapshots without checking — confirm and snapshot first.
- Optimizing the cheapest line item — sort by spend and attack the top.
- Cost reviews without owners or follow-up — record decisions and verify the saving.

## Handoffs
- `infra-como-codigo`: receives tag schema, budgets, lifecycle rules and cost-estimate thresholds to implement as code.
- `containers-ambientes`: receives preview and staging TTL and schedule requirements.
- `pesquisar-mercado`: receives cost per customer and gross margin figures.
- `performance`: receives top cost drivers where code efficiency is the lever.
- `lgpd` and `backup-recuperacao`: provide retention periods before lifecycle expiry.
- `multi-tenant`: provides the tenant identifier and quotas used for allocation and caps.
- `ia-no-produto`: receives per-feature LLM cost and the model-choice trade-off.

## Sources
- [FinOps Foundation: Principles](https://www.finops.org/framework/principles/) — collaboration, ownership, timely data, central enablement, variable cost model.
- [FinOps Foundation: Phases](https://www.finops.org/framework/phases/) — Inform, Optimize, Operate cycle.
- [FinOps Foundation: Unit economics](https://www.finops.org/wg/unit-economics/) — per-unit metrics and how to compute them.
- [AWS Well-Architected: Cost Optimization pillar](https://docs.aws.amazon.com/wellarchitected/latest/cost-optimization-pillar/welcome.html) — financial management, usage awareness, cost-efficient resources, continuous optimization.
- [AWS Well-Architected: Cost awareness](https://docs.aws.amazon.com/wellarchitected/latest/cost-optimization-pillar/cost_cloud_financial_management_cost_awareness.html) — budgets, anomaly detection, treating overruns as incidents (page marked deprecated, kept for reference).
- [AWS Budgets](https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html) — budget types, actual vs forecast alerts, delays, actions.
- [AWS cost allocation tags](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/cost-alloc-tags.html) — activation, 24 hour delay, user-defined tags.
- [AWS Savings Plans FAQ](https://aws.amazon.com/savingsplans/faqs/) — hourly commitment, terms, flexibility versus Reserved Instances.
- [Amazon S3 lifecycle management](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lifecycle-mgmt.html) — transition and expiration rules, billing effects.
- [Amazon EC2 on-demand pricing](https://aws.amazon.com/ec2/pricing/on-demand/) — data transfer out charges and monthly free allowance.
- [Anthropic: Usage and Cost API](https://platform.claude.com/docs/en/manage-claude/usage-cost-api) — usage and cost grouped by workspace and model; admin key required (marked legacy there).
- [Anthropic: Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) — write and read multipliers, break-even.
- [Infracost docs](https://www.infracost.io/docs/) — cost estimates and tagging policy checks in PRs.
