# Accessibility: WCAG 2.2 level AA

The accessibility target for every screen is WCAG 2.2 AA. Facts below were checked on W3C pages (WCAG 2.2 "What's new", Understanding SC 2.5.8 and 2.4.11) and the Brazilian statute noted at the end.

## New in 2.2 (AA unless stated)
| SC | Level | What to do |
| --- | --- | --- |
| 2.4.11 Focus Not Obscured (Minimum) | AA | A focused control is never entirely covered by author content such as a sticky header, cookie banner or chat widget. Use `scroll-padding-top` equal to the header height, or make banners dismissible or modal. |
| 2.4.12 Focus Not Obscured (Enhanced) | AAA | No part hidden. Aim for it on sticky bars. |
| 2.4.13 Focus Appearance | AAA | Large, high-contrast indicator; the floor rule (3:1, 2 px outline with offset) approximates it. |
| 2.5.7 Dragging Movements | AA | Anything done by dragging (reorder, agenda drag-and-drop, slider) also works with single clicks or taps: arrows, "move up/down", a date picker. |
| 2.5.8 Target Size (Minimum) | AA | Targets are at least 24 by 24 CSS px, or spaced so a 24 px circle centred on each undersized target touches no other target; exceptions: equivalent control elsewhere, inline in a sentence, user-agent controls, essential presentation. Use 44 px on touch. |
| 3.2.6 Consistent Help | A | Help links or contact options repeated on pages keep the same relative position. |
| 3.3.7 Redundant Entry | A | Do not ask again for information already given in the same process; autofill or offer it (for example the billing address, patient data already typed in the same booking). |
| 3.3.8 Accessible Authentication (Minimum) | AA | Login cannot require remembering, transcribing or solving a puzzle unless there is an alternative: allow paste into password fields and password managers, offer passkeys or email links, avoid image CAPTCHAs without an alternative (hand off to `auth`). |
| 3.3.9 Accessible Authentication (Enhanced) | AAA | Stricter version of the above. |
4.1.1 Parsing was removed in 2.2; do not report duplicate-id style issues as WCAG 4.1.1 failures (they can still break labels and ARIA references).

## Core AA checks that still matter most
- 1.1.1 text alternatives: meaningful images have `alt`; decorative ones `alt=""`; icon-only buttons have an accessible name (`aria-label` or visually hidden text).
- 1.3.1 info and relationships: real headings in order, lists, tables with `th` and scope, form labels bound with `for`/`id`, groups with `fieldset` and `legend`.
- 1.3.5 identify input purpose: `autocomplete` tokens on personal fields (`name`, `email`, `tel`, `bday`).
- 1.4.3 contrast (minimum): 4.5:1 text, 3:1 large text. 1.4.11 non-text contrast: 3:1 for UI component boundaries, focus indicators, icons that carry meaning, chart elements. 1.4.1: colour is never the only cue.
- 1.4.4 resize to 200 percent and 1.4.10 reflow at 320 CSS px without two-dimensional scrolling; 1.4.12 text spacing overrides must not break layout; 1.4.13 hover or focus content is dismissible, hoverable and persistent.
- 2.1.1 and 2.1.2 keyboard: everything operable, no traps; 2.4.3 sensible focus order; 2.4.7 visible focus; 2.4.1 skip link to main content; 2.4.2 page titles; 2.4.4 link purpose from text.
- 2.2.1 and 2.2.2: timeouts adjustable or warned (important for a clinic session that logs out: warn and let the user extend), moving content pausable.
- 3.1.1 `lang="pt-BR"` on `html`; 3.1.2 language of parts changed.
- 3.3.1 to 3.3.4: errors identified in text and associated with the field (`aria-describedby`, `aria-invalid`), labels or instructions present, suggestions for correction, and confirmation or reversibility for legal, financial or data-deleting submissions.
- 4.1.2 name, role, value: custom widgets expose them; prefer native elements, then ARIA patterns from the WAI-ARIA Authoring Practices; 4.1.3 status messages announced (`role="status"`, `aria-live="polite"`) for toasts, saved confirmations and async results.

## Implementation defaults (Next.js, React, shadcn)
- Use native `button`, `a`, `input`, `select`; do not make clickable `div`s.
- shadcn Dialog, Sheet, Drawer need a title; keep focus management from the primitive; do not set tabindex above 0.
- Visible focus via `:focus-visible` with a token colour; keep `outline-offset`.
- `lang` and `dir` on `<html>`; a skip link as the first focusable element; one `h1` per page.
- Respect `prefers-reduced-motion`, `prefers-color-scheme` and `forced-colors` (high contrast mode) where you customise controls.
- Charts: data table or text summary alternative, colours plus patterns or direct labels.
- Test: keyboard-only pass, a screen reader pass (NVDA on Windows is free), zoom 200 percent, plus automated axe-core or Lighthouse. Automation catches only part of the issues.

## Brazil
- Lei 13.146/2015 (Lei Brasileira de Inclusao), art. 63: websites maintained by companies with headquarters or commercial representation in Brazil, or by government bodies, must be accessible to people with disabilities following internationally adopted best practices; the text also asks for a prominently displayed accessibility symbol (paragraph 1). The page fetched gives no deadline.
- Public-sector systems follow eMAG (federal government accessibility model); Igor's public-sector work may require it. Open question: eMAG's current version and how it maps to WCAG 2.2 was not fetched; confirm on the gov.br accessibility pages before citing it to a client.
- Do not claim "100 percent accessible" or conformance without an audit; a conformance claim needs evidence for each criterion on the pages in scope.
