---
name: nota-fiscal
description: "Issue Brazilian service invoices (NFS-e) from a SaaS after payment. Covers the national NFS-e standard (Padrão Nacional, ADN, Sefin Nacional API) vs municipal systems and the transition, API providers (Focus NFe, NFE.io, PlugNotas, eNotas) vs direct integration, A1 digital certificate handling, required data to confirm with the accountant (CNPJ, municipal registration, LC 116 item, ISS), issuing on payment confirmation, cancellation and substitution, XML/PDF storage, retries and polling. Tax rules must be validated by an accountant. Triggers: nota fiscal, NFS-e, emitir nota, nota de serviço, ISS, código de serviço, certificado digital A1, prefeitura, cancelar nota, nota fiscal SaaS, Padrão Nacional; issue invoice Brazil, service invoice, fiscal document. Not for: payments (see pagamentos-brasil), product invoices NF-e/NFC-e."
license: MIT
metadata:
  department: brasil
  argument-hint: "[review|plan] <city, tax regime, provider or repo path>"
  forja-version: "0.2.0"
---

# Nota Fiscal (NFS-e)

This department owns the automatic issuing of electronic service invoices (NFS-e) for a SaaS or clinic system: which system to issue in, how the integration runs, how secrets and certificates are protected, and how every invoice is stored and reconcilable with payments. Outcome: every paid charge that requires an invoice gets exactly one valid NFS-e, with its XML and PDF kept, and failures are visible and retryable.

> **Tax warning.** Everything about tax treatment (service code, ISS rate, withholding, regime, place of taxation, exemptions, IBS/CBS) is a decision for the company's accountant, not for the developer or for this skill. Build the system so those values are configuration the accountant approves, never constants in code.

## When to use
- A product needs to issue NFS-e automatically after a payment or a monthly cycle.
- Choosing between the national standard, a municipal system, an API provider or direct integration.
- Auditing certificate storage, retries, cancellation and invoice archiving.

**Not for:** taking payments (see `pagamentos-brasil`); product invoices (NF-e, NFC-e) and ICMS, which are different documents; general secrets policy (see `seguranca-conformidade`); legal or tax advice.

## Modes
- **build** — designs and implements the invoice issuing integration: configuration, issuing worker, status handling, cancellation and storage.
- **review** — audits invoicing in an existing system; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of fiscal documents for a new project; output follows the Department Plan in the same contract

## Core principles
1. **The accountant owns the tax facts; the code owns the process.** Missing or unconfirmed fiscal data blocks issuing instead of defaulting.
2. **Issue on confirmed payment (or on the agreed fiscal event), once.** An invoice is a legal document; duplicates and wrong emissions have real consequences.
3. **Fiscal state is asynchronous and can fail.** Model `pending`, `authorized`, `rejected`, `cancelled`, `substituted`, and retry safely.
4. **Official status beats the provider's marketing.** Municipal adherence to the national standard changes by city and date; check the official pages.
5. **Keep the evidence.** XML (the legal document) and PDF are stored for the retention period the accountant states.
6. **The certificate is a key to the company's identity.** Treat it like a production private key.

## Workflow (build)
1. Read the Project Profile. Collect, with the accountant: company CNPJ, tax regime, municipality of the establishment, municipal registration where required, service code, ISS rule. Result: a signed-off `fiscal-config` document (template in `references/fiscal-data.md`).
2. Check the municipality's status on the official NFS-e portal (gov.br/nfse): is it using the national emitter, its own system, or both in transition? Result: a note with date and link in the repo.
3. Decide the integration route with `references/providers-and-routes.md` (API provider vs direct). Recommendation for a small SaaS: API provider. Result: decision recorded with the provider's current pricing page for the user to check.
4. Obtain the certificate path: A1 file (.pfx) uploaded to the provider or stored in a secret manager. Result: certificate expiry date registered and alerted.
5. Create tables `invoices` and `invoice_events` (`references/fiscal-data.md`). Result: migration applied.
6. Implement the issuing worker triggered by `charge.paid` (not by the browser), with idempotency key `invoice:<charge_id>`. Result: replaying the event does not create a second invoice.
7. Implement status handling: provider webhook preferred, polling as fallback with backoff. Result: every invoice reaches a terminal state or an alert.
8. Implement cancellation and substitution flows behind human approval. Result: cannot cancel without a reason and an approver.
9. Store XML and PDF in object storage with the invoice record. Result: download endpoint for staff and for the customer.
10. Run in the provider's homologation (test) environment with the accountant's sample cases. Result: written approval before production.
11. Show the user the production checklist (certificate, series/numbering, tax parameters, webhook URL) and wait for explicit confirmation before the first real invoice.

## Rules

### Choosing the system
1. Check the municipality on the official portal before designing. The national NFS-e (Padrão Nacional) is operated by the national system with the Ambiente de Dados Nacional (ADN). According to the official FAQ, a municipality that has not enabled the national emitters keeps its own system for its taxpayers, while MEI always issues through the national emitter.
2. Treat the date of mandatory sharing as official but verify it: the FAQ states that sharing notes with the ADN became mandatory on 1 January 2026, with suspension of voluntary federal transfers for non-compliant municipalities. A municipality sharing with ADN can still run its own issuing system; the taxpayer-facing path depends on the municipality's configuration.
3. A single taxpayer cannot issue through both the municipal system and the national emitter in the same competence month (FAQ, gradual adoption). Confirm with the city which path applies to your CNPJ.
4. Service codes in the national standard have 6 digits, while LC 116/2003 items have 4 digits (for example 1.05 licensing of software, 1.03 hosting/processing data, 1.07 technical support). The accountant picks the correct national code for your service; never guess.
5. National technical documentation is published by the CGNFS and updated often (new layouts replaced the older ones on 28 Sept 2025; tax-reform fields for IBS/CBS are under "RTC"). Pin the layout version you build against and re-check before each release.

### Provider vs direct integration
6. Default to an **API provider** (Focus NFe, NFE.io, PlugNotas, eNotas) for a SaaS with one or few municipalities: they hide municipal differences, handle signing and retries. Confirm each provider's current support for your municipality and for the national standard in its docs.
7. Choose **direct integration** with the Sefin Nacional API only when you have a strong reason (volume, control, cost). Per the official taxpayer API manual: `POST /nfse` receives the signed DPS XML and answers synchronously with the NFS-e XML or a rejection; `GET /nfse/{chaveAcesso}` queries; `POST /nfse/{chaveAcesso}/eventos` registers events such as cancellation; a restricted-production environment exists for tests. Mutual TLS details, payload encoding and error structure must be read in the current manual (open question here).
8. Never use a provider that asks you to send the certificate password by e-mail or chat. Use their API/portal upload over TLS, or prefer delegating via the mechanism the provider documents.
9. Evaluate: municipality coverage, national standard support, cancellation and substitution endpoints, webhooks, sandbox, XML/PDF retrieval, rate limits, support, lock-in. Keep the integration behind an interface (`issue`, `get`, `cancel`, `substitute`).
10. Do not hardcode prices of providers or fiscal fees. Link the current page.

### Certificate A1 and secrets
11. A1 is a software certificate file (.pfx/.p12) from an ICP-Brasil authority; ICP-Brasil defines a maximum validity per type (confirm the exact period with the issuing authority and record the expiry date). A3 (token/card) cannot be used by unattended servers.
12. Store the .pfx and its password only in a secret manager or encrypted at rest, with access limited to the issuing service; never in the repository, in an environment file committed to git, in logs or in images.
13. Alert at 60, 30 and 7 days before expiry to the owner and the accountant; an expired certificate stops invoicing silently.
14. Use separate certificates or provider accounts for homologation and production. Never test with the real certificate against production.
15. Rotate on renewal: upload the new certificate, issue a test in homologation if possible, then switch; keep the old one until the last in-flight request finishes.
16. Log the certificate fingerprint, never its content or password. Restrict who can download it; record every access.

### Data needed (to confirm with the accountant)
17. Required inputs per company: CNPJ (note the alphanumeric CNPJ format starting in July 2026, see `references/fiscal-data.md`), legal name, tax regime (Simples Nacional, presumed profit...), municipality of establishment, municipal registration (where the city requires it), series and numbering rules, service code (national code and LC 116 item), ISS rate and whether withheld, exemptions, taxation location, service description template.
18. Required inputs per invoice: customer CPF/CNPJ and name, address (when required by the municipality), e-mail, service description, amount, competence date, ISS data. Validate CPF/CNPJ before sending.
19. ISS rates are set by each municipality within the LC 116 limits (the law caps the rate at 5% and sets a floor of 2% with exceptions); the actual rate and any reduction come from the municipality and the accountant.
20. The place where ISS is due can differ from the provider's city for some services (LC 116 art. 3 lists exceptions, and the list has been amended); the accountant must state which applies to your service. Open question for software services.
21. Missing or unapproved fiscal data must stop issuing with a clear error ("fiscal configuration incomplete"); never fall back to defaults.

### Issuing flow
22. Trigger issuing from the payment-confirmed event of `pagamentos-brasil` (or the fiscal event the accountant defines, for example competence month). Never from the browser.
23. Create the `invoices` row first, with a unique key per business event (`charge_id`), state `pending`, then call the provider with an idempotency/reference id equal to that key. Providers such as Focus NFe use a client-supplied reference per issuance.
24. Treat the issue call as asynchronous at the integration level even when the official API is synchronous: persist the request, handle timeouts by querying by reference or DPS id before retrying.
25. Retry only on transport errors and 5xx, with exponential backoff and jitter (default 5 attempts: 30 s, 2 min, 10 min, 1 h, 6 h), then park the invoice as `needs_attention`. Never retry on a business rejection; show the rejection reason to a human.
26. Prefer provider webhooks for status; use polling only as fallback (default every 60 s for the first 10 min, then every 15 min up to 24 h). Focus NFe's docs explicitly recommend webhooks over repeated GET calls because of traffic and rate limits.
27. Mark `authorized` only after the provider or the national system confirms authorization and returns the access key/number; store key, number, verification code, issue date and URLs.
28. Only one non-cancelled invoice may exist per business event: enforce with a unique index on `(charge_id) where status in ('pending','authorized')`.
29. Send the customer their invoice (PDF link or e-mail) after authorization, not before.

### Cancellation and substitution
30. Cancelling and substituting an invoice change a legal document: show the user exactly which invoice, reason and effect, and require explicit confirmation and an approver recorded in `invoice_events` before executing.
31. Cancellation is limited by municipal parameters in the national system: a maximum period (the FAQ says that when the municipality sets none, the ceiling is 730 days), a value limit, and whether notes with taxes already paid can be cancelled. After the period, a fiscal analysis request with the city is needed.
32. Substitution is done by sending a new DPS that references the original's access key plus one of the official reason codes (01 to 05 and 99); the system cancels the original and issues the replacement. A cancelled or blocked invoice cannot be substituted, and the recipient's identification cannot be changed by substitution.
33. A recipient (tomador) rejecting an invoice does not cancel it; the provider must cancel or substitute within the municipal period, or the city can cancel ex officio.
34. Cancelling an invoice may affect IBS/CBS credits of the customer under the reform; ask the accountant before cancelling invoices to companies.
35. When a payment is refunded, do not cancel the invoice automatically: ask the accountant for the rule per case (refund timing, competence month).

### Storage and audit
36. Store the XML exactly as authorized (byte for byte, never re-serialized) and the PDF in object storage with versioning; save SHA-256 and the path in `invoices`.
37. Keep the XML for the retention period stated by the accountant (open question: confirm the legal period for your tax regime); never delete invoices from the database, mark them.
38. Record every call in `invoice_events` (request id, provider, status, message, timestamp) without secrets or full certificate data.
39. Monthly reconciliation: payments that require an invoice vs authorized invoices; list payments without invoice and invoices without payment for the accountant.
40. Personal data in invoices (CPF, address) falls under LGPD: restrict access and include it in the retention policy (see `seguranca-conformidade`).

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

## Anti-patterns
- Hardcoding the ISS rate or service code. Use accountant-approved configuration.
- Issuing from the checkout success page. Issue from the confirmed payment event.
- Retrying a rejected invoice automatically. Show the reason; fix the data.
- Re-serializing the XML before storing. Store the authorized bytes.
- Keeping the certificate in the repo "for now". Use a secret manager.
- Cancelling invoices automatically on refund. Ask the accountant for the rule and require approval.
- Assuming all municipalities work the same. Check the official status per city.

## Handoffs
- `pagamentos-brasil`: provides `charge.paid` events and refund events.
- `whatsapp`: may deliver the invoice link to the customer after authorization.
- `seguranca-conformidade`: certificate storage, access logs, LGPD retention.
- `modelar-banco`: invoice tables and constraints.

## Sources
- [Portal NFS-e (gov.br/nfse)](https://www.gov.br/nfse/pt-br) — official hub for the national standard.
- [NFS-e FAQ v1.4 (gov.br)](https://www.gov.br/nfse/pt-br/perguntas-frequentes/perguntas-frequentes-nfs-e-v1-4-20261118.pdf) — MEI rule, municipal adherence, ADN sharing from 1 Jan 2026, cancellation parameters (730 days), substitution codes and rules.
- [Implementação da NFS-e (ADN)](https://www.gov.br/nfse/pt-br/municipios/como-implementar-a-nfs-e-1/implementacao-da-nfs-e-adn) — municipal adhesion to ADN.
- [Documentação técnica NFS-e](https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica) — documentation sections, drafts note, layouts replaced 28/09/2025.
- [Manual de contribuintes, API do emissor público](https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/documentacao-atual/manual-contribuintes-emissor-publico-api-sistema-nacional-nfs-e-v1-2-out2025.pdf/@@download/file) — POST /nfse, GET endpoints, events.
- [Contábeis: NFS-e nacional obrigatória em 2026](https://www.contabeis.com.br/noticias/71679/nfs-e-nacional-sera-obrigatoria-para-municipios-a-partir-de-2026/) — LC 214/2025 as legal basis (secondary source).
- [LC 116/2003](https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp116.htm) — service list, ISS limits, place of taxation.
- [Receita Federal: CNPJ alfanumérico](https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/perguntas-e-respostas/cnpj/cnpj-alfanumerico.pdf) — format and check digits.
- [ITI glossário](https://www.gov.br/iti/pt-br/centrais-de-conteudo/glossario) — certificate types, maximum validity depends on type.
- [Focus NFe docs](https://doc.focusnfe.com.br/reference/introducao), [NFE.io docs](https://nfe.io/docs/), [PlugNotas docs](https://docs.plugnotas.com.br/) — capabilities.

## Open questions
- Whether your municipality is on the national emitter, its own system or both: check the portal and the city hall.
- Exact legal retention period for the XML and the place-of-taxation rule for your software service: accountant.
- Mutual TLS, payload encoding and error structure of the Sefin Nacional API: read the current manual; the page summary did not cover them.
- eNotas documentation could not be opened (robots restriction); its capabilities are unverified.
- Whether an A1 certificate's usual validity is one year: not confirmed on an official page; check with the authority.
