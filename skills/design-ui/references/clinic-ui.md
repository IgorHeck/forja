# Clinic and healthcare UI considerations

Context: a SaaS for clinics in Brazil, used by reception, clinicians and managers, in pt-BR. These are design considerations, not legal advice; legal and regulatory points are marked and routed to other skills. Items marked "open question" were not confirmed from an authoritative page.

## Safety first: errors are expensive
1. **Identify the patient on every clinical screen:** full name, birth date or age, and one more identifier (record number) in a persistent header. Distinguish similar names (show birth date, mother's name where the workflow has it). A wrong-patient action is the highest-severity UI failure in this domain.
2. **Confirm destructive or irreversible actions** (cancel appointment, discard record, merge patients) with a dialog that names the object ("Cancelar a consulta de Maria Souza, 12/03 às 14:30?") and the consequence; prefer undo over confirm for reversible actions.
3. **Never auto-save over clinical content silently** without showing "salvo às HH:MM"; show unsaved-change guards; keep drafts when the session expires.
4. **Medical records are append-only in spirit:** edits create versions with author and time; the UI shows history instead of overwriting (see `trilha-auditoria`). Retention rules for records are a data and legal matter (`modelar-banco`, `lgpd`).
5. Dates and times: `DD/MM/AAAA` and 24-hour time, explicit time zone when it matters, relative dates ("hoje", "amanhã") only with the absolute date nearby.
6. Units, doses and numbers: show the unit next to the value, never abbreviate dangerously; right-align numeric columns with tabular figures. Prescription or dosing features are regulated: open question, check the applicable CFM and ANVISA rules and any software-as-medical-device implications before building them.

## Users and context
- **Reception:** fast, repetitive, interrupted constantly, often on a phone call. Needs keyboard-first flows, an always-visible search, quick patient lookup (name, CPF, phone), a day agenda with a clear current time line, and resumable forms.
- **Clinicians:** time pressure, high cognitive load, want the relevant history in one glance, structured but flexible notes; dense layouts must still meet contrast and target size; offer a compact density option.
- **Managers:** dashboards, reports, exports; data tables with filters, saved views, CSV or PDF export.
- **Patients (portal or booking page):** many are older or less familiar with technology; large type (16 to 18 px), high contrast, short forms, WhatsApp-style familiarity for confirmations, clear cancel and reschedule paths, plain language without jargon, phone-friendly. Meet WCAG 2.2 AA at minimum (`accessibility-wcag22.md`).
- Shared computers and open reception desks: sessions time out with a warning that lets the user extend (WCAG 2.2.1), lock screens or blur patient data on idle, never leave data on screen after logout.

## Privacy on screen (LGPD context)
- Health data is "sensitive personal data" under the LGPD (Lei 13.709/2018); designing for it means minimising what is shown: mask CPF and phone in lists (show last digits), reveal on demand with an audit log entry, and show only the fields the role needs. Legal basis, consent text and retention belong to `lgpd` and `documentos-legais`; the UI renders them clearly (plain-language consent, separate checkboxes, not pre-ticked).
- No patient data in URLs, page titles, tab titles, analytics events or error toasts; use opaque ids.
- Print and PDF layouts (receipts, atestados, prontuário summaries) are first-class screens: define a print stylesheet, show clinic identity, patient identity, date, professional name and registration number placeholders supplied by the user; never fabricate a registration number or a signature image.
- Screenshots in support tools and session replays must mask patient fields.

## Visual language
- Calm, trustworthy, professional; avoid fear colours as decoration. Many health products default to "medical blue plus green"; treat that as a default, not a decision: choose a palette from the clinic's brand (`logo`) and verify contrast.
- Reserve red for errors and critical alerts, amber for warnings, green for success; never use status colours as brand decoration; always pair with text or icon.
- Avoid medical clichés in imagery (stock stethoscopes, handshakes); use real photos of the clinic provided by the user, or none. Never invent patient testimonials, doctor credentials, counts of patients or accreditation badges.
- Charts and clinical series: labelled axes and units, colour-blind-safe palettes, a table alternative.
- Dark mode useful for dim exam rooms; test contrast separately.

## Flows worth designing deliberately
- Booking: choose service, professional, date and time on one screen with live availability; show the clinic address and prerequisites (fasting, documents) before confirming; confirmation by e-mail or WhatsApp (see `whatsapp`, `emails`); easy reschedule.
- Check-in and waiting room status; agenda with colour plus text for appointment status (agendado, confirmado, chegou, em atendimento, concluido, faltou, cancelado).
- Record view: patient header, timeline, structured sections, attachments (exams) with preview, signed or locked entries.
- Billing: amounts in BRL with two decimals (`Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`), clear difference between private pay and insurance (convenio), receipts (`nota-fiscal`, `pagamentos-brasil`).
- Error and downtime: a clear status message and a safe offline-tolerant path for critical views such as the day agenda (see `mobile-pwa`).

## Open questions (confirm before relying)
- Whether a given feature makes the software a regulated medical device (ANVISA) or needs a certification such as SBIS for electronic records (CFM resolutions apply to electronic medical records): confirm with counsel and the CFM and ANVISA pages.
- Usability-engineering standards for health software (IEC 62366-1) and when they apply.
- eMAG version and mapping to WCAG 2.2 for public-sector clients.
