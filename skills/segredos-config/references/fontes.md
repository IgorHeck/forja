# Configuration and secrets — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [The Twelve-Factor App: Config](https://12factor.net/config) — config in environment variables, open-source test, no named env groups.
- [OWASP Secrets Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html) — centralization, rotation, least privilege, CI/CD, leak response, auditing.
- [GitHub Docs: About secret scanning](https://docs.github.com/en/code-security/secret-scanning/introduction/about-secret-scanning) — history scanning, availability, rotate-first guidance.
- [GitHub Docs: About push protection](https://docs.github.com/en/code-security/secret-scanning/introduction/about-push-protection) — blocking pushes, bypass logging, availability.
- [GitHub Docs: OpenID Connect](https://docs.github.com/en/actions/security-for-github-actions/security-hardening-your-deployments/about-security-hardening-with-openid-connect) — short-lived tokens instead of stored credentials.
- [GitHub Docs: OIDC in AWS](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws) — `id-token: write`, `sub`/`aud` conditions, role assumption action.
- [GitHub Docs: Managing environments](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments) — environment secrets released after protection rules.
- [Gitleaks README](https://github.com/gitleaks/gitleaks) — pre-commit hook, `git`/`dir`/`stdin` commands, deprecation of `detect`/`protect`.
- [envalid README](https://github.com/af/envalid) — `cleanEnv`, validators, exit on invalid env.
- [Zod](https://zod.dev/) — schema validation for TypeScript.
- [HashiCorp Vault: Lease, renew, revoke](https://developer.hashicorp.com/vault/docs/concepts/lease) — dynamic secrets, TTL, revocation.
- [AWS Well-Architected SEC02-BP05](https://docs.aws.amazon.com/wellarchitected/latest/framework/sec_identities_audit.html) — temporary credentials, 90-day rotation for unavoidable long-term keys.
- [Docker Compose: environment variable best practices](https://docs.docker.com/compose/how-tos/environment-variables/best-practices/) — secrets feature over env vars.
