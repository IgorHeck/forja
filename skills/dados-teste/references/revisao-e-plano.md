# Test Data — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | No real personal data in the repo (fixtures, seeds, SQL dumps, screenshots) | grep for CPF patterns, real e-mail domains, `*.sql`/`*.csv` dumps in git history | critical |
| 2 | Non-production DBs do not contain unprotected production copies | ask for refresh procedure; inspect restore scripts and CI jobs | critical |
| 3 | Anonymization pipeline exists, is documented and its output treated as pseudonymized unless assessed | read scripts and policy doc | high |
| 4 | Seeds and test bootstrap refuse to run against production | read guard in seed/test setup; run with a production-like URL | critical |
| 5 | Each test creates its own data (no dependence on shared rows) | run a single test alone and in random order | high |
| 6 | Isolation mechanism exists (rollback, truncate, fresh schema) and parallel workers do not share a DB | read test setup and runner config | high |
| 7 | Factories/builders exist for the core entities; static fixtures only for immutable reference data | list `tests/factories` and fixture folders | medium |
| 8 | Factory output passes production validation (one test per factory) | search for factory validity tests | medium |
| 9 | Faker is seeded, seed printed, version pinned | read faker setup and lockfile | medium |
| 10 | No literal assertions on Faker-generated values | grep assertions against generated strings | low |
| 11 | Tests do not read the system clock or depend on the local time zone | grep `Date.now`/`new Date()` in tests; run with `TZ=UTC` and `America/Sao_Paulo` | medium |
| 12 | E-mails in test data use reserved domains | grep for real domains in seeds and factories | high |
| 13 | CPF/CNPJ helpers produce valid check digits and handle alphanumeric CNPJ | read helper and its tests | medium |
| 14 | Edge-case catalog covers accents, long names, leap day, time zones, empty/null | read catalog; check usage in tests | medium |
| 15 | `seed:dev` and `seed:demo` exist, idempotent, run in CI on a fresh DB | read package scripts and CI | medium |
| 16 | Demo data is curated and dates are relative to today | run `seed:demo`, inspect dates | low |
| 17 | Test passwords and tokens are throwaway and absent from production config | grep seeds for passwords; compare with prod secrets store | high |
| 18 | External state (queues, cache, storage) is isolated per test run | read setup; run two workers in parallel | medium |
| 19 | Data policy states who may use production data, with what legal basis, and for how long | look for a policy document or ADR | high |
| 20 | Flaky-test log shows no data-related causes (duplicate keys, ordering) | check CI history for repeated failures | medium |

## Plan: what this department delivers
- **foundation:** test data policy (synthetic by default, rules for production data); Faker module with seed; isolation strategy in the test bootstrap; guard against running on non-test databases; reserved e-mail domains; factories for the 3 to 5 core entities.
- **mvp:** full factory set with validity tests; Brazilian helpers (CPF, CNPJ incl. alphanumeric, phone, CEP); edge-case catalog; `seed:dev` and `seed:demo` in CI; parallel-safe databases.
- **growth:** anonymization pipeline with documented risk assessment (if a production-derived dataset is truly required); random-seed CI job; synthetic data generator for performance tests; periodic re-assessment.
- **Decisions the user usually makes:** transaction rollback vs truncate as default (recommend rollback); whether any production-derived data is needed at all (recommend no, synthetic only); who owns the anonymization risk sign-off; demo data theme.
- **Dependencies:** `modelar-banco` (schema, constraints used by factories), `lgpd`, `segredos-config` (LGPD basis, DPO review), `homologacao` (UAT accounts and data), CI/CD skills (seed and isolation in pipelines), `diretor` (profile).
