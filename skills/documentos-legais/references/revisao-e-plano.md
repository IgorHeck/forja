# Legal documents: drafts, versions and proof of acceptance — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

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
