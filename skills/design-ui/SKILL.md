---
name: design-ui
description: "Designs, reviews and refines user interfaces with one consistent rule set: surface mode (persuade, operate, read, experience), a hard quality floor (tokens, visible focus, reduced motion, no invented proof, no generic-AI look), WCAG 2.2 AA accessibility, a DESIGN.md design-system record, sub-commands (shape, document, extract, system, critique, audit, polish, bolder, quieter, distill, harden, onboard, animate, colorize, typeset, layout, delight, clarify, adapt, optimize) and healthcare-clinic UI considerations. Argument: an optional sub-command then a target (file, route or description). Triggers: design, UI, tela, layout, landing page, dashboard, design system, DESIGN.md, acessibilidade, WCAG, critique, polish, melhorar a interface, redesenhar, tipografia, cores, interface de clínica, make it look better, review the UI. Not for: React performance (react-boas-praticas), shadcn CLI usage (shadcn), logos (logo), backend."
license: MIT
metadata:
  department: frontend-design
  argument-hint: "[shape|document|extract|system|critique|audit|polish|bolder|quieter|distill|harden|onboard|animate|colorize|typeset|layout|delight|clarify|adapt|optimize|review|plan] [target]"
  forja-version: "0.1.0"
---

# UI Design and Front-End Quality

This department owns how the product looks, reads and behaves for its users: the decision of what a screen should be, a quality floor no screen may fall below, accessibility to WCAG 2.2 AA, and the written design system (`DESIGN.md`). The outcome it guarantees is a UI that fits its audience and mode, passes the floor, is accessible, and does not look like a generic generated page.

It merges five sources that otherwise give conflicting orders for the same screen (Impeccable, Hallmark, ui-ux-pro-max, Anthropic's frontend-design, plus WCAG): here they are one rule set with one order of precedence.

## When to use
- Designing a new screen, flow or whole product UI; redesigning or refining an existing one.
- Reviewing a UI for UX quality, accessibility, theming, responsiveness or the "AI-generated" look.
- Creating or updating `DESIGN.md`, tokens and the component vocabulary.
- Designing for a clinic: reception, clinician, manager and patient screens.

**Not for:** React or Next.js code performance and component architecture (`react-boas-praticas`); using the shadcn CLI and its component rules (`shadcn`); logos and brand marks (`logo`); load or Lighthouse measurement (`performance`); Betha/BFC systems (the separate `betha` plugin owns that).

## Modes
- **build** — runs a sub-command (below) or designs and implements a screen; output is code, a brief or `DESIGN.md`, plus a short summary of decisions
- **review** — audits an existing UI against the floor, accessibility and consistency; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of design for a new project; output follows the Department Plan in the same contract

Without an explicit mode: an existing UI plus "review/audit/critique" means review; a new product plus "plan" means plan; otherwise build.

## Core principles
1. Precedence: the user's brief > an existing `DESIGN.md` > these rules. Accessibility and the hard bans in `references/floor.md` are never overridden, even by a brief (say so and offer an alternative).
2. Ground the design in the subject. A clinic reception tool and a toy shop have different materials, audiences and tones; start from the real product, audience and job, not from a style.
3. Choose ambition by mode. Operate and Read earn distinction through precision and restraint; Persuade and Experience may be bold (`references/modes.md`).
4. Refinement preserves identity; redesign replaces it. Never split the difference by polishing a look that was meant to be discarded.
5. Verify by looking. Render the result at real sizes; code that looks right can render wrong.
6. Spend boldness in one place. One memorable element, everything else quiet and disciplined.

## Workflow (build)
1. **Read the context:** Project Profile, `PRODUCT.md` if present, `DESIGN.md` if present, `package.json` (React, Next.js, Tailwind, shadcn: see `components.json`), existing tokens and components. If the project already has a design system, you are refining inside it.
2. **Pick the sub-command** from the table; with no argument and a new surface use `shape`; with an existing UI and no direction ask which of critique, polish or audit fits (never auto-run a large change).
3. **Decide the surface mode** (persuade, operate, read, experience) and record it in the brief.
4. **Two-pass planning for new surfaces:** pass 1, a compact token plan: 4 to 6 named colours with foreground pairs, type families and roles, layout concept in one sentence plus an ASCII wireframe, and the principles that make it specific. Pass 2, review that plan against the brief: if it is what you would produce for any similar product, revise and say what changed. Only then write code.
5. **Build with the floor:** load `references/floor.md`; use design tokens, real content, all states, and the project's component library (for shadcn projects, `shadcn` rules). Reuse existing components before writing new ones.
6. **Accessibility pass** with `references/accessibility-wcag22.md`.
7. **Verify rendered:** screenshots at 320, 768 and 1280 px, keyboard pass, contrast numbers, reduced motion; fix everything one look reveals before looking again.
8. **Record:** update `DESIGN.md` (or propose it) when tokens or components changed; summarise decisions, open items and what was not verified.

## Sub-commands
Invoke as `/forja:design-ui <sub-command> <target>`. Read the matching reference only when needed.

| Group | Sub-command | What it does | Reference |
| --- | --- | --- | --- |
| Build | `shape` | Plan the screen with a short interview; returns a confirmed brief, no code | `references/commands-build.md` |
| Build | `document` | Generate or refresh `DESIGN.md` from code | `references/commands-build.md`, `references/design-md-template.md` |
| Build | `extract` | Consolidate repeated values into tokens and shared components | `references/commands-build.md` |
| Build | `system` | Starting palette, type and style for a new product (optional style bank) | `references/commands-build.md`, `references/style-bank.md` |
| Evaluate | `critique` | UX review with scores per usability heuristic | `references/commands-evaluate.md` |
| Evaluate | `audit` | Accessibility, performance, theming, responsive, anti-pattern checks | `references/commands-evaluate.md` |
| Refine | `polish`, `bolder`, `quieter`, `distill`, `harden`, `onboard` | Final pass; amplify; tone down; simplify; production edge cases; first run | `references/commands-refine.md` |
| Enhance | `animate`, `colorize`, `typeset`, `layout`, `delight` | Motion, colour, type, spacing, personality | `references/commands-enhance.md` |
| Fix | `clarify`, `adapt`, `optimize` | UX copy, devices and screen sizes, UI performance | `references/commands-enhance.md` |

Other references: `references/floor.md` (the quality floor), `references/modes.md`, `references/accessibility-wcag22.md`, `references/clinic-ui.md`, `references/design-md-template.md`, `references/style-bank.md`.

## Rules

### Direction and content
1. Always state the surface mode and audience before designing; never start from "a modern clean look". "Clean and modern" is not a direction.
2. Never replace factual copy or add claims without asking; write placeholders as clearly labelled placeholders. Never invent metrics, testimonials, logos, credentials or certifications.
3. Words are design: sentence case, plain active voice, buttons that name the action ("Agendar consulta"), the same name for an action throughout a flow, errors that say what happened and how to recover, empty states that name the next action. Write pt-BR product copy in the user's language unless told otherwise; keep code identifiers in English.
4. Honour a pinned aesthetic (fonts, palette, era) from the brief even when it matches a "generic" pattern; redirecting a clear brief toward your taste is a failure.
5. Prefer real content and realistic ranges (long names, missing values, many rows) over lorem ipsum.

### Tokens and system
6. Define tokens once (CSS custom properties or the framework theme) for colour roles, type scale, spacing (4 or 8 px base), radii, shadows, motion durations; components consume tokens only.
7. If `DESIGN.md` exists, follow it and keep it in sync; if the project is shadcn-based map tokens onto its CSS variables (`shadcn`, `references/design-md-template.md`).
8. Name colours by role (`primary`, `surface`, `border`, `destructive`), not by hue; every foreground token has a verified contrast pair.
9. Dark mode, if offered, is a separate tuned palette and is tested; if not offered say so in `DESIGN.md`.

### Layout, type, colour
10. Group by proximity, one container width, one primary action per view, hierarchy that survives a squint test; do not wrap everything in cards.
11. Body 16 px minimum, line height 1.5 to 1.65, measure 45 to 75 characters; at most two families; pt-BR diacritics verified; numerals tabular in tables.
12. One dominant hue plus neutrals; tint neutrals toward the brand hue; status colours carry meaning only and always with a non-colour cue.
13. Use a real icon library in one stroke weight; never emoji or Unicode glyphs as icons.

### States, forms and flows
14. Every interactive component implements hover, focus-visible, active, disabled, loading, error and, where relevant, empty and success states.
15. Forms: visible labels (not placeholders), helper text, validation messages next to the field and in a summary, preserve input on error, one column by default, `autocomplete` tokens, confirmation for destructive or irreversible actions.
16. Loading uses skeletons sized like the content; never layout shift; never a bare spinner for long waits.
17. Motion follows `references/commands-enhance.md` (animate): purposeful, reduced-motion safe, one authored moment per page.

### Accessibility
18. Target WCAG 2.2 AA on every screen: contrast, keyboard, focus not obscured, target size, no drag-only interaction, consistent help, redundant entry, accessible authentication (`references/accessibility-wcag22.md`). Use native elements first, ARIA only to fill gaps. Set `lang="pt-BR"`.
19. Do not claim conformance without evidence; report what was and was not tested (automated scan, keyboard, screen reader).

### Process and safety
20. Show a plan or brief and get confirmation before large redesigns, token renames across many files, or replacing `DESIGN.md`; refactors touching more than a handful of files need a file-level list first.
21. Do not install design tools, fonts from third-party CDNs, or run external CLIs (`npx impeccable`, the style-bank script) without telling the user what will run; prefer self-hosted fonts through `next/font`.
22. Do not publish or deploy a design change; hand off to `lancar`.
23. Clinic UI: apply `references/clinic-ui.md` (patient identification, privacy masking, destructive confirmations, print layouts, no fabricated credentials).
24. Do not touch Betha/BFC code or interfaces; the `betha` plugin owns them.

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

## Anti-patterns
- Starting from a style name instead of the user and the job; start with `shape`.
- Generated-look defaults: cream background plus serif plus terracotta, identical rounded cards, eyebrow above every heading, gradient hero; make a choice for this product.
- Colour as the only state signal; add text or an icon.
- A placeholder as the only label; use a visible label.
- A modal for everything; use inline or a side panel unless protected focus is needed.
- Redesigning while "polishing"; if the identity should change, say so and run a redesign deliberately.
- Fixing contrast with opacity on text; choose a darker or tinted token.
- Treating an automated accessibility scan as a conformance claim.
- Copying a template's trust badges and doctor testimonials; use only real material.

## Handoffs
- To `shadcn`: token mapping and component choices; from `shadcn`: which primitives exist.
- To `react-boas-praticas`: loading and streaming boundaries, client leaves, bundle limits.
- To `logo`: brand mark and palette brief; from `logo`: colours and marks.
- To `testar-webapp`: keyboard, focus and flow tests for key screens.
- To `performance`: UI performance measurement.
- To `lgpd`, `trilha-auditoria`: what the UI shows and logs for sensitive data.
- To `jornadas-usuario`: flows to design; from it: personas and journeys.
- To `mobile-pwa`: installable and offline behaviour of the agenda.
- To `emails` and `whatsapp`: visual consistency of patient messages.
- To `lancar`: publishing design changes.

## Sources
- [Impeccable (pbakaus), Apache-2.0](https://github.com/pbakaus/impeccable) — modes, sub-command playbooks, craft floor, DESIGN.md format; read from the local clone `/home/claude/repos/pbakaus_impeccable` (skill/SKILL.src.md, skill/reference/*.md, LICENSE).
- [Hallmark (Nutlope), MIT](https://github.com/Nutlope/hallmark) — the sixteen-item floor and gate tiers; local clone `/home/claude/repos/Nutlope_hallmark`.
- [ui-ux-pro-max-skill (nextlevelbuilder), MIT](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) — priority categories, searchable style bank idea; local clone `/home/claude/novos/nextlevelbuilder_ui-ux-pro-max-skill`.
- [anthropics/skills frontend-design, Apache-2.0](https://github.com/anthropics/skills) — subject-grounded design, two-pass plan and review, copy guidance; local clone `/home/claude/novos/anthropics_skills/skills/frontend-design`.
- [WCAG 2.2 "What's new"](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/) — new criteria and levels; fetched.
- [Understanding SC 2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) — 24 by 24 CSS px and exceptions; fetched.
- [Understanding SC 2.4.11 Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) — sticky headers and banners; fetched.
- [WCAG 2.2 Recommendation](https://www.w3.org/TR/WCAG22/) — contrast thresholds 1.4.3 and 1.4.11, 4.1.1 removed; fetched (first part).
- [Nielsen Norman Group: 10 usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) — critique scoring list; fetched.
- [Lei 13.146/2015, art. 63](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13146.htm) — website accessibility duty in Brazil; fetched.
- [Lei 13.709/2018 (LGPD)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) — health data as sensitive personal data (art. 5, II; art. 11); not re-fetched here, see `lgpd`.
- Open questions: eMAG current version and WCAG 2.2 mapping; medical-device and electronic-record certification (ANVISA, CFM, SBIS); IEC 62366-1 applicability. Not confirmed.
