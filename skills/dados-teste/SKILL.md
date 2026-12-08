---
name: dados-teste
description: "Designs and reviews test data: factories and test data builders instead of static fixtures, realistic fake data with Faker (pt_BR: format-valid but fake CPF/CNPJ, Brazilian addresses and phones), deterministic seeds, per-test isolation (transaction rollback or fresh schema), dev and demo seed scripts, edge-case data (accents, long names, time zones, leap days), and safe handling of production data under LGPD (anonymization, pseudonymization and their limits). Use when writing factories, seeds or demo data, or auditing test data. Triggers: dados de teste, factory, fixture, seed, popular banco, dados fake, anonimizar dados de produção, massa de teste, LGPD em homologação, test data, builder, faker, anonymize production data. Not for: writing the tests themselves or test strategy (teste-*), UAT with the customer (homologacao), database schema design (modelar-banco)."
license: MIT
metadata:
  department: qualidade
  argument-hint: "[review|plan] <factories | seeds | anonymization | area>"
  forja-version: "0.1.0"
---

# Test Data

This department owns where test and demo data comes from: how it is built, how it stays deterministic and isolated, and how it is kept free of real personal data. The outcome it guarantees: every test creates exactly the data it needs, results are reproducible, no real person's data sits in a non-production environment unprotected, and dev/demo environments can be rebuilt with one command.

## When to use
- Creating or refactoring factories, builders, fixtures or seed scripts.
- Tests that are flaky because of shared data, ordering, random values or the clock.
- Someone wants to "copy production to staging" or to load real customer records into a demo.
- Building a demo or training environment with believable Brazilian data.
- Deciding how test data cleans up between tests.

**Not for:** test strategy, test pyramid, writing assertions (the testing skills of this department); customer acceptance runs (`homologacao`); schema design (`modelar-banco`); secrets and access control of environments (`lgpd`, `segredos-config`).

## Modes
- **build** — produces factories/builders, a deterministic Faker setup, isolation helpers, seed scripts (dev, demo) and, when needed, an anonymization pipeline plus a short data policy.
- **review** — audits test data in an existing system; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of test data for a new project; output follows the Department Plan in the same contract

## Core principles
1. **Each test owns its data.** A test that depends on rows created elsewhere breaks when order or content changes. Create the minimum, inside the test or its setup.
2. **Defaults valid, overrides explicit.** A factory returns a valid object; the test overrides only the fields it is about, so the reader sees what matters.
3. **Random but repeatable.** Realism comes from Faker, reproducibility from a seed that is printed on failure.
4. **Fake means fake.** Synthetic data is the default. Real data is an exception that needs anonymization or pseudonymization, a legal basis and an owner.
5. **Isolation is cheap when designed in.** Transaction rollback or a fresh schema per worker beats hand-written cleanup.
6. **Edge cases are data too.** Accents, long names, odd time zones and 29 February are produced on purpose, not found in production.

## Workflow (build)
1. Read the Project Profile. List entities the tests touch, the DB, the test runner and whether tests run in parallel.
2. Choose the pattern per entity: a **builder/factory** for anything with more than 3 fields or relations; a tiny **named example** (object mother style) only for stable, widely shared reference data such as a "standard clinic".
3. Create `tests/factories/` (or `test/support/factories/`) with one file per entity. Each exports `build()` (in memory) and `create()` (persisted).
4. Add one Faker instance module (`tests/support/faker.ts`) with the pt_BR locale and a seed taken from `TEST_SEED` (default: a fixed number, so CI is stable).
5. Add Brazilian helpers: `cpf()`, `cnpj()`, `phone()`, `cep()` that produce format-valid, check-digit-valid values (see Rules).
6. Pick the isolation strategy (Rules, "Isolation") and implement it once in the test setup, not in each test.
7. Write the edge-case catalog (`tests/factories/edge-cases.ts`) and reuse it in unit, integration and e2e tests.
8. Write `seed:dev` and `seed:demo` scripts; both idempotent, both refuse to run when `NODE_ENV=production` or the DB host is not on an allow-list.
9. If production data is requested: stop, run the anonymization checklist (Rules, "Production data"), show the plan and ask for explicit confirmation before touching any real data.
10. Run the suite three times with different `TEST_SEED` values and once in random order; all green, otherwise fix the leak.

## Rules

### Pattern: builders and factories over static fixtures
1. Prefer factories or test data builders to static fixture files. A builder holds a safe default for every field, exposes fluent overrides and a `build()` method, so tests state only what they care about and keep working when fields are added.
2. Use an object mother (a class with named ready-made examples) only for a few shared reference cases; it couples many tests to one dataset, so changing that dataset is expensive. Prefer a mother that returns a builder, so tests can still tweak it.
3. Never share mutable fixtures between tests. Static JSON/SQL fixtures are acceptable only for immutable reference data (state codes, CBO/CID lists, municipality tables) loaded once.
4. Keep `build()` free of I/O. `create()` persists by calling the real application code or repository where possible, so business invariants apply; direct SQL inserts only for performance setup.
5. Make relations lazy and explicit: `appointmentFactory.create({ patient })`. A default association creates one valid parent, never a shared global one.
6. Name factories after the domain (`aPatient()`, `aClinicWithTwoDoctors()`), and keep them under 30 lines each; compose, do not copy.
7. A factory-built object must pass the production validators. Add one test per factory asserting `build()` is valid; this catches drift when the schema changes.

### Faker and realism
1. Use the pt_BR locale. In Python, `Faker('pt_BR')` provides `cpf()`, `cnpj()`, `cellphone_number()`, `postcode()` and `address()`. In faker-js use `fakerPT_BR` from `@faker-js/faker`, or build `new Faker({ locale: [pt_BR, en, base] })` so methods missing in pt_BR fall back instead of throwing.
2. Do not assume faker-js has a CPF/CNPJ generator; write a small helper (below) or use a maintained package after checking its check-digit logic.
3. CPF: nine base digits plus two check digits (mod 11 over weights 10..2, then 11..2; remainder result 10 becomes 0). Reject the 11 repeated-digit sequences. A check-digit-valid CPF can belong to a real person, so never send generated CPFs to real third-party services (payment, SMS, government APIs).
4. CNPJ: since 31 July 2026 Receita Federal issues alphanumeric CNPJs (14 characters; existing CNPJs stay valid). Make validators and test data accept both numeric and alphanumeric forms, and include at least one alphanumeric sample in edge cases. The exact check-digit rule for letters must be taken from the Receita Federal technical document, not from memory.
5. E-mail: always use reserved domains (`example.com`, `example.org`, or `.test`, per RFC 2606) so a test can never mail a real person.
6. Phones: generate with the pt_BR provider and keep the +55 format variants (with and without 9th digit, with and without punctuation) in the edge catalog. There is no verified reserved "fake" phone range in Brazil; never call or SMS generated numbers.
7. Addresses and CEP: format-valid values from Faker are fine; do not rely on them to exist. For geocoding tests use a fixed, committed list of real public addresses (for example city halls), not generated ones.
8. Dates: never call `now()` in a factory. Inject a clock or pass a fixed `refDate` so tests do not change meaning at midnight.
9. Avoid random-unique generators for unique columns. Derive values from a counter or sequence (`user-${n}@example.com`), because random-unique generators slow down and can still collide.

```ts
// tests/support/faker.ts
import { Faker, pt_BR, en, base } from '@faker-js/faker';
export const SEED = Number(process.env.TEST_SEED ?? 20260101);
export const faker = new Faker({ locale: [pt_BR, en, base] });
faker.seed(SEED);
console.info(`TEST_SEED=${SEED}`); // rerun a failure with the same value

// tests/support/br.ts: CPF with valid check digits (fake, may collide with a real one)
export function cpf(rand: () => number = Math.random): string {
  const d = Array.from({ length: 9 }, () => Math.floor(rand() * 10));
  if (d.every((x) => x === d[0])) d[8] = (d[8] + 1) % 10;
  const dv = (xs: number[]) => {
    const s = xs.reduce((a, x, i) => a + x * (xs.length + 1 - i), 0);
    const r = (s * 10) % 11;
    return r === 10 ? 0 : r;
  };
  d.push(dv(d)); d.push(dv(d));
  return d.join('').replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}
```

### Determinism
1. Seed Faker once per test process and print the seed. Faker-js: if several instances exist, share one randomizer and seed it once, since seeding only one instance harms reproducibility. Python: `Faker.seed(n)` for the shared generator, `seed_instance(n)` for one instance.
2. Remember that call order changes results: adding one `faker.person.firstName()` call shifts everything after it. Seed per test file (`faker.seed(hash(testName))`) when tests must not influence each other.
3. Pin the Faker version exactly. The Python docs state that seeded output is not guaranteed to be identical across patch versions, so never assert on a literal generated value.
4. Freeze or inject time and time zone: run tests with `TZ=America/Sao_Paulo` and a second pass with `TZ=UTC`; fake the clock in tests instead of reading the system clock.
5. A failing random test must be reproducible from the log: print `TEST_SEED` and the test name; CI uploads it in the failure output.
6. Run one CI job with a random seed and the rest with the fixed seed; the random job finds hidden assumptions without destabilizing the main pipeline.

### Isolation
1. Default for relational DBs: wrap each test in a transaction and roll back at the end (Django's `TestCase` works this way; Rails and others have equivalents). Fast, no cleanup code.
2. Use truncate-and-reseed (Django `TransactionTestCase`) or a fresh schema only for tests that must observe commits, run multiple connections, use `SELECT ... FOR UPDATE`, or exercise background workers.
3. For parallel runners give each worker its own database or schema (`app_test_${WORKER_ID}`); never share one database across workers.
4. Prisma/Node integration tests: run a disposable Postgres container, apply migrations with `prisma migrate deploy`, seed in `beforeAll`, and clear in `afterAll` (or truncate with raw SQL for a generic approach). Never point tests at the dev database.
5. Guard rails: the test bootstrap aborts when `DATABASE_URL` does not contain the test database name or points to a non-local host.
6. External state (queues, caches, object storage, search indexes) needs the same isolation: a prefix per worker, flushed in setup, or an ephemeral container.
7. Do not rely on test order. Run the suite in random order in CI at least nightly.

### Seeds for dev and demo
1. Provide `seed:dev` (broad, random, many rows, for developers) and `seed:demo` (small, curated, stable story, for sales and training). They are different scripts.
2. Both are idempotent (upsert by natural key) or start with an explicit reset behind a `--reset` flag that prints the target database and waits for confirmation.
3. Demo data tells a believable story with fixed seeds, realistic names, and dates relative to "today" so the demo never looks stale; avoid famous people, real companies and real institutions.
4. Seeds create users with documented throwaway passwords only in non-production environments, and the script refuses to run against production.
5. Seeds run through the same domain code as the app, so invariants hold; schema changes must break the seed in CI, not in front of a customer.
6. Keep the seed scripts in the repository and run them in CI against a fresh database to prove they still work.

### Edge-case data
1. Maintain a catalog and test every text field with: accents and cedilla (`João`, `Conceição`), combining characters (NFD vs NFC forms of `é`), apostrophes and hyphens (`D'Ávila`, `Silva-Souza`), very long names (at least 200 characters; check column and layout limits), single-word names, emoji, right-to-left text, leading and trailing spaces, SQL and HTML special characters.
2. Brazilian specifics: names with prepositions (`da`, `de`, `dos`), CPF with and without mask, CEP with and without hyphen, phones with and without the 9th digit, alphanumeric CNPJ, state codes, municipality names with accents.
3. Time: dates around DST changes (Brazil abolished DST in 2019, so keep an old year to test legacy data and a foreign zone to test conversions), midnight boundaries, `America/Sao_Paulo` vs `America/Manaus` vs UTC, leap day (`2024-02-29`, `2028-02-29`), year-end, a person born on 29 February, age calculation on the birthday.
4. Numbers and money: zero, negative, 0.1 + 0.2 style rounding, values with 3+ decimals, the maximum column value.
5. Empty and null: empty string vs null vs missing, empty lists, one element, thousands of elements.
6. Sizes: first page, last page, exactly one page, zero rows, pagination boundary.

### Production data and LGPD
1. Default: never copy production data into dev, test, staging or demo. Anonymized or synthetic data is the norm; real personal data in staging needs the same protection and legal basis as production.
2. Know the legal distinction. Under LGPD (Lei 13.709/2018) anonymized data is generally outside the law unless the process can be reversed with the controller's own means or reasonable effort (art. 12); pseudonymized data (art. 13, par. 4) can only be linked back through separately kept extra information, and remains personal data.
3. Treat the result of masking, hashing or tokenizing as **pseudonymized**, hence still personal data, unless a documented risk assessment shows re-identification is not reasonably possible.
4. Techniques, with limits (ANPD preliminary study): suppression (drop columns/rows), generalization (age bands, CEP truncated to 5 digits, month instead of day), masking, noise on numbers, permutation (shuffle a column across rows; only for aggregate use), tokenization/keyed hashing (consistent replacement that keeps joins working), substitution with synthetic values, and k-anonymity (each combination of quasi-identifiers shared by at least k records).
5. Plain hashing of CPF or e-mail is weak: the input space is small and can be brute-forced; use keyed HMAC with a secret kept outside the dataset, or replace with generated values and keep the mapping, if any, in a separate secured store.
6. Quasi-identifiers (CEP, birth date, sex, job, rare diagnosis) can re-identify people when combined. Check three risks: singling out a record, linking records, inferring an attribute.
7. Health data is sensitive data (LGPD art. 5, II and art. 11). For clinical systems the default is fully synthetic data; do not anonymize clinical free text with regex only, since names appear inside notes.
8. Run anonymization inside the production boundary and ship only the result; the dump never travels raw. Show the transformation plan (table by column: technique) to the user and get explicit confirmation before running anything against production.
9. Preserve what tests need: referential integrity, formats (valid-format CPF), distributions and cardinalities; keep consistent replacement across tables.
10. Measure after you transform: sample the output, try to re-identify, record the acceptable risk and who approved it. No technique brings risk to zero and anonymization can be undone by new data later, so re-assess periodically.
11. Never put production data in test fixtures committed to git, screenshots, bug reports, AI prompts or shared chats.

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

## Anti-patterns
- One giant `fixtures.sql` shared by all tests: replace with builders and per-test creation.
- Tests asserting on `faker`-generated literals: assert on values passed in explicitly.
- Cleaning up with `DELETE FROM` in every `afterEach`: use rollback or truncate once in setup.
- "Anonymized" dumps that only hash the CPF: use keyed tokenization or synthetic replacement and treat the result as pseudonymized.
- Staging refreshed nightly from production "because it is faster": build the synthetic seed instead.
- `new Date()` inside factories: inject a clock.
- Real company or public-figure names in demos: use clearly invented ones.
- Seeding only one of several Faker instances: share one randomizer.

## Handoffs
- `modelar-banco`: constraints and relations the factories must respect; migrations that require seed updates.
- `lgpd`, `segredos-config`: legal basis, DPO sign-off and retention for any production-derived data; secrets for seed users.
- `homologacao`: receives the UAT accounts and the demo/UAT dataset.
- CI/CD skills: run seeds, random-seed job and parallel DB provisioning in pipelines.
- `diretor`: receives the Review Report or Department Plan.

## Sources
- [Martin Fowler, Object Mother](https://martinfowler.com/bliki/ObjectMother.html) — what an object mother is, its reuse benefit and the coupling cost.
- [Test Data Builders (Murex Mikado kata reference)](https://murex.github.io/mikado-testbuilders-kata/docs/references/Test_Data_Builders.html) — builder with safe defaults, fluent overrides, `build()`.
- [Faker (Python) docs](https://faker.readthedocs.io/en/master/) — `Faker.seed`, `seed_instance`, no cross-patch guarantee.
- [Faker pt_BR locale](https://faker.readthedocs.io/en/master/locales/pt_BR.html) — `cpf`, `cnpj`, `cellphone_number`, `postcode`, `address`.
- [faker-js: Randomizer](https://fakerjs.dev/guide/randomizer) — seeding several instances with a shared randomizer, call-order effect.
- [faker-js: Localization](https://fakerjs.dev/guide/localization) — `fakerPT_BR`, locale fallback list.
- [Django testing tools](https://docs.djangoproject.com/en/stable/topics/testing/tools/) — rollback per test vs flush for `TransactionTestCase`.
- [Prisma: integration testing](https://www.prisma.io/docs/orm/prisma-client/testing/integration-testing) — disposable Docker Postgres, `migrate deploy`, seed and cleanup.
- [RFC 2606](https://www.rfc-editor.org/rfc/rfc2606) — reserved example/test domains.
- [Lei 13.709/2018 (LGPD)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) — art. 5 (III, XI), 12 and 13 par. 4.
- [ANPD, Estudo Preliminar: anonimização e pseudonimização](https://www.gov.br/anpd/pt-br/assuntos/regulacao/agenda-regulatoria-1/cp-estudo-preliminar_anonimizacao_e_pseudon.pdf/@@display-file/file) — techniques, re-identification risks, risk-based process.
- [Receita Federal: first alphanumeric CNPJ](https://www.gov.br/receitafederal/pt-br/assuntos/noticias/2026/julho/receita-federal-gera-o-primeiro-cnpj-em-formato-alfanumerico) — 31 July 2026 start, 14 characters, existing CNPJs unchanged.
