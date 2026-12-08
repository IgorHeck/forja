# Authentication and Authorization — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [Better Auth documentation (repository docs, MIT)](https://github.com/better-auth/better-auth) — installation, e-mail and password, sessions, cookies, rate limit, 2FA, passkey, organization and access control, account linking, security page; read from the local clone of `docs/content/docs`. Written in my own words; the separate better-auth/skills repository has no licence and was not used.
- [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html) — password length (15 single factor, 8 with MFA), 64-character minimum for maximum, no composition rules or forced rotation, blocklist, failed-attempt limit of at most 100.
- [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) — Argon2id minimum parameters, scrypt and bcrypt settings, pepper.
- [OWASP Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) — cookie attributes, `__Host-`, timeouts, renewal after privilege change.
- [OWASP Top 10:2025, A07 Authentication Failures](https://top10.owasp.org/2025/) — category used to frame the review checklist.
