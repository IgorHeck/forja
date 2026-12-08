# Cloud cost — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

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
