# Document outlines (drafts for lawyer review)

Read when: you are drafting a specific document. Every outline starts with the banner `DRAFT FOR LAWYER REVIEW - not legal advice` and ends with "Open questions for the lawyer". Clause text is for the lawyer to write or approve; the outlines say what must be covered and from which fact.

## Document set
| Document | Audience | Who accepts | Where shown |
| --- | --- | --- | --- |
| Terms of Use (patient/end user) | B2C | patient or user on signup | signup, footer |
| Privacy Policy | B2C and B2B | everyone (informational, with acknowledgement) | footer, signup, app settings |
| Cookie notice + banner | visitors/users | choice per category | first visit, footer link |
| SaaS subscription contract | B2B (clinic) | clinic legal representative | checkout or signed |
| DPA (operator terms) | B2B | clinic | annex of the contract |
| SLA | B2B | clinic | annex or page |
| Acceptable use policy | B2B and B2C | users | footer, terms reference |

## Privacy Policy outline (LGPD art. 9)
1. Who we are: controller identity, CNPJ, address, contact; encarregado name and channel.
2. Roles: when we are controller and when operator (clinic data).
3. Data we process: categories table (from inventory), sources, sensitive data flag.
4. Purposes and legal bases per purpose (art. 7 / art. 11).
5. How long we keep data (form and duration), with legal references or OPEN QUESTION.
6. Sharing: recipients and purpose (vendors, labs, payment processors), no sale of health data.
7. International transfers and the mechanism used.
8. Security measures (high-level, truthful).
9. Your rights (art. 18 list) and how to exercise them, deadlines.
10. Children and adolescents.
11. Cookies (link to cookie notice).
12. Changes to this policy and how you will be told; version and date.
13. Contact and complaint channel (ANPD).

## Terms of Use outline
Definitions; acceptance; account and credentials; permitted use; acceptable use (link); user content and clinical data responsibility; fees (if B2C); availability; intellectual property; suspension and termination; data on termination (export and deletion); liability limits [LAWYER] (highlighted); changes; governing law and forum [FORO]; contact. Highlight every clause limiting rights.

## Cookie notice outline
Table of cookies (name, purpose, category, provider, duration, first/third party); how to change choices; effects of refusing; contact; version. Banner spec: categories off by default, reject-non-essential on first layer, manage link persistent, record choice with version and timestamp.

## SaaS contract + DPA outline
Parties and roles; service description and plans; fees and payment; term and renewal; support; SLA reference; customer duties (legal basis, informing patients, user access control); vendor duties; confidentiality; data protection annex (DPA); security annex; sub-processors; international transfer; incidents; audit; termination and data return; liability [LAWYER]; governing law [FORO]; signature method [OPEN QUESTION].
DPA annex: subject and duration; data categories and subjects; instructions; staff confidentiality; security measures; sub-processor list and change notice; transfers; assistance (rights, RIPD, incidents); incident notice time; deletion/return; evidence and audits.

## SLA outline
Scope; availability target `[X %]` with formula (monthly uptime = (total minutes - downtime) / total minutes); exclusions; maintenance windows; support channels and hours; severity table with response and resolution targets; RPO/RTO; credits; reporting; exclusions of liability [LAWYER].

## Acceptable use outline
Prohibited conduct list; data protection duties of customers (only lawful data, authorised users, no sharing of credentials); security testing rules; enforcement steps; reporting abuse.

## Tables (PostgreSQL)
```sql
CREATE TABLE legal_document (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_key text NOT NULL, version text NOT NULL, locale text NOT NULL DEFAULT 'pt-BR',
  content_md text NOT NULL, content_sha256 text NOT NULL,
  status text NOT NULL CHECK (status IN ('draft','approved','published','retired')),
  effective_at timestamptz, approved_by text, approved_at timestamptz,
  summary_of_changes text,
  UNIQUE (document_key, version, locale)
);
CREATE TABLE legal_acceptance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid, user_id uuid NOT NULL,
  document_id uuid NOT NULL REFERENCES legal_document(id),
  content_sha256 text NOT NULL,
  accepted_at timestamptz NOT NULL DEFAULT now(),
  method text NOT NULL, ip inet, user_agent text
);
-- legal_acceptance: INSERT only; revoke UPDATE/DELETE from the app role.
-- legal_document: block UPDATE of content when status is published (trigger).
```
