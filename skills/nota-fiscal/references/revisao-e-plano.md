# Nota Fiscal (NFS-e) — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Fiscal parameters approved by an accountant and recorded | Look for the fiscal-config document with date and approver | critical |
| 2 | Municipality route (national vs municipal) documented with date and link | Read docs and config | high |
| 3 | Certificate and password not in git, images or logs | Grep repo history, Dockerfiles, logs for `.pfx`, `.p12`, password | critical |
| 4 | Certificate in secret manager with limited access | Check infra config | high |
| 5 | Certificate expiry alert exists | Look for scheduler/monitor | high |
| 6 | Homologation and production separated | Check env and provider accounts | high |
| 7 | Issuing triggered by payment event, not by browser | Read the trigger code | critical |
| 8 | Idempotency: one invoice per business event | Unique index and replay test | critical |
| 9 | Missing fiscal data blocks issuing | Test with incomplete config | high |
| 10 | Retries only on transient errors, with backoff | Read retry policy | medium |
| 11 | Terminal states and alert for stuck invoices | Query for `pending` older than 24 h and alerts | high |
| 12 | Webhook authenticated, polling fallback present | Read handler and job | medium |
| 13 | Cancellation and substitution require approval and reason | Read flow and audit rows | high |
| 14 | XML stored unmodified with hash, PDF stored | Inspect storage and table | high |
| 15 | Reconciliation payments vs invoices exists | Find job/report | medium |
| 16 | Customer CPF/CNPJ validated before sending | Read validation code | medium |
| 17 | Layout/API version pinned and reviewed | Check dependency/config | medium |
| 18 | ISS rate and codes come from config, not constants | Grep for rates and codes | high |
| 19 | Provider behind an interface | Count provider imports | low |
| 20 | Retention and LGPD access rules for invoices | Read policy, bucket permissions | medium |

## Plan: what this department delivers
- **foundation:** accountant meeting and signed `fiscal-config`; municipality status check; provider decision; certificate procurement and secret storage; tables.
- **mvp:** automatic issuing on paid charge in homologation, then production; XML/PDF storage; customer e-mail; stuck-invoice alert; certificate expiry alert.
- **growth:** cancellation/substitution workflow with approval; monthly reconciliation; multi-municipality support; reform (IBS/CBS) field updates; migration to the national standard when the city changes.

Decisions the user must make: API provider vs direct (recommend provider), who approves cancellations, when the fiscal event happens (payment vs competence month; accountant decides), whether to issue for individuals (CPF) too. Dependencies: `pagamentos-brasil` (paid event), `seguranca-conformidade` (secrets, LGPD), infra-operacao (alerts, storage).
