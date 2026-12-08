# Infrastructure as code — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [Terraform: Remote state](https://developer.hashicorp.com/terraform/language/state/remote) — remote backends, locking, decomposition via shared outputs.
- [OpenTofu: Remote state](https://opentofu.org/docs/language/state/remote/) — same concepts for OpenTofu.
- [Terraform: Workspaces (CLI)](https://developer.hashicorp.com/terraform/cli/workspaces) — shared backend and credentials; separate roots per environment recommended.
- [Terraform: Develop modules](https://developer.hashicorp.com/terraform/language/modules/develop) — when to write modules, flat composition.
- [HCP Terraform recommended practices](https://developer.hashicorp.com/terraform/cloud-docs/recommended-practices) — version control and no manual changes as foundations.
- [Terraform: Import](https://developer.hashicorp.com/terraform/language/import) — import blocks and config generation.
- [Terraform: plan command](https://developer.hashicorp.com/terraform/cli/commands/plan) — `-detailed-exitcode`, `-refresh-only`, `-out`, `-lock-timeout`, `-generate-config-out`.
- [Terraform: Manage sensitive data](https://developer.hashicorp.com/terraform/language/manage-sensitive-data) — secrets in state, `sensitive` limits, ephemeral values.
- [Terraform tutorial: GitHub Actions](https://developer.hashicorp.com/terraform/tutorials/automation/github-actions) — plan on PR with comment, apply on merge.
- [GitHub: Manage environments](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments) — required reviewers, branch restrictions, environment secrets.
- [GitHub: OIDC in AWS](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws) — `id-token: write`, trust conditions on `sub` and `aud`.
- [AWS Well-Architected SEC02-BP05](https://docs.aws.amazon.com/wellarchitected/latest/framework/sec_identities_audit.html) — temporary credentials, least privilege reviews, rotation.
- [Infracost docs](https://www.infracost.io/docs/) — cost estimates in PRs, local parsing, tagging policies.
