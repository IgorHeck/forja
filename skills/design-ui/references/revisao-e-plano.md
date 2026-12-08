# UI Design and Front-End Quality — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | All colours and fonts come from tokens; no literals in components | Grep for hex, `rgb(`, `font-family` outside the token file | medium |
| 2 | Text contrast meets 4.5:1 (3:1 large) and UI component contrast 3:1 | Compute token pairs; axe or Lighthouse on key screens | high |
| 3 | Visible `:focus-visible` on every interactive element; not hidden by sticky UI | Tab through each screen; grep `outline: none` | high |
| 4 | Everything works by keyboard with a logical order and no traps | Keyboard-only walkthrough | high |
| 5 | `prefers-reduced-motion` handled; no `transition: all`; no layout-property animation | Grep CSS and TSX; toggle OS setting | medium |
| 6 | Touch and pointer targets at least 24 px (44 px on touch); no drag-only actions | Inspect computed sizes; read interaction code | medium |
| 7 | Forms: labels, field-level errors, summary, preserved input, `autocomplete`, `lang="pt-BR"` | Read form components; submit invalid data | high |
| 8 | No invented proof, credentials, statistics or fake logos | Read copy and data on public pages | critical for a clinic claiming credentials, otherwise high |
| 9 | All states exist: loading, empty, error, success, disabled | Run the screen in each state | medium |
| 10 | No horizontal scroll at 320 px; layout reflows; text zoom 200 percent works | Resize and zoom in a browser | high |
| 11 | Hierarchy: one primary action, clear reading order, passes squint test | Screenshot, blur | medium |
| 12 | No generic-AI tells (gradient text, nested cards, glyph icons, eyebrows everywhere, identical card grids) | Compare against `references/floor.md` section B | low |
| 13 | `DESIGN.md` exists, matches the code, lists known gaps | Compare file with tokens | medium |
| 14 | Dark mode (if offered) has its own verified palette | Toggle and check contrast | medium |
| 15 | Copy: actions named, errors actionable, terms consistent, pt-BR | Read all strings in one flow | medium |
| 16 | Sensitive data masked by default in lists; no patient data in URLs or titles | Inspect list views and routes | critical |
| 17 | Destructive actions name the object and consequence, or offer undo | Trigger each destructive action | high |
| 18 | Print and PDF views defined for documents that get printed | Print preview | low |
| 19 | Images have dimensions, alt text and sensible loading; fonts self-hosted | Inspect markup and network | low |
| 20 | Components reuse the shared library (shadcn) instead of one-off markup | Grep custom modals, empty states, badges | low |

## Plan: what this department delivers
- **foundation:** `PRODUCT.md` (users and jobs), surface modes per area, `DESIGN.md` with tokens (colour roles with verified contrast, type scale, spacing, radii), component vocabulary mapped to shadcn primitives, accessibility target (WCAG 2.2 AA) and a keyboard and focus convention, layouts for the shell (navigation, agenda, patient header), loading, empty and error patterns.
- **mvp:** designed key flows (booking, check-in, patient record, billing), responsive and print layouts, form patterns, onboarding and empty states, an accessibility audit of each key flow, a pt-BR copy glossary.
- **growth:** design review in the PR process, visual regression screenshots, dark mode or density options, patient-portal polish, usability tests with real reception and clinician users, WCAG conformance statement backed by evidence.

Decisions the user usually has to make: visual identity (pairs with `logo`); density default for the clinic app (recommend a comfortable default with a compact option); dark mode now or later (recommend later, tokens ready); whether to use the optional style bank; accessibility target (recommend WCAG 2.2 AA). Depends on `shadcn`, `react-boas-praticas`, `logo`, `jornadas-usuario`, `lgpd` (what may be shown), `trilha-auditoria`.
