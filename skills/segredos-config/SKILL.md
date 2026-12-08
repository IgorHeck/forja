---
name: segredos-config
description: "Secrets and configuration: env vars, vaults, rotation, leaked keys, .env hygiene. Triggers: segredo, .env, chave vazou, variável de ambiente, secrets."
license: MIT
metadata:
  department: infra-operacao
  argument-hint: "[review|plan] <repo, service or leaked secret to handle>"
  forja-version: "0.3.0"
---

# Configuration and secrets

This department owns how every setting and credential reaches the running application: where it is defined, how it is validated, who can read it, how it rotates and what happens when it leaks. The outcome is that the app refuses to start with bad configuration, no secret ever lives in git or an image, each environment has its own credentials, and a leak is handled in minutes with a known procedure.

## When to use
- Defining `.env.example` and startup validation for a project.
- Choosing and wiring a secret manager; separating dev, staging and production secrets.
- Setting up secret scanning, push protection and pre-commit hooks.
- Replacing long-lived cloud keys in CI with OIDC.
- A key, token, password or connection string was committed, pasted in chat, or logged.
- Planning rotation and access reviews.

**Not for:** user authentication and password hashing (`auth`); encryption design and compliance obligations (`seguranca-conformidade`); Dockerfile and compose structure (`containers-ambientes`); provisioning the secret store itself (`infra-como-codigo`).

## Modes
- **build** — produces `.env.example`, a typed env validation module, `.gitignore` rules, pre-commit and CI secret scanning, secret manager wiring, OIDC workflow config, rotation calendar and a leak runbook
- **review** — audits configuration and secret handling in an existing system; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of configuration and secrets for a new project; output follows the Department Plan in the same contract

## Core principles
1. **Config is whatever differs between deploys; code is not.** Credentials, hostnames and per-environment settings stay out of the codebase (Twelve-Factor).
2. **Fail fast.** Invalid or missing configuration stops the process at boot with a clear message, never at the first request at 3 a.m.
3. **No static secret is forever.** Prefer short-lived credentials (OIDC, dynamic secrets); rotate the rest on a schedule and immediately on suspicion.
4. **Blast radius per environment and per workload.** A leaked staging key must not open production, and one service must not read another's secrets.
5. **A leaked secret is a compromised secret.** Rotate first; cleaning git history is optional and secondary.
6. **Make the secure path the easy path.** Scanning, hooks and templates should work with zero effort from the developer.

## Workflow (build)
1. Read the Project Profile; inventory every setting the app reads (grep for `process.env`, config files, CI variables). Result: a table of name, purpose, secret yes/no, per-environment values.
2. Split settings into non-secret config and secrets. Result: two lists.
3. Write `.env.example` documenting every variable (see Rules). Result: a developer can copy it and run locally.
4. Write the validated config module and make it the only place that reads `process.env`. Result: boot fails on a missing variable.
5. Add `.gitignore` rules, pre-commit scanning and CI scanning. Result: a test secret is blocked locally and in CI.
6. Pick the secret manager and create separate scopes per environment. Result: each environment has its own project/path and its own access role.
7. Wire delivery: runtime injection for the app, OIDC for CI. Result: no cloud key stored in CI secrets.
8. Write the rotation calendar and the leak runbook (`docs/secrets.md`). Result: every secret has an owner and a rotation interval.
9. Run the Review checklist on your own output, then report using the build summary.

## Rules

### Config in the environment
1. Always read configuration from environment variables (or variables injected by the platform); never from files committed per environment (`config.production.json`) and never from constants in code. Twelve-Factor's test: could the repo be open-sourced without leaking credentials?
2. Never branch on environment names (`if production`); expose each behaviour as its own variable (`EMAIL_PROVIDER`, `ENABLE_X`). Named environment groups do not scale as deploys multiply.
3. Read `process.env` in exactly one module (for example `src/config/env.ts`); the rest of the code imports the typed result.
4. Use clear naming: `UPPER_SNAKE_CASE`, prefixed by the service for shared platforms (`BILLING_API_KEY`), `_URL` for connection strings, `_FILE` suffix when the value is a path to a mounted secret file.
5. Keep non-secret defaults in the schema (`PORT` defaults to 3000); secrets and environment-specific endpoints have no default so a missing one fails loudly.

### `.env.example`
6. Always commit `.env.example` and keep `.env` and `.env.*.local` in `.gitignore` (also `*.pem`, `*.key`, `*.p12`, `terraform.tfvars` if it holds secrets).
7. Document every variable in `.env.example` with a comment: purpose, type or format, required or optional, example value that is obviously fake, where to get a real one, and the owner. Group by concern. Example line: `# Postgres connection string, required. Local value works with compose. DATABASE_URL=postgres://app:app@localhost:5432/app`.
8. Never put real or realistic-looking secrets in `.env.example`; use placeholders like `changeme` or `sk_test_xxx`. Add a CI check that the set of keys in `.env.example` equals the set of keys in the validation schema.
9. On Windows, create `.env` with a script (`npm run setup`) rather than documenting `cp`; keep files LF-encoded and UTF-8 without BOM, since a BOM or CRLF can corrupt the first key or the values.

### Validation at startup
10. Validate the complete environment once at boot with a schema library, and exit non-zero with a message listing every problem (not just the first). In TypeScript use zod (`z.object({...}).parse(process.env)`, with `z.coerce.number()` for numbers) or envalid (`cleanEnv` with `str`, `num`, `port`, `url`, `bool`); envalid exits the process on invalid input by default.
11. Validate type and shape: URLs are URLs, ports are 1–65535, booleans are explicit (`"true"`/`"false"`, never truthy strings), enums are closed lists, secrets have a minimum length.
12. Never log the environment object or a validation error that echoes a secret value; log variable names only.
13. Expose the validated config as read-only and typed; do not mutate it at runtime.
14. Add a `/healthz` check that does not print config, and a startup log line with non-secret values only (environment label, version, region).

### Keeping secrets out of git
15. Enable secret scanning and push protection on every repository (public repositories scan automatically; private ones need GitHub Secret Protection on Team or Enterprise plans). Push protection blocks the push before the secret lands in history; bypasses are logged.
16. Add a local pre-commit hook with gitleaks (`.pre-commit-config.yaml` pointing to the gitleaks hook, pinned to a release tag; run `pre-commit install`). Gitleaks' older `detect`/`protect` commands are deprecated in favour of `git`, `dir` and `stdin`; use the current ones in CI scripts. Developers on Windows can install the binary from the releases page or use the Docker-based hook.
17. Run a full-history scan once when adopting a repository (`gitleaks git`), and on every PR in CI. Fail the build on findings; manage false positives in a reviewed allowlist (`.gitleaks.toml`), never by disabling the scan.
18. Never paste secrets in issues, PRs, chat, tickets, AI assistants or logs; share through the secret manager or a one-time link.
19. Never put secrets in Docker `ARG`/`ENV`, image layers, Terraform variable defaults, client-side bundles (`NEXT_PUBLIC_*`, `VITE_*` are public by definition) or URLs.

### Secret managers
20. Store secrets in one central, access-controlled manager and keep a single source of truth: a cloud secret manager (AWS Secrets Manager or SSM Parameter Store SecureString, Google Secret Manager, Azure Key Vault), Doppler, 1Password (Secrets Automation / service accounts), or HashiCorp Vault. Default recommendation for a small team on one cloud: that cloud's secret manager; add Doppler or 1Password when many third-party SaaS keys need a friendly UI; Vault when dynamic secrets or multi-cloud are needed and someone can operate it.
21. Keep a separate path or project per environment (`/clinic/production/db`, `/clinic/staging/db`) with different values and different access roles. Never reuse a production value in staging, and never share one API key across environments; ask vendors for separate test/sandbox keys.
22. Deliver secrets to the app at runtime (platform injection, mounted file or SDK fetch at boot), not baked into images or build artifacts. Prefer a mounted file (`*_FILE`) over a process env var when the platform supports it, because env vars leak into crash dumps, `/proc` and child processes.
23. Give each workload its own identity and read access only to its own secrets (`secretsmanager:GetSecretValue` on one ARN, not `*`). Separate who can administer the store from who can read values; humans do not read production secrets in daily work.
24. Enable audit logging on the store (who read which secret, failures, rotations) and alert on unusual reads.
25. Treat the secret manager's own admin credential as the highest-value secret: MFA, break-glass copy stored offline, rarely used.

### Rotation
26. Give every secret an owner, a creation date and a rotation interval. Defaults: database and service credentials every 90 days; third-party API keys every 90–180 days or when staff change; signing keys annually; anything long-lived cloud IAM key at most 90 days (and the goal is to have none). Shorten for higher privilege; rotate immediately on suspicion or when someone with access leaves.
27. Automate rotation where the store supports it. Where two credentials can be active at once, create the new one, deploy, verify, then revoke the old one; where not, stage and test the new value before switching.
28. Design apps to reload secrets without redeploy, or make redeploy a one-command routine, so rotation is not an outage.
29. Rotation of production credentials changes live systems: show the plan (what changes, order, rollback) and get explicit user confirmation before doing it.

### CI/CD secrets and OIDC
30. Never store long-lived cloud access keys in CI secrets. Use OIDC federation: the workflow requests a short-lived token (`permissions: id-token: write`) and the cloud role trusts GitHub's issuer. Each token is valid for one job and expires on its own.
31. Restrict the cloud role's trust policy on both `aud` and `sub`: scope to the repository and, for production, to a GitHub environment (`repo:ORG/REPO:environment:production`). Avoid broad wildcards in `sub`. Note that repositories created after mid-2026 may use immutable subject claims including owner and repository IDs; check the format your repository emits before writing the condition.
32. Use GitHub environment secrets for production values so they are only released after the environment's protection rules (required reviewers, branch restriction). Keep repository-level secrets minimal, list them in `docs/secrets.md`, and review them quarterly.
33. Give workflows the minimum `permissions:` (default `contents: read`), pin third-party actions to commit SHAs, and never run untrusted code (forked PRs) with secrets available; avoid `pull_request_target` with checkout of PR code.
34. Mask derived values (`::add-mask::`) and never `echo` secrets or dump `env` in logs.

### When a secret leaks
35. Rotate first, investigate second. The sequence: (1) revoke or rotate the credential at the provider right now; (2) deploy the new value; (3) check provider and access logs for use of the old one since exposure; (4) remove the secret from code, logs, tickets and caches; (5) record an incident note with timeline; (6) fix the root cause (missing hook, wrong `.gitignore`).
36. Do not rely on deleting the commit: assume the value was copied the moment it was pushed or posted. Rewriting history is optional, costly and often unnecessary once the credential is dead; if you do it, rotate anyway.
37. If personal data may have been accessed with the leaked credential, hand over to `seguranca-conformidade` immediately: under the LGPD, incidents that may cause relevant risk to data subjects require assessment and possibly notification to the ANPD and data subjects. Do not decide notification alone.
38. Revoking a production credential can take services down; before acting, tell the user what will break and in which order to restart, but do not delay the revocation for convenience when exposure is confirmed.

## Review and plan modes
In **review** or **plan** mode, read `references/revisao-e-plano.md` (checklist with severities and the deliverables per phase). Do not load it for build work.

## Anti-patterns
- Committing `.env` "temporarily" — it is in history forever; use `.env.example` and a manager.
- Same API key in dev, staging and production — one key per environment.
- AWS access keys stored in GitHub secrets for deploys — OIDC role assumption.
- Treating deleting the commit as the fix for a leak — rotate first.
- Reading `process.env.X` everywhere with `|| "default"` — validate once, no silent defaults for secrets.
- Secrets in `NEXT_PUBLIC_*` or `VITE_*` variables — those ship to the browser.
- Secrets in Docker build args — use BuildKit secret mounts.
- Never rotating "because it works" — schedule and drill it.
- Sharing credentials by chat or email — use the manager.
- Scanner disabled to silence a false positive — add a reviewed allowlist entry.

## Handoffs
- `infra-como-codigo`: receives the request to create stores, roles and OIDC trust; provides the list of secrets and their access needs.
- `containers-ambientes`: provides `.env.example` and the injection method; receives the variables each service reads.
- `github`: provides scanning step and OIDC job configuration.
- `seguranca-conformidade`: receives leak incidents involving personal data; provides secrets inventory and audit logs.
- `auth`: receives requirements for session and signing keys and their rotation.

## Sources
Listed in `references/fontes.md` (for maintainers).
