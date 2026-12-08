---
name: documentos-legais
description: Produce DRAFT legal documents for a Brazilian SaaS, always marked for lawyer review - Terms of Use, Privacy Policy covering LGPD art. 9 information, cookie notice and consent banner, SaaS contract with Data Processing Agreement (operator terms), SLA, acceptable use policy - plus the engineering around them - document versioning, recording user acceptance with version and timestamp, change notification, links in app and footer. Never legal advice; requires explicit confirmation before publishing. Triggers - termos de uso, política de privacidade, política de cookies, banner de cookies, contrato SaaS, DPA, acordo de tratamento de dados, SLA, política de uso aceitável, aceite dos termos, versionar termos, legal documents, terms of service, privacy policy draft. Not for - the privacy program itself (lgpd), audit logs (trilha-auditoria).
license: MIT
metadata:
  department: seguranca-conformidade
  argument-hint: "[review|plan] <product, repository path or document name>"
  forja-version: "0.1.0"
---

# Legal documents: drafts, versions and proof of acceptance

This department prepares first drafts of the documents a Brazilian SaaS needs and builds the machinery around them: versioned storage, acceptance records, change notices and the places in the product where the documents must be reachable. The outcome it guarantees is that a lawyer receives a complete, consistent draft built from the system's real facts, and that the product can later prove which version each user or clinic accepted and when.

> **Engineering guidance, not legal advice.** Every document produced by this skill is a **DRAFT FOR LAWYER REVIEW**. It must carry that mark in its header, must not be published, sent to customers or used in a contract without a lawyer's review, and the skill must ask the user for explicit confirmation before anything is published or made visible to end users. Facts that could not be confirmed in an official source are written as **OPEN QUESTION** items inside the draft, never as clauses.

## When to use
- Creating Terms of Use, Privacy Policy, cookie notice, SaaS subscription contract, DPA, SLA or acceptable use policy for a product.
- Building the acceptance flow, document version table, change notification or footer links.
- Reviewing whether existing documents match what the system really does.

**Not for:** deciding legal bases, retention, DSR process (`lgpd`); audit trail of acceptance beyond the acceptance table (`trilha-auditoria`); electronic signature of contracts outside click-through acceptance (open question; not researched here).

## Modes
- **build** — produces draft documents (Markdown, with a DRAFT banner and a list of open questions), the version and acceptance tables, the acceptance UI/API, change notice flow and footer links
- **review** — audits existing documents and their implementation; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of legal documentation for a new project; output follows the Department Plan in the same contract

If invoked without a mode, infer it. Read the Project Profile first and do not ask what it answers.

## Core principles
1. **Documents describe the real system.** A privacy policy that says something the code does not do is a liability; derive content from the `lgpd` inventory, not from a template alone.
2. **Draft, never final.** The skill drafts; the lawyer decides; the user confirms publication.
3. **Plain language.** Brazilian law demands clear information and punishes obscure contract terms (see Rules); write short sentences and highlight limiting clauses.
4. **Every document is versioned and every acceptance is provable.** Version, hash, effective date, who accepted, when, how.
5. **Separate what must be separate.** Consent for optional processing is not bundled into the Terms (Marco Civil art. 7, IX requires express consent presented apart from other clauses).
6. **Two audiences.** B2B (the clinic as customer and controller) and B2C (the patient as data subject) need different documents; do not mix them.

## Workflow (build)
1. **Collect facts.** Gather from the repo and `lgpd` inventory: company data (name, CNPJ, address, contact), roles (controller/operator per flow), data categories, purposes, bases, recipients, vendors and regions, retention, DPO contact, cookies and trackers, pricing, support hours, uptime numbers. Result: `docs/legal/facts.md`. Missing facts become open questions, not guesses.
2. **Choose the document set** (table in `references/document-outlines.md`) for B2B and B2C. Result: list with audience, owner, publication place.
3. **Draft each document** from the outlines, with a header block `DRAFT FOR LAWYER REVIEW - not legal advice - generated <date>` and a final section "Open questions for the lawyer". Result: `docs/legal/drafts/<doc>.<lang>.md`.
4. **Cross-check** each draft against the facts (privacy policy vs inventory, DPA vs vendor list, cookie notice vs real cookies). Result: consistency table with mismatches fixed or listed.
5. **Build versioning and acceptance** (rules below). Result: migrations, endpoints, tests.
6. **Wire the documents into the product**: signup, first login after a new version, footer, settings page, cookie banner, e-mail footers. Result: screenshots or route list.
7. **Hand to the lawyer; wait.** Result: a review request with the draft, facts, open questions. Do not proceed to publication.
8. **Publish only after explicit user confirmation** that the lawyer approved: show the exact text and effective date, then publish. Result: version row with `approved_by`, `approved_at`.

## Rules

### Drafting and content
1. Always put a DRAFT banner at the top of every generated document and in the database field `status = 'draft'`; the publish step is the only way to change it.
2. Always write for Brazil: Portuguese (pt-BR) as the legal text, jurisdiction and applicable law left as bracketed placeholders `[FORO]` for the lawyer to decide.
3. Never invent company data, prices, deadlines, liability caps or penalties; use `[PLACEHOLDER: description]`.
4. Never copy another company's documents; draft from the outlines and the real facts.
5. Privacy Policy must provide, in clear language, the information LGPD art. 9 lists: specific purpose, form and duration of processing, controller identity and contact, shared use and its purpose, responsibilities of the agents who process, and the subject's rights (art. 18). Add: categories of data, legal basis per purpose, recipients, international transfers, retention, security measures at a high level, encarregado contact (published per LGPD art. 41 and Res. CD/ANPD 18/2024), how to exercise rights, cookie reference, date and version, children's data statement.
6. Terms of Use must be clear and the clauses that limit the user's rights highlighted; under the Consumer Defence Code (Lei 8.078/1990) a contract does not bind a consumer who had no chance to read it or whose wording is hard to follow (art. 46), unclear terms are read in the consumer's favour (art. 47), some clauses are void (art. 51) and limiting clauses in adhesion contracts must be highlighted, with readable type (art. 54). Whether CDC applies to a B2B clinic customer is an **OPEN QUESTION**; apply it as a quality bar for B2C (patient-facing) documents.
7. For any document accepted online, reflect Marco Civil art. 7: clear information on collection, use, storage and protection of data and on how access logs are protected, express consent presented apart from other clauses, and public, clear usage policies of the provider.
8. Never promise absolute security, 100 % uptime or "compliance guaranteed". Describe measures and commitments that are true and measurable.
9. Health data: state that it is sensitive data processed for health care by the clinic (controller); the SaaS acts as operator following the clinic's instructions (LGPD art. 39). Do not claim the SaaS may use patient data for its own analytics, advertising or product improvement unless the lawyer approves an explicit basis; art. 11, §4 restricts sharing health data for economic advantage.

### Format and delivery
1. Write drafts in Markdown with numbered clauses so the lawyer can comment by number, and export PDF only after approval.
2. Keep a `docs/legal/CHANGELOG.md` listing each version, date, author of the draft, lawyer who approved and summary of changes.
3. List every placeholder in a closing table (placeholder, who must answer, status); the document cannot be published while placeholders remain.
4. Show the user the exact text and effective date and ask for explicit confirmation before publishing, replacing a published version or sending a change notice.

### Cookie notice and banner
1. Inventory real cookies and trackers (name, purpose, category, provider, duration, first/third party) by scanning the site and the app; the notice lists exactly those.
2. Categories: strictly necessary (no consent), preferences, analytics, marketing. Everything not strictly necessary is off until the user opts in, per category.
3. The banner offers a first-layer "reject non-essential" action as visible as "accept"; no pre-ticked boxes; a link to manage choices at any time; and the choice is stored with version and timestamp. These points follow the ANPD's 2022 recommendations to the Gov.br portal (single "accept", vague policy and missing reject option were criticised) and its cookie guide; read the ANPD guide itself before finalising, because this skill did not read its full text (**OPEN QUESTION**: confirm banner design with the lawyer).
4. Do not load analytics or ad scripts inside the authenticated clinical area; prefer no third-party trackers at all there.

### DPA / operator terms (SaaS contract with the clinic)
1. Use the roles from `lgpd`: clinic = controller, vendor = operator, for patient data; vendor = controller for its own account and billing data. State this in the contract.
2. Include: subject matter, categories of data and subjects, purposes limited to the controller's documented instructions (art. 39), duration and return/deletion at the end, confidentiality of staff, security measures (annex), sub-processor list and notice of changes, international transfer mechanism (arts. 33-36; ANPD standard clauses must be adopted as published when relied upon), assistance with data subject requests (art. 18), assistance with RIPD and incident handling, incident notice to the controller within a stated time (design default 24 hours, because the controller's own ANPD notice clock is 3 business days under Res. CD/ANPD 15/2024), audit and information rights, liability allocation `[LAWYER]`, governing law `[FORO]`.
3. Add an annex for the technical and organisational measures that matches the real system (encryption, access control, audit trail, backups, hosting region); do not list measures that do not exist.
4. The controller remains responsible for the legal basis and for informing patients; the contract must say who publishes what.

### SLA and acceptable use
1. SLA: define availability target as a number with measurement method and exclusions (planned maintenance windows, force majeure), support hours and response targets per severity, RPO/RTO from `infra-como-codigo`, credit mechanism, reporting. Use `[PLACEHOLDER]` for numbers the business has not decided; never invent them.
2. Acceptable use: prohibited content and conduct (unauthorised access, resale, scraping, uploading data without legal basis, misuse of patient data), consequences (warning, suspension), notice and appeal path.
3. Legal rules specific to SLAs were not researched; treat all SLA remedies as commercial terms for the lawyer (**OPEN QUESTION**).

### Versioning and acceptance
1. Store each document as immutable versions: `document_key` (terms, privacy, cookies, dpa, sla, aup), `version` (semver or date), `locale`, `content_md`, `content_sha256`, `effective_at`, `status` (draft, approved, published, retired), `approved_by`, `approved_at`, `summary_of_changes`. Never edit a published version; publish a new one.
2. Record acceptance as an append-only row: `subject_id` (user and, for B2B, the signing representative and organisation), `tenant_id`, `document_key`, `version`, `content_sha256`, `accepted_at` (UTC), `method` (checkbox at signup, click-through, e-signature reference), IP, user agent, locale. Keep it as long as the contract plus the limitation periods the lawyer states (**OPEN QUESTION**).
3. Require acceptance on signup and on first login after a new material version; block use of the product (not DSR or account export) until accepted, except for read-only access to the user's own data.
4. For material changes, notify users in advance in the app and by e-mail with a summary of changes, the effective date (default 30 days for material changes; confirm with the lawyer) and a link to both versions with a diff. Changes of purpose of data processing must be informed in advance (LGPD art. 9) and re-consent obtained when consent is the basis.
5. Keep non-material edits (typos) as patch versions without re-acceptance; the lawyer decides what is material.
6. Show the documents at: signup form (link and checkbox, unchecked), site and app footer on every page (Termos de Uso, Política de Privacidade, Política de Cookies, contact of the Encarregado), settings page (history of accepted versions), checkout/contract screen, and e-mail footers. Links must work without login.
7. Offer a download (PDF or print view) of each version and an archive of past versions.
8. Consent for optional purposes (marketing, research) is a separate toggle recorded in `consent_records` (`lgpd`), never part of the Terms checkbox.

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Privacy Policy exists and is reachable without login | Open footer link logged out | critical |
| 2 | Privacy Policy covers the art. 9 items (purpose, form/duration, controller, sharing, agents' duties, rights) | Compare with checklist in references | high |
| 3 | Policy matches reality (data, vendors, retention, regions) | Compare with inventory and code | high |
| 4 | Encarregado identity and contact are published | Footer/policy page | high |
| 5 | Terms of Use exist; limiting clauses highlighted | Read document and UI | medium |
| 6 | Documents are versioned and immutable once published | Schema/migrations, update permissions | high |
| 7 | Acceptance stored with version, hash, timestamp, IP, user agent | Table schema and a sample row | high |
| 8 | Acceptance required again after material change | Read login middleware | medium |
| 9 | Change notification process exists with lead time | Code/job, e-mail template | medium |
| 10 | Cookie banner offers reject-all as easily as accept-all | Open site in a clean browser | high |
| 11 | Non-essential cookies load only after opt-in | Network tab before choice | high |
| 12 | Cookie notice lists the actual cookies | Compare with scan | medium |
| 13 | Consent for optional uses is separate from Terms | Signup form | high |
| 14 | DPA exists for clinic customers; matches vendors and measures | Contract templates | high |
| 15 | Sub-processor list published and updated | Page/annex | medium |
| 16 | SLA numbers measurable and monitored | Docs vs monitoring | medium |
| 17 | Drafts carry DRAFT banner and open questions until approved | Document headers, status field | high |
| 18 | No unapproved document is visible to end users | Routes, feature flags | critical |
| 19 | Footer links on every page including app and e-mails | Click-through, templates | low |
| 20 | Documents available in Portuguese | Locale files | medium |

## Plan: what this department delivers
- **foundation:** facts file, document set decision (B2B vs B2C), drafts of Privacy Policy and Terms, cookie inventory, `legal_document` and `legal_acceptance` tables, publication gate (draft -> lawyer -> confirmation).
- **mvp:** lawyer-approved Terms, Privacy Policy, cookie banner, SaaS contract with DPA and security annex, SLA and AUP drafts, signup acceptance, footer links, encarregado page.
- **growth:** change-notice flow with diffs, acceptance history screen, sub-processor notification, localisation (English), periodic review (every 6 months and on any new feature or vendor), contract management for enterprise customers.

Decisions the user usually has to make: which entity contracts (CNPJ and address); self-serve click-through vs signed contract for clinics; lead time for changes; governing law and forum; liability cap; availability target; whether to publish the sub-processor list on the site; whether the lawyer is internal or external and how long reviews take (plan for it in the schedule).
Dependencies: `lgpd` (facts, bases, retention, DPO), `trilha-auditoria` (acceptance events), `infra-como-codigo` (SLA numbers, regions), `definir-mvp` (pricing, plans).

## Anti-patterns
- Copy-pasting a template and publishing it; draft from facts and send to the lawyer.
- A single checkbox "I accept the Terms and consent to marketing and data sharing"; separate them.
- Overwriting the Terms in place; publish a new version and keep the old one.
- Storing acceptance as a boolean on the user row; store version, hash and timestamp.
- Cookie banner with only "Accept"; add reject and manage options.
- Claiming ISO, SBIS or LGPD "certification" the company does not have.
- Burying the encarregado contact; publish it in the footer and privacy page.

## Handoffs
- `lgpd`: source of bases, retention, vendors, DSR process and DPO contact; receives open legal questions.
- `trilha-auditoria`: acceptance and publication events.
- `infra-como-codigo`: SLA targets, hosting regions, backup description for the security annex.
- `definir-mvp`: pricing and plan terms.
- frontend-design department skills: acceptance modals, banner and footer implementation.

## Sources
- [Lei 13.709/2018 (LGPD)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm) — art. 9 information, art. 11 sensitive data, arts. 33-36 transfer, art. 37, 39, 41.
- [Lei 12.965/2014 (Marco Civil da Internet)](https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2014/lei/l12965.htm) — art. 7 (clear information, separate express consent, public policies).
- [Lei 8.078/1990 (Código de Defesa do Consumidor)](https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm) — arts. 6, 46, 47, 51, 54 on clear and non-abusive contract terms.
- [ANPD letter on cookies to the Gov.br portal, 2022](https://www.gov.br/anpd/pt-br/assuntos/noticias/sei_pr-3368186-oficio.pdf) — recommendations on reject option, default-off consent-based cookies, per-category consent.
- [ANPD - Guia Orientativo Cookies e Proteção de Dados Pessoais](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-orientativo-cookies-e-protecao-de-dados-pessoais.pdf) — existence confirmed; full text not read.
- [ANPD - International Data Transfer](https://www.gov.br/anpd/pt-br/assuntos/assuntos-internacionais/transferencia-internacional-de-dados/international-affairs) — standard contractual clauses (Res. CD/ANPD 19/2024).
- [ANPD - Comunicação de Incidente de Segurança](https://www.gov.br/anpd/pt-br/canais_atendimento/agente-de-tratamento/comunicado-de-incidente-de-seguranca-cis) — 3-business-day deadline used in DPA incident clause.
- [Resolução CD/ANPD 18/2024 (copy hosted by TJBA)](https://www.tjba.jus.br/extrajudicial/wp-content/uploads/2024/08/RESOLUCAO-ANPD-No-18-Encarregado-de-Dados.pdf) — publication of the encarregado's identity and contact.
