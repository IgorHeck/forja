# Configuration and secrets — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | No secret committed in current tree | Run `gitleaks dir .` or equivalent; grep for `BEGIN PRIVATE KEY`, `AKIA`, `sk_live` | critical |
| 2 | No secret in git history | `gitleaks git` full scan | critical |
| 3 | `.env` and key files are ignored | Read `.gitignore`; `git ls-files` for `.env` | high |
| 4 | `.env.example` exists, documents every variable, and has no real values | Read file | medium |
| 5 | Keys in `.env.example` match the validation schema | Diff key sets (script or manual) | low |
| 6 | Env is validated at startup and failure exits non-zero | Read config module; run with a missing variable | high |
| 7 | Only one module reads `process.env` | `grep -rn "process.env" src` | low |
| 8 | No config selected by environment-name branching | `grep -rn "NODE_ENV ===\|APP_ENV ==="` | low |
| 9 | Secret scanning and push protection are enabled | Repo settings, security tab | high |
| 10 | Pre-commit scanner configured and CI scan runs on PRs | Read `.pre-commit-config.yaml`, workflows | medium |
| 11 | Production secrets live in a secret manager, not in files or CI variables only | Read deploy config | high |
| 12 | Staging and production use different secret values and access roles | Compare paths and IAM; ask owner | critical |
| 13 | Each workload can read only its own secrets | Read IAM policies for wildcard resources | high |
| 14 | CI uses OIDC; no long-lived cloud keys in repo secrets | Read workflows; list secret names | high |
| 15 | OIDC trust policy restricts `sub` (repo, environment) | Read cloud role trust policy | high |
| 16 | Workflow `permissions` are minimal and actions pinned | Read workflows | medium |
| 17 | Each secret has owner and rotation interval, and rotation was done within it | Read `docs/secrets.md`, secret metadata (last rotated date) | medium |
| 18 | Leak runbook exists and names who rotates what | Read `docs/secrets.md` | medium |
| 19 | No secrets in Docker `ARG`/`ENV`, image layers or frontend bundles | Read Dockerfile; inspect `NEXT_PUBLIC_*` and `VITE_*` names | critical |
| 20 | Secret access is audit-logged | Secret manager audit settings | medium |
| 21 | Startup and error logs never print secret values | Read logging of config and errors; run with debug on | high |
| 22 | Fork PRs cannot access secrets | Read `on:` triggers, `pull_request_target` use | high |

## Plan: what this department delivers
**Foundation:** `.env.example`, validated typed config module, `.gitignore`, secret scanning with push protection, pre-commit hook, separate secret paths per environment, leak runbook, no secrets in images.
**MVP:** secret manager wired to staging and production, OIDC from CI to cloud, GitHub environments with required reviewers for production, `docs/secrets.md` with owners and rotation dates, CI secret scan on PRs.
**Growth:** automated rotation for databases and key third parties, dynamic or short-lived credentials where possible, access reviews every quarter, audit-log alerts, secrets inventory by script, a rotation drill once a year (rotate a production key on purpose).

Decisions the user usually has to make:
1. Which secret manager — recommend the hosting cloud's native manager for the MVP, because it needs no extra vendor and integrates with IAM.
2. Env vars vs mounted files for secrets — recommend mounted files or SDK fetch for high-value secrets, env vars acceptable for the rest in the MVP.
3. Zod vs envalid — recommend zod if the project already uses it for input validation (one schema library); envalid for the smallest setup.
4. Who owns rotation and who is paged on a leak — recommend one named owner per secret.

Dependencies: `infra-como-codigo` (creates the stores, roles and OIDC trust), `containers-ambientes` (injection into containers), `github` (workflow structure), `seguranca-conformidade` (incident handling, LGPD notification), `auth` (app signing keys, session secrets).
