# Launch and Deploy Readiness — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [Martin Fowler: BlueGreenDeployment](https://martinfowler.com/bliki/BlueGreenDeployment.html) — blue-green switch, rollback, and decoupling schema changes from application releases.
- [Martin Fowler: ParallelChange](https://martinfowler.com/bliki/ParallelChange.html) — expand, migrate, contract phases.
- [Prisma docs: deploy database changes with Prisma Migrate](https://www.prisma.io/docs/orm/prisma-client/deployment/deploy-database-changes-with-prisma-migrate) — `migrate deploy` in CI/CD, not from a local machine against production.
- [GitHub docs: managing environments for deployment](https://docs.github.com/en/actions/managing-workflow-runs-and-deployments/managing-deployments/managing-environments-for-deployment) — required reviewers, wait timer, deployment branches; plan limits for private repositories.
- Adapted with attribution (MIT): `shipping-and-launch` from addyosmani/agent-skills (pre-launch checklist structure, staged rollout, advance/hold/roll-back thresholds), `deployment-patterns` from affaan-m/ECC (rolling, blue-green, canary), `ship-safety` and ADR-0006 references from polarsource/polar (schema-ahead-of-code, blocking DDL, jobs in flight). All paraphrased and merged.
