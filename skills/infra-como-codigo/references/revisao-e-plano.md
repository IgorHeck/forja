# Infrastructure as code — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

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
