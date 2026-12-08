---
name: infra-como-codigo
description: Infrastructure as code. Describes cloud infrastructure in version-controlled code with Terraform/OpenTofu (or Pulumi) - remote state with locking, modules, one state per environment, plan in CI and apply with approval, drift detection, mandatory tagging, least-privilege IAM, importing existing console-built resources, and cost estimates in pull requests (Infracost). Provider-neutral with AWS examples. Use to create, review or migrate infrastructure code, or to stop console clicking in production. Triggers - terraform, opentofu, pulumi, infraestrutura como código, IaC, tfstate, state remoto, módulo terraform, terraform plan, drift, importar recurso, IAM mínimo, tags de custo, infracost, criar infra na nuvem. Not for - Dockerfiles and compose (containers-ambientes), secret storage (segredos-config), billing analysis (custos-cloud).
license: MIT
metadata:
  department: infra-operacao
  argument-hint: "[review|plan] <infra folder, cloud provider or system to provision>"
  forja-version: "0.2.0"
---

# Infrastructure as code

This department owns how cloud infrastructure is defined, changed and audited: every network, database, bucket, queue, DNS record and permission is described in version-controlled code, reviewed in a pull request, planned by CI and applied by an automated, approved pipeline. The outcome is that any environment can be recreated from the repository and no production change exists only in someone's memory or browser history.

## When to use
- Provisioning a new system (database, storage, networking, container platform, DNS, IAM).
- Replacing hand-built console resources with code (importing them).
- Reviewing Terraform/OpenTofu/Pulumi code, state layout, CI plan/apply or IAM scope.
- Setting up separate dev/staging/production infrastructure.
- Adding cost estimates, tags or drift detection.

**Not for:** application images and compose (`containers-ambientes`); variable and secret management at runtime (`segredos-config`); analysing the bill and reducing spend (`custos-cloud`); CI pipeline design beyond the infra stages (`github`); network and compliance controls (`seguranca-conformidade`).

## Modes
- **build** — produces module/root layout, backend config, provider and version pinning, CI plan/apply workflows, tagging standard, IAM roles and a runbook
- **review** — audits an existing IaC repository or an unmanaged cloud account; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of infrastructure for a new project; output follows the Department Plan in the same contract

## Core principles
1. **Code is the source of truth.** If it is not in the repository, it does not exist; console changes are drift and get reverted or imported.
2. **Review the plan, not just the code.** The plan shows what will really change; humans approve it before apply.
3. **State is critical data.** It can contain secrets and maps code to real resources: store it remotely, lock it, encrypt it, restrict it, back it up.
4. **Isolate blast radius.** Separate states, credentials and approvals per environment and per component.
5. **Small, composable modules.** Modules represent an architectural concept, not a wrapper around a single resource.
6. **Least privilege everywhere.** The pipeline, the humans and the workloads each get only the permissions they need.

## Workflow (build)
1. Read the Project Profile (cloud provider, team size, environments, compliance). Result: provider and tool choice (Terraform vs OpenTofu vs Pulumi) recorded in `docs/adr/`.
2. Bootstrap the remote state: bucket or equivalent with versioning, encryption and locking, created once (manually or by a tiny bootstrap config), then everything else by code. Result: `terraform init` uses the remote backend.
3. Lay out the repository (see Rules: layout). Result: `envs/staging` and `envs/production` plan cleanly with different backends.
4. Write modules for repeated concepts only; everything else stays in the root config. Result: no module wraps one resource.
5. Add tagging, naming and IAM baselines. Result: every resource carries the mandatory tags.
6. Build CI: format, validate, lint, plan on PR with a comment, cost estimate; apply on merge to main behind environment approval. Result: a PR shows the plan and cost delta.
7. Add scheduled drift detection. Result: a nightly job reports plan differences.
8. If resources already exist, import them (see Rules: import) before changing anything. Result: `plan` shows no changes after import.
9. Write `docs/infra.md` with how to plan locally, how to apply, break-glass procedure, and state recovery. Result: a new engineer can follow it.
10. Run the Review checklist on your own output, then report using the build summary.

## Rules

### Tool choice and versions
1. Choose one tool per repository. Terraform and OpenTofu share the HCL language and the remote-state concepts; pick OpenTofu if an open-source licence matters, Terraform if HCP Terraform is wanted, Pulumi if the team prefers a general-purpose language (TypeScript fits this stack). Record the choice in an ADR.
2. Always pin the tool version (`required_version`, or a `.terraform-version` / `.opentofu-version` file) and provider versions (`required_providers` with a `~>` constraint), and commit the lock file `.terraform.lock.hcl`.
3. Always run `fmt -check`, `validate` and a linter (`tflint`) in CI.

### State
4. Never keep state local or in git. Use a remote backend that supports locking (S3 with locking, Azure Blob, Google Cloud Storage, or the vendor's hosted service), as Terraform and OpenTofu both document.
5. Enable versioning and encryption at rest on the state bucket, block public access, and allow access only to the pipeline role and a small admin group; log reads.
6. Treat state and saved plan files as secrets: they may contain secret values in plaintext even when variables are marked `sensitive`. `sensitive = true` only hides output. Prefer ephemeral values and write-only arguments, or keep secrets out of Terraform and reference them from a secret manager (see `segredos-config`).
7. Never run `terraform state rm`, `state mv` or `force-unlock` against production without showing the command and the reason to the user and getting explicit confirmation; take a state backup first.
8. Use `-lock-timeout=5m` in CI so concurrent runs wait instead of failing.

### Layout, environments and modules
9. Use separate root configurations (folders) per environment, each with its own backend, state and credentials: `envs/dev`, `envs/staging`, `envs/production`, calling shared modules from `modules/`. HashiCorp's own docs say CLI workspaces share a backend and credentials, so they do not isolate dev from production; use workspaces only for ephemeral copies of the same environment (for example previews).
10. Split large systems into several states by lifecycle and ownership (network, data, platform, app), sharing values through outputs and `terraform_remote_state` or data sources. Keep each state under ~200 resources so plans stay fast and blast radius small.
11. Write a module only when it bundles resources into one architectural concept (for example "postgres with backups, alarms and subnet group"). Never wrap a single resource. Keep the tree flat: compose small modules instead of nesting deeply.
12. Give every module typed `variables` with `description`, `validation` where useful, and `outputs` with descriptions; pin module sources to a version or commit (`?ref=v1.4.0`), never to a moving branch.
13. Never hard-code account IDs, regions or CIDRs inside modules; pass them in.
14. Use `moved` blocks when renaming or restructuring so resources are not destroyed and recreated.
15. Protect stateful resources: `lifecycle { prevent_destroy = true }` on production databases and buckets, plus deletion protection and backups at the provider level.

### Change workflow
16. Never change production through the console, CLI or ad hoc scripts. Break-glass console access exists, is audited, and every manual change is back-ported to code or reverted within one business day.
17. On every PR run `plan` for each affected environment and post the summary as a comment. Save the plan (`-out=tfplan`) and apply that exact plan; never re-plan between approval and apply.
18. Apply to staging automatically on merge; apply to production only after a manual approval using a protected environment (GitHub Actions environment with required reviewers, restricted to `main`).
19. Show the plan and get explicit user confirmation before running `apply` or `destroy` on anything real, and highlight every `destroy` or `replace` line. This applies to Claude acting as the agent, too.
20. Keep one apply running at a time per state (locking plus a CI `concurrency` group).
21. Use `terraform plan -detailed-exitcode` in the drift job: exit 0 no changes, 2 changes present, 1 error. Alert on 2, ideally with `-refresh-only` to see out-of-band changes. Run it at least daily for production.
22. Resolve drift deliberately: either import or codify the console change, or re-apply to revert it. Never silently ignore it.

### Import of existing resources
23. Import before you edit. Write an `import { to = ..., id = ... }` block (Terraform 1.5+ and OpenTofu), optionally generate the resource body with `plan -generate-config-out=generated.tf` (experimental; always review and clean the output), then iterate until `plan` shows no changes.
24. Import in dependency order (network, then data, then compute) and commit after each stage. Never import and refactor in the same PR.
25. Do not import resources that should be recreated (default VPCs, test leftovers); delete them after confirmation.

### Tagging and naming
26. Apply mandatory tags to every resource through provider-level default tags where the provider supports them (AWS provider `default_tags`): `project`, `env`, `owner` (team or email alias), `cost-center`, `managed-by=terraform`, plus `tenant` when resources are per tenant. Same keys, lower-case, everywhere. These feed cost allocation in `custos-cloud`.
27. Name resources `<project>-<env>-<component>` (for example `clinic-prod-db`). Never put secrets or personal data in names or tags.
28. Enforce tags in CI (`tflint` rule, Infracost tagging policy or OPA/Conftest) so untagged resources fail the PR.

### IAM and identities
29. Run CI against the cloud with OIDC federation and short-lived credentials, never long-lived access keys stored as secrets (see `segredos-config`). Scope the trust policy to the repository and environment (`repo:ORG/REPO:environment:production`).
30. Use separate roles for plan (read-only) and apply (write), and separate roles per environment. The PR plan job must not hold write permissions.
31. Give workloads their own roles with only the actions and resources they need; no `"Action": "*"` or `"Resource": "*"` except where the service requires it, justified in a comment. Review unused permissions periodically with the cloud's access analyzer.
32. Require MFA for humans, use SSO with temporary credentials, and remove root/owner usage from daily work; root credentials sit in a vault with MFA and alerting.
33. Create the apply role's permissions from what the code needs and tighten after the first stable month; broad `AdministratorAccess` for the pipeline is acceptable only temporarily and recorded as a risk.

### Cost in PRs
34. Add Infracost (or an equivalent) to the PR workflow so each infra PR comments the monthly cost delta and tagging or FinOps policy violations. Infracost parses code locally and does not need cloud credentials. Check the installed CLI version's docs for exact commands, since they have changed between releases.
35. Fail or require extra approval when the estimated monthly increase exceeds a threshold agreed with the user (default suggestion: 20% or a fixed amount).

### Pulumi notes
36. If using Pulumi, apply the same rules: remote backend (Pulumi Cloud or object storage), one stack per environment, `pulumi preview` on PR, `pulumi up` with approval, secrets encrypted via the stack secrets provider, policy packs for tags and IAM.

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | All production infrastructure is defined in code | Compare cloud inventory (console or CLI listing) with the repo; list unmanaged resources | high |
| 2 | State is remote, encrypted, versioned and locked | Read `backend` block; check bucket settings | critical |
| 3 | No `.tfstate` or `.tfvars` with secrets committed | `git ls-files` filtered for tfstate and tfvars files; secret scan | critical |
| 4 | Tool and provider versions pinned; lock file committed | Read `versions.tf`, `.terraform.lock.hcl` | medium |
| 5 | Environments have separate states, backends and credentials | Read repo layout and backend configs | high |
| 6 | Workspaces are not used to separate dev from production | `grep -r "terraform.workspace"` | medium |
| 7 | Plan runs on every PR and is visible in the PR | Read CI workflow | high |
| 8 | Production apply requires approval and applies the reviewed plan | Read CI workflow and environment protection | critical |
| 9 | CI authenticates with OIDC; no long-lived cloud keys in CI secrets | Read workflow `permissions: id-token`; list repo secrets by name | high |
| 10 | OIDC trust policy restricts repo, branch or environment | Read IAM trust policy `sub` condition | high |
| 11 | Plan role is read-only and separate from apply role | Read IAM roles | medium |
| 12 | No wildcard IAM (`*` action and resource) outside justified cases | `grep -rn '"\*"' ` in IAM code; access analyzer | high |
| 13 | Mandatory tags applied via default tags and enforced in CI | Read provider block, lint rules | medium |
| 14 | Modules are versioned, typed and not single-resource wrappers | Read `modules/` and module sources | low |
| 15 | Stateful resources have `prevent_destroy`, deletion protection and backups | Read DB and bucket resources | high |
| 16 | Scheduled drift detection exists and alerts someone | Read scheduled workflow | medium |
| 17 | Console changes are rare, audited and back-ported | Check cloud audit log for console write events by humans | medium |
| 18 | Cost estimate (Infracost) runs on PRs | Read workflow | low |
| 19 | Secrets are not in code, variables defaults or plan artifacts | Secret scan; read `variables.tf`; check CI artifact retention for `tfplan` | critical |
| 20 | `docs/infra.md` covers local plan, break-glass and state recovery | Read the doc | low |
| 21 | State backup/restore was tested | Ask owner; look for runbook evidence | medium |
| 22 | Root account has MFA and is unused daily | Cloud credential report | high |

## Plan: what this department delivers
**Foundation:** tool decision (ADR), remote state with locking and encryption, repository layout with `staging` and `production` roots, tagging and naming standard, OIDC role for CI with plan/apply split, CI plan on PR and gated apply, `docs/infra.md`.
**MVP:** modules for the repeated pieces (database, service, bucket, DNS), IAM roles per workload, backups and `prevent_destroy` on data, Infracost on PRs, import of anything created by hand.
**Growth:** scheduled drift detection with alerts, policy-as-code (tags, public buckets, IAM wildcards), ephemeral preview stacks, multi-account structure (one account per environment), disaster-recovery rehearsal from code, module registry or versioned module repo.

Decisions the user usually has to make:
1. Terraform vs OpenTofu vs Pulumi — recommend OpenTofu or Terraform for a small team (largest module ecosystem), Pulumi only if the team strongly prefers TypeScript for infra.
2. One cloud account vs one per environment — recommend separate accounts or projects for production from day one if cheap, since it gives real isolation.
3. Managed state service vs bucket backend — recommend a bucket backend with locking, the lowest-cost option that satisfies the rules.
4. Apply approval policy: who approves production — recommend one named reviewer other than the PR author.

Dependencies: `containers-ambientes` (image and runtime requirements), `segredos-config` (secret store and OIDC), `github` (pipeline runner), `seguranca-conformidade` (network, encryption, audit logs, backups), `custos-cloud` (tags, budgets).

## Anti-patterns
- Clicking in the console "just this once" — make the change in code, or back-port within a day.
- Local state on a laptop — remote state with locking.
- One giant state for everything — split by lifecycle and ownership.
- Workspaces as dev/prod isolation — separate roots, backends and credentials.
- Modules that wrap one resource, or nested five levels deep — flat, composable modules.
- `apply` run from a laptop with admin keys — pipeline with OIDC and approval.
- Long-lived `AWS_ACCESS_KEY_ID` in CI secrets — OIDC role assumption.
- Marking a variable `sensitive` and assuming state is safe — it still lands in state; protect state or avoid the secret.
- Re-planning after approval — apply the saved, reviewed plan.
- Ignoring drift because "it works" — detect, then import or revert.

## Handoffs
- `containers-ambientes`: receives image name, ports, health path and resource needs; provides runtime platform, registry and network details.
- `segredos-config`: provides the OIDC trust and secret-store resources; receives the secret and parameter names workloads need.
- `github`: receives plan/apply stages and approval gates.
- `seguranca-conformidade`: receives IAM, encryption and audit-log decisions.
- `custos-cloud`: receives tag schema, budgets and estimate thresholds.

## Sources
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
