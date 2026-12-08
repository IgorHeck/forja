# Migração de Dados — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Source is never written to by the migration | Check connection credentials/permissions | critical |
| 2 | Inventory and profiling report exist | Look for the documents | medium |
| 3 | Mapping covers every target field, approved by customer | Read mapping, count blanks | high |
| 4 | Encoding detected and converted once, failures not silenced | Read extract script, search for `errors='ignore'`/`replace` | high |
| 5 | Dates typed, sentinel dates handled | Query target for 1900/9999 dates | medium |
| 6 | CPF/CNPJ normalized, validated, invalid ones reported not dropped | Read rules; check reject report | high |
| 7 | CNPJ stored as text with letters allowed | Inspect column types and validator | medium |
| 8 | Dedup uses exact keys; fuzzy only to a review list | Read dedup code | high |
| 9 | Staging layers separate from target | Inspect schemas | medium |
| 10 | Load idempotent: second run changes nothing | Run twice, compare counts and hashes | critical |
| 11 | Unique index on legacy key backs the upsert | Inspect DDL | high |
| 12 | `id_map` exists and is kept after go-live | Query table, read retention note | high |
| 13 | Side effects disabled during load | Read runbook and config | high |
| 14 | Sequences reset after explicit-id load | Insert a new row in a test copy | medium |
| 15 | Reconciliation per entity with zero unexplained difference | Read report | critical |
| 16 | Control sums and samples included | Read report | high |
| 17 | Referential integrity checked in target | Run orphan queries | high |
| 18 | At least two dry runs, last one timed | Read dry-run archive | high |
| 19 | Cutover runbook with freeze window and go/no-go numbers | Read runbook | high |
| 20 | Rollback tested, backup restore verified | Ask for evidence | critical |
| 21 | Customer sign-off recorded | Look for signed document | high |
| 22 | Real personal data not in unsafe locations | Inspect where extracts live | critical |
| 23 | Working copies deletion planned and recorded | Read dossier | medium |
| 24 | Incident contacts and operator/controller roles defined | Read contract and runbook | medium |

## Plan: what this department delivers
- **foundation:** migration brief; source inventory and access; mapping document skeleton; LGPD roles and data handling rules; staging schema; ID map.
- **mvp:** approved mapping and rules; ETL scripts; first dry run and reconciliation; issue lists to the customer; second dry run; cutover runbook and rollback plan.
- **growth:** final dry run under cutover conditions; production cutover; reconciliation sign-off; legacy read-only period and issue triage; archive and deletion of working copies; reusable migration kit for the next customer.

Decisions the user must make: big bang vs phased (recommend big bang with a rehearsed rollback for small and medium customers; phased by unit for large public bodies), who in the customer owns data decisions, tolerance for rejects, how long the legacy stays read-only, what is archived instead of migrated. Dependencies: `modelar-banco` (target schema), the target system's import API owner, `seguranca-conformidade` (LGPD, storage), infra-operacao (backup and restore).
