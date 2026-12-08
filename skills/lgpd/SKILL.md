---
name: lgpd
description: "LGPD (Lei 13.709/2018) engineering: personal and health data, legal basis, inventory, data-subject rights, retention. Triggers: LGPD, dados pessoais, consentimento, privacidade, titular."
license: MIT
metadata:
  department: seguranca-conformidade
  argument-hint: "[review|plan] <system, repository path or feature>"
  forja-version: "0.3.0"
---

# LGPD: privacy and data protection engineering

This department makes a system process personal data in a way that can be defended under the LGPD (Lei 13.709/2018): every piece of personal data has a purpose, a legal basis, an owner, a retention period and a way to be found, exported and deleted. The outcome it guarantees is that the team can answer, with evidence, "what data do we hold, why, for how long, who sees it, and what do we do if it leaks".

> **Engineering guidance, not legal advice.** This skill turns the law into engineering requirements. Legal conclusions (which base applies, retention periods, whether a RIPD is mandatory, contract wording) must be validated by a lawyer or the DPO (encarregado) before the product goes live. Anything marked **OPEN QUESTION** could not be confirmed in an official source and must be treated as undecided, never as a rule.

## When to use
- Designing or reviewing a system that stores personal data of people in Brazil (patients, customers, employees, leads).
- Writing the data inventory, the data subject request flow, retention jobs, consent capture, the incident response plan or the RIPD.
- Choosing a legal basis for a feature (marketing, analytics, scheduling reminders, sharing with labs or insurers).
- Onboarding a vendor (cloud, e-mail, WhatsApp API, analytics) or sending data outside Brazil.

**Not for:** audit log storage and queries (`trilha-auditoria`); drafting Terms, Privacy Policy, DPA, cookie banner text (`documentos-legais`); encryption, secrets, authN/authZ implementation (`seguranca`, `auth`); backups and restore (`backup-recuperacao`).

## Modes
- **build** — produces the data inventory (RoPA), legal-basis map, DSR (data subject request) endpoints and workflow, consent log, retention and deletion jobs, incident runbook and RIPD draft, plus code and migrations for them.
- **review** — audits LGPD engineering controls in an existing system; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of privacy for a new project; output follows the Department Plan in the same contract

If invoked without a mode, infer it (existing code + "check" = review; "what do I need" = plan; otherwise build). Read the Project Profile first and do not re-ask what it answers.

## Core principles
1. **Purpose first (art. 6, I-III).** Collect only what a stated, specific purpose needs; if a field has no purpose, remove the field.
2. **Every processing has a legal basis (arts. 7 and 11).** Consent is one basis of ten, not the default; for a clinic most processing rests on health care, contract, legal obligation or rights in proceedings.
3. **Health data is sensitive (art. 5, II; art. 11).** It gets stricter bases, tighter access and a presumption that a RIPD is needed.
4. **Accountability (art. 6, X).** Being compliant is not enough; the system must produce proof (inventory, logs, consent records, decisions).
5. **Security from design (art. 46).** Controls start at modelling time, not after launch.
6. **Rights must be operable.** A right the team cannot fulfil within the deadline in practice is a violation waiting for a complaint.

## Workflow (build)
1. **Profile and role.** Decide for each data flow whether the company is controller or operator (art. 5, VI-VII). For a clinic SaaS: the clinic is usually the controller of patient data and the SaaS vendor the operator; the vendor is controller of its own customer-account, billing and website data. Record the decision in `docs/privacy/roles.md`. Result: a table flow / role / who decides purposes.
2. **Inventory.** Build the data inventory (template in `references/inventory-and-dsr.md`): one row per data category per system with purpose, legal basis, sensitivity, source, recipients, storage location, retention, deletion method. Result: `docs/privacy/inventory.md` or a table in the database, reviewed by the DPO.
3. **Legal basis map.** Assign one basis per purpose (not per table). Use art. 11 for health data. Result: every inventory row has a basis and a note on why; rows with consent have a consent log (step 5).
4. **Minimise by design.** Review each form and API payload against the inventory; remove, mask or derive. Result: no field without an inventory row.
5. **Consent log (only where consent is the basis).** Implement the `consent_records` table (reference file): subject, purpose, text version, timestamp, channel, evidence, revocation timestamp. Result: revoking consent stops the processing and is as easy as giving it (revocation is an art. 18 right; confirm the exact rule with the lawyer).
6. **Data subject rights.** Implement the DSR workflow for art. 18 rights (reference file): intake, identity check, ticket with deadline, export, correction, deletion/anonymisation with legal-retention exceptions, notify recipients, close with evidence. Result: every right has an owner, an endpoint or procedure, and a clock.
7. **Retention and deletion.** Define a period and trigger per inventory row; implement scheduled jobs (soft block, then purge, then backup expiry). Result: dry-run report of what would be deleted, confirmed by the user before the first real run.
8. **Vendors and transfers.** List operators and sub-processors; check where data is stored; choose the art. 33 mechanism for any transfer outside Brazil. Result: vendor register with contract status.
9. **Encarregado and governance.** Designate, publish contact, route DSR and ANPD contacts. Result: public page, internal formal designation.
10. **RIPD.** Draft for high-risk processing (health data at scale). Result: RIPD v1 signed off by the DPO, reviewed on material change.
11. **Incident plan.** Write and rehearse the incident runbook with the 3-business-day clock. Result: tabletop exercise logged.

## Rules

### Legal bases and sensitive data
1. Always record one legal basis per purpose, chosen from art. 7 (common data) or art. 11 (sensitive data such as health, biometrics, genetic data).
2. For health data, prefer the art. 11 bases tied to health care by health professionals/services, legal or regulatory obligation, or exercising rights in proceedings; use specific, highlighted consent for anything outside care (marketing, research, sharing with third parties).
3. Never use patient health data for advertising, profiling for sale, or sharing to gain economic advantage; art. 11, §4 forbids communicating or sharing health data between controllers for economic advantage, with listed exceptions (health care services, portability requested by the subject, financial and administrative transactions in the care context). Have the lawyer approve any exception before building it.
4. Never condition care on consent for unrelated purposes (marketing, analytics); keep such consents separate and optional.
5. Document legitimate interest (art. 7, IX) with a written balancing test; art. 11 does not list it among the bases for sensitive data, so do not rely on it for health data.
6. Treat data of children and adolescents under art. 14: processing in their best interest, specific and highlighted consent from at least one parent or guardian where consent is the basis, reasonable verification effort, plain-language information. Whether other bases (for example art. 11 health care) can be used for children's data is an **OPEN QUESTION** for the lawyer.
7. Check whether Lei 15.211/2025 (ECA Digital, in force since 17 March 2026 per the Planalto text) applies: it covers IT products and services aimed at minors or likely to be accessed by them. A clinic scheduling app used by parents is an **OPEN QUESTION**; get a legal opinion.

### Inventory and minimisation
1. Keep the inventory in version control or a table, one owner per row, reviewed at least every 6 months and on every new feature that adds a field.
2. Mark every column holding personal data in the schema (comment or tag such as `pii: common | sensitive`), so tooling can list them.
3. Collect the minimum: do not require CPF, full address or photo to book an appointment unless a purpose needs it (art. 6, III).
4. Never put personal data in URLs, log lines, analytics events, error trackers or test fixtures; use opaque ids.
5. Use separate environments with synthetic data; never copy production patient data to staging.

### Data subject rights (art. 18)
1. Provide a channel (form plus e-mail) for these rights: confirmation of processing, access, correction, anonymisation/blocking/deletion of unnecessary or unlawful data, portability, deletion of consent-based data, information on sharing, information on consequences of refusing consent, revocation of consent.
2. Verify identity before disclosing anything (logged-in session plus a second factor, or document check by staff); a DSR endpoint must not become a data leak.
3. Answer the simplified confirmation or access immediately and the full declaration within 15 days of the request (art. 19). Track each request with a due date and escalate at 70 % of the time.
4. Free of charge (art. 18): do not bill for requests.
5. On correction or deletion, notify every recipient the data was shared with (art. 18), including operators; keep the proof.
6. Deletion requests on medical records must check legal retention first: records may have to be kept for the retention period (art. 16, I; Lei 13.787/2018 art. 6 sets 20 years from the last entry for prontuários). Answer with the legal reason and block use beyond that duty. CFM Resolução 1.821/2007 (art. 7) speaks of permanent keeping for electronically archived records, which may conflict with the 20-year minimum; the retention period the product applies is an **OPEN QUESTION** for the lawyer (see `trilha-auditoria`).
7. Export in a structured, machine-readable format (JSON or CSV plus a readable PDF/HTML) for portability and access.
8. Exercise of rights by a patient on a record belongs to the clinic (controller); the SaaS vendor, as operator, forwards requests to the clinic within 2 business days (design default, not a legal number) and supplies tooling.

### Consent
1. Store each consent as an immutable event: subject id, purpose, exact text version, timestamp (UTC), channel, IP/user agent or signature, and a revocation event when withdrawn.
2. Never pre-tick boxes, bundle purposes, or hide consent inside Terms of Use; consent is void if information was misleading or unclear (art. 9).
3. When purpose changes, inform the subject beforehand (art. 9) and ask again if consent was the basis.

### Retention and deletion
1. Define retention per inventory row as "period + trigger + legal reference"; if the reference is unconfirmed, mark it OPEN QUESTION and do not delete.
2. Processing ends when purpose is reached, data stops being needed, consent is revoked or ANPD orders it (art. 15); then delete unless art. 16 allows keeping (legal duty, research with anonymisation, transfer, exclusive controller use if anonymised).
3. Prefer anonymisation that cannot be reversed for analytics; pseudonymised data is still personal data.
4. Deletion jobs must be idempotent, logged in the audit trail (without the deleted content), and cover derived copies: search indexes, caches, exports, backups (expire by rotation; document it).
5. Never run a purge in production without a dry-run report shown to the user and explicit confirmation.

### Transfers, vendors, roles
1. Treat any storage, support access or processing outside Brazil as an international transfer (arts. 33-36); document the mechanism: adequacy decision, standard contractual clauses, specific clauses, binding corporate rules, or specific consent.
2. Use the ANPD standard clauses unchanged when relying on them (Resolução CD/ANPD 19/2024); the adaptation period for existing contracts is reported to have ended on 23 Aug 2025 (secondary source, verify).
3. Prefer Brazilian regions for health data; if a vendor stores abroad, record it in the vendor register and the privacy policy.
4. Operators must act only on the controller's documented instructions (art. 39); put this and the incident duties in a DPA (`documentos-legais`).
5. Keep a register of processing operations (art. 37).

### Encarregado (DPO)
1. Designate an encarregado by written, dated, signed act, and publish identity and contact prominently on the website (Resolução CD/ANPD 18/2024, arts. 3, 8, 9).
2. Avoid conflicts of interest: the DPO should not decide the purposes and means of processing on strategic matters (Res. 18/2024, arts. 18-21).
3. Small-scale agents may be exempt from appointing one but must keep a contact channel (Res. CD/ANPD 2/2022, art. 11). Whether a clinic SaaS handling health data qualifies as small-scale is an **OPEN QUESTION**: sensitive data at scale is a high-risk criterion (Res. 2/2022, art. 4). Default: appoint.

### RIPD
1. Prepare a RIPD before launching high-risk processing; sensitive health data at scale is a high-risk criterion in Res. CD/ANPD 2/2022, art. 4. Minimum content from art. 38: data types, collection and security methodology, analysis of safeguards and risk mitigation; the ANPD page also recommends legal basis per purpose, risks and approvals.
2. Keep it internal; submit to ANPD only if requested; review when processing, risks or guidance change.

### Security incidents
1. Keep an incident register for every incident, including ones not reported, for at least 5 years (Resolução CD/ANPD 15/2024, art. 10).
2. Notify ANPD and affected subjects within 3 business days after the controller learns the incident affected personal data, when it may cause relevant risk or damage (arts. 4-6, 9); a specific law with another deadline prevails; small-scale agents get double time (art. 6, §8). Complementary information may follow within 20 business days (art. 6, §3). Confirm current rules at gov.br/anpd before each use.
3. Relevant risk needs significant effect on rights plus at least one of: sensitive data, children/adolescents/older adults, financial data, authentication data, data under secrecy, large scale (art. 5). Health data qualifies.
4. Notice to ANPD contains the items of art. 6, §2 (data categories, number of subjects, measures, risks, reasons for delay, mitigation, dates, DPO contact, controller/operator identity, description). Notice to subjects is in plain language and direct where possible, or published for at least 3 months (art. 9).
5. Operators must tell the controller without delay; set a contract target (design default 24 hours) because the controller's clock is short.
6. Never decide alone that an incident is "not relevant": the DPO and a lawyer sign off, and the reasoning is recorded.

## Review and plan modes
In **review** or **plan** mode, read `references/revisao-e-plano.md` (checklist with severities and the deliverables per phase). Do not load it for build work.

## Anti-patterns
- "Consent for everything" with a single checkbox; use the proper basis per purpose and keep consent for optional uses.
- Copying a GDPR template; the LGPD has different bases, deadlines and the ANPD regulations above.
- Deleting medical records on request without checking retention; check art. 16 and Lei 13.787 first and answer with the reason.
- Sending patient data to analytics or ad pixels; remove them from authenticated areas.
- Treating pseudonymised data as anonymous.
- Dumping production to staging for "realistic tests"; use synthetic data.
- Naming a DPO with no authority or with a conflict of interest (for example the CTO who decides purposes).

## Handoffs
- `trilha-auditoria`: access, change and deletion events for sensitive records; DSR actions are logged there.
- `documentos-legais`: Privacy Policy with art. 9 content, DPA, cookie notice; this skill supplies the facts (purposes, recipients, retention).
- `seguranca` / `auth`: access control, encryption, session policy.
- `modelar-banco`: PII tagging, soft delete, retention columns, partitioning by tenant.
- `backup-recuperacao` and `incidentes`: regions, backup retention, incident on-call.
- `diretor`: merges the plan or review report.

## Sources
Listed in `references/fontes.md` (for maintainers).
