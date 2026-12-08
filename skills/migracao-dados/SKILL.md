---
name: migracao-dados
description: "Importing data from legacy systems (onboarding): mapping, validation, dry runs, cutover, sign-off. Triggers: migração de dados, importar do sistema antigo, implantação, legado."
license: MIT
metadata:
  department: brasil
  argument-hint: "[review|plan] <source system, target system, or migration folder>"
  forja-version: "0.3.0"
---

# Migração de Dados

This department owns moving a customer's historical data from a legacy system into the new system: understanding the source, mapping and transforming it, loading it repeatably, proving that nothing was lost, and getting the customer to sign the result. Outcome: a rehearsed, re-runnable migration with a reconciliation report the customer accepts, and a clear way back if cutover fails.

## When to use
- A customer implementation requires importing data from a legacy database, spreadsheets, text exports or an old API.
- Preparing, running or auditing a dry run, the cutover or a post-migration reconciliation.
- Writing the mapping document, transformation rules or validation reports.

**Not for:** designing the target schema (see `modelar-banco`); ongoing synchronization between live systems (see `backend-integracoes` skills); backups and disaster recovery of the new system (infra-operacao); legal advice.

## Modes
- **build** — produces the migration kit: inventory, mapping document, staging schema, transformation and load scripts, validation reports, cutover and rollback plan.
- **review** — audits a migration project or scripts; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of migration for a new implementation; output follows the Department Plan in the same contract

## Core principles
1. **Never touch the source.** Read from a copy or read-only access; the legacy system stays the fallback until sign-off.
2. **Everything is re-runnable.** A migration you can run ten times on the same input with the same result is one you can rehearse, fix and trust.
3. **Staging first, target last.** Raw copy, cleaned copy, then load; each step inspectable.
4. **Prove it with numbers the customer understands.** Counts, sums and samples per entity, signed by the customer.
5. **Bad data is a finding, not a silent fix.** Keep the original value, flag the issue and let the customer decide.
6. **Personal data moves under LGPD rules.** Minimum necessary, controlled access, no real data in unsafe places.

## Workflow (build)
1. Read the Project Profile. Identify source systems, target system, owners on both sides, volumes, deadline and the cutover window. Result: one-page migration brief.
2. Inventory and profile the source (`references/templates.md`: inventory and profiling queries): tables, row counts, column types, null rates, distinct counts, min/max dates, encodings, orphan keys. Result: `source-inventory.md` and a profiling report.
3. Write the mapping document field by field (target field, source field, rule, default, owner decision). Result: a mapping with zero unmapped required target fields; every open item has an owner.
4. Define transformation and cleaning rules (Rules section) and the issue policy: auto-fix, flag, reject. Result: `rules.md` approved by the customer's data owner.
5. Build the staging schema and the old-to-new ID map (`references/templates.md`). Result: tables created in a separate schema.
6. Implement extract, transform and load as idempotent steps with a run id. Result: running twice produces identical row counts and no duplicates.
7. Implement validation reports (counts, sums, samples, referential integrity, rejects). Result: one command prints the reconciliation report.
8. Run dry runs on a copy of production data (at least two; the last one under cutover conditions with timing). Result: reports archived per run, issues list shrinking.
9. Plan cutover and rollback (`references/cutover-and-signoff.md`): freeze window, delta strategy, go/no-go criteria, communication. Result: runbook with times and owners.
10. Present the final reconciliation to the customer and obtain written sign-off before declaring go-live; show exactly what will be loaded and wait for explicit confirmation before running against production.
11. After go-live, keep the ID map, reports and source snapshot for the retention period agreed in the contract. Result: archive location recorded.

## Rules

### Inventory and profiling
1. Inventory every source: system, version, database engine, access method, size, owner, export format and encoding. Include spreadsheets and attachments (documents, images) that live outside the database.
2. Profile before mapping: row counts per table, null and empty-string rates, distinct counts, min/max of dates and amounts, top frequent values for code columns, duplicates by candidate natural keys, orphan foreign keys, and out-of-range dates (for example 1900-01-01 or 9999-12-31 used as "empty").
3. Identify the real key of each entity: the legacy primary key, any business key (CPF, CNPJ, registration number) and how reliable each is.
4. Identify code tables (status, type) and decide how each legacy code maps to the new system's enumeration; unknown codes go to an explicit "unmapped" list, not to a default.
5. Record data the new system will not hold (dropped fields) and have the customer confirm in writing that they are not needed or where they will be archived.
6. Check legal retention needs for the legacy data (public records, tax, medical); open question for each customer, answered by the customer's legal or records manager.

### Mapping document
7. Keep the mapping as a versioned table with these columns: target table.field, type and constraints, source table.field, transformation rule, default when empty, required (yes/no), validation, owner, status, notes. One row per target field.
8. Every target field has one of: a source mapping, a constant, a generated value or an explicit "not migrated" with a reason. No blanks.
9. The customer's data owner approves each version of the mapping; keep the approval date. Changes after approval go through a numbered change request.
10. Map relationships explicitly: parent before child, many-to-many tables, self-references and the load order derived from them.

### Transformation rules
11. **Encoding:** Detect the source encoding before converting; never guess from one file. Legacy exports are often Latin-1 (ISO 8859-1) or Windows-1252 (cp1252); the latter differs in the 0x80-0x9F range (for example curly quotes, the euro sign). Prefer cp1252 when in doubt for Windows-origin data. Convert to UTF-8 once, at the boundary into staging, and fail on bytes that cannot be decoded instead of replacing them silently. PostgreSQL validates the server encoding and can read a file with an explicit `ENCODING` option in `COPY`.
12. Check for double-encoded text (strings like "AÃ§Ã£o" instead of "Ação") by scanning for `Ã` followed by a symbol; fix at the source conversion, not with replace calls.
13. **Dates:** Store dates as `date` or `timestamptz`, never text. Agree on the source's timezone (default for Brazil: assume America/Sao_Paulo only when the customer confirms) and apply it explicitly. Treat sentinel dates (1900-01-01, 0000-00-00, 9999-12-31) as null and log the count.
14. **Numbers and money:** Parse Brazilian formats (1.234,56) with an explicit locale-aware parser and store as numeric with fixed scale or integer cents; never use floating point for money.
15. **CPF:** Normalize to 11 digits (strip dots, dashes, spaces), pad with leading zeros only if the source stored it as a number and the length rule confirms it, validate the two check digits (module 11), and reject sequences of one repeated digit. Keep the original string in a staging column.
16. **CNPJ:** Normalize to 14 characters (strip punctuation, uppercase) and store as text, never as a number. Receita Federal's Q&A states that CNPJs with letters start to be issued from July 2026 (new registrations; existing numbers do not change) and that check digits use module 11 over the character's ASCII value minus 48. Accept letters in validation and in column types (`varchar(14)`).
17. Invalid CPF/CNPJ are not deleted or corrected by guess: they go to an "invalid documents" report with the entity, the original value and a suggested action; the customer decides (correct at source, load as null with a flag, or exclude).
18. **Names, addresses, phones:** Trim and collapse whitespace; do not change letter case unless the customer asks; store phones as digits with country code rule defined; keep CEP as 8-digit text.
19. **Booleans and status:** Map legacy values ('S','N','1','0', 'Sim') through a lookup table, with an explicit unmapped list.
20. **Free text and attachments:** Migrate attachments by reference with a checksum; verify the file count and total size match.

### Deduplication
21. Define the match key per entity (for example CPF for people, CNPJ for companies, or a composite of normalized name plus birth date) and the survivor rule (most recently updated, most complete, or customer-chosen).
22. Never auto-merge on name similarity alone. Produce a candidate list with scores for human review; auto-merge only on exact normalized keys.
23. Keep every merged legacy ID in the ID map pointing to the surviving new ID, so old references still resolve.
24. Record merge decisions (who, when, rule) in an audit table; the customer signs off on the list.

### Staging and ID map
25. Use three layers in a separate schema: `raw_*` (exact copy, text columns, plus load metadata), `clean_*` (typed and normalized, with `issue_*` flags) and the target tables. Never transform in place in `raw_*`.
26. Add to every staging row: `run_id`, `source_system`, `source_pk`, `loaded_at` and a content hash.
27. Maintain `id_map(entity, source_system, old_id, new_id, run_id, created_at)` with a unique key on `(entity, source_system, old_id)`. Keep it after go-live: users, integrations, reports and support will ask for old numbers for years.
28. Preserve legacy identifiers in the target when the domain uses them (protocol numbers, registration numbers, document numbers); otherwise store them in a `legacy_id` column.

### Loads: idempotent and re-runnable
29. Each load step is idempotent: use `INSERT ... ON CONFLICT (natural or legacy key) DO UPDATE` (or `DO NOTHING` for immutable data) against a unique index on the legacy key. PostgreSQL requires the unique index for conflict inference and applies a row at most once per statement.
30. Load in dependency order inside transactions per entity batch (default batch 5,000 rows); on failure roll back the batch and write the row ids to `rejects` with the reason.
31. Prefer bulk paths (`COPY` into staging, set-based `INSERT ... SELECT`) over row-by-row loops. PostgreSQL `COPY` supports CSV with `HEADER`, an explicit `ENCODING`, and `ON_ERROR`/`REJECT_LIMIT` options in recent versions; check the version you run.
32. Disable triggers and external side effects (e-mails, notifications, webhooks, WhatsApp, invoice issuing, audit-trail spam) during the load; re-enable after, and test that they are back.
33. Use the target's application services or documented import API when the target has business rules (calculated fields, sequences, audit); if you load directly into tables, replicate those rules and test equivalence.
34. Reset sequences after loading explicit ids and test inserting a new record from the UI.
35. A load is deterministic: same input, same output. Log the run id, input file hashes, tool versions and timings.

### Validation and reconciliation
36. Produce, per entity: source count, staging count, rejected count with reasons, loaded count, and the difference, which must be zero or fully explained (source = loaded + rejected + intentionally excluded).
37. Compare control sums on meaningful columns: totals of amounts, balances, quantities, per period or per category (for example per year and status), plus min/max dates.
38. Check referential integrity in the target: no orphans, no duplicated natural keys, counts of children per parent match the source distribution.
39. Draw samples: at least 30 records per important entity (default; stratify by type and by age), shown side by side (source vs target) for the customer to inspect, plus every edge case from profiling.
40. Run business-level checks the customer recognizes: a month's financial closing, a known citizen or patient file, a known process history, reports that exist in both systems must show the same numbers.
41. Publish the reconciliation as a document (not just query output): date, run id, scope, tables with the numbers above, issues found and their resolution, open items.

### Dry runs, cutover, rollback
42. Do at least two full dry runs on production-sized data, the last one timed and executed by the person who will run the cutover, following the runbook literally.
43. Define the freeze window: when the legacy system becomes read-only, when the final extract starts, expected duration from the last dry run plus a margin (default 50%), and the go/no-go time after which you roll back.
44. Choose the strategy and say why: big bang (one window) or phased by module or unit. For delta after the main load, define how changes during the load are captured (timestamp, change log) or forbid them by freezing.
45. Write go/no-go criteria in numbers (for example zero critical rejects, reconciliation differences within agreed tolerance of zero, key reports match) and name who decides.
46. Rollback plan: backups of the target before load (verified restore), instructions to disable the new system, re-enable the legacy system as the writer, and the communication to users. Rehearse the rollback at least once.
47. Production load is a one-way action: show the user the runbook step list, target environment, backup confirmation and expected effects, then wait for explicit confirmation before executing.
48. After cutover keep the legacy system read-only for the agreed period; log every discrepancy reported by users with an owner and a deadline.

### Sign-off
49. The customer signs the reconciliation (named person, date, version, run id). Keep unresolved items listed as accepted exceptions with owner.
50. Deliver the ID map export, mapping document final version, rules, reject reports and the reconciliation as the migration dossier.

### LGPD during transfer
51. Treat the migration as processing of personal data: identify the controller (usually the customer) and your role as operator acting on documented instructions; keep the instructions (contract, work order) in the dossier.
52. Move the minimum necessary: do not migrate data the new system does not need unless the customer decides to archive it separately.
53. Never put real personal data in places without agreed controls: personal laptops, chat tools, public AI assistants, e-mail, shared drives. Use encrypted storage and transfer channels and restrict access to named people.
54. Use masked or synthetic samples for development and test; if real data is needed, do it in the customer's controlled environment.
55. Delete working copies (raw extracts, staging dumps, backups on laptops) at the end according to the agreed schedule and record the deletion; keep only what the contract requires.
56. Keep an incident procedure: the controller must notify ANPD of a security incident that affects personal data within three business days of becoming aware (CD/ANPD Resolution 15/2024, per Serpro's summary), and an operator must inform the controller without undue delay. Agree who contacts whom before the migration starts.
57. Sensitive data (health, biometrics, union membership and the like) get stricter access: list which entities contain them and limit the people and tools that can open them.
58. For public-sector customers, check whether the data is subject to specific public records or retention rules (records management, audit courts) before deleting anything. Open question per customer.

## Review and plan modes
In **review** or **plan** mode, read `references/revisao-e-plano.md` (checklist with severities and the deliverables per phase). Do not load it for build work.

## Anti-patterns
- Fixing data by hand in the target after the load. Fix in rules or at the source and re-run.
- One big script with no run id. Split into steps with logs and idempotent loads.
- Silent `errors='ignore'` on decoding. Fail and decide.
- Deduplicating by name similarity and merging automatically. Produce a review list.
- Dropping invalid CPFs because they "don't validate". Report them; the customer decides.
- Loading with notifications on. Silence side effects.
- First full run on go-live night. Rehearse at production size.
- Throwing away the ID map. Keep it; people will ask for the old number.
- Sending real data to a personal laptop or public chat to "debug quickly". Use masked samples or the customer's environment.

## Handoffs
- `modelar-banco`: target schema, constraints and indexes the loads depend on.
- `seguranca-conformidade`: LGPD roles, retention, incident procedure, access control.
- `pagamentos-brasil` and `nota-fiscal`: historical charges and invoices need careful treatment (never reissue fiscal documents during migration).
- `whatsapp`: do not migrate contacts as consent unless consent evidence is migrated too.

## Sources
Listed in `references/fontes.md` (for maintainers).

## Open questions
- CPF check-digit algorithm and rules were applied from general knowledge; the Receita pamphlet was not opened. Validate against known test numbers.
- Retention periods for legacy data (public records, medical records, tax) per customer.
- Whether the target's import API exists and which business rules it enforces.
- The ANPD security guide and LGPD article text were not opened; verify article-level duties with the customer's DPO.
