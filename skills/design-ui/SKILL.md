---
name: design-ui
description: "Interface design: visual direction, tokens, layout, components, accessibility (WCAG 2.2) and UI review. Triggers: design, interface, tela, layout, UI, UX, acessibilidade, design system."
license: MIT
metadata:
  department: frontend-design
  argument-hint: "[shape|document|extract|system|critique|audit|polish|bolder|quieter|distill|harden|onboard|animate|colorize|typeset|layout|delight|clarify|adapt|optimize|review|plan] [target]"
  forja-version: "0.3.0"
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

## Review and plan modes
In **review** or **plan** mode, read `references/revisao-e-plano.md` (checklist with severities and the deliverables per phase). Do not load it for build work.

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
Listed in `references/fontes.md` (for maintainers).
