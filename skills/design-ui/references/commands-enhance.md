# Enhance and fix sub-commands: animate, colorize, typeset, layout, delight, clarify, adapt, optimize

Adapted from Impeccable (Apache-2.0). Same rule as refinement: preserve identity unless the user asked for a redesign. Check the surface mode first (`modes.md`).

## animate: purposeful motion
1. Find the job: continuity (what moved where), feedback (acknowledge an action), reveal, or voice. If there is no job, add no motion.
2. Write a motion thesis: one focal moment at most, which changes need explaining, which controls need acknowledgment, and the cost budget.
3. Choose by meaning: continuity (shared-element or FLIP transforms, view transitions), focus and depth (bounded blur or shadow change), reveal (clip-path or mask), state feedback (the smallest change that makes cause and result clear).
4. Timing: feedback 100 to 150 ms, state change 200 to 300 ms, larger layout moves 300 to 500 ms; ease out for entering, ease in for leaving; exits shorter than entrances. Never one duration for everything.
5. Implement with `transform` and `opacity` first; CSS before JS; `will-change` only on a known hot element and removed at rest.
6. Accessibility: `prefers-reduced-motion` alternative that keeps meaning; nothing flashes more than three times per second; motion never blocks reading or task completion; pausing for anything longer than five seconds.
7. Verify frame smoothness on a mid-range device or with throttling.

## colorize: strategic colour
- Audit first: how many hues, where colour is used for meaning versus decoration, contrast of each pair.
- Strategy: one dominant hue with neutrals (about 60-30-10 as a starting guide), semantic colours for status, tinted neutrals toward the brand hue.
- Apply at system scale: change tokens, not individual elements; define light and dark values; chart palettes distinguishable for colour-blind users and paired with labels or patterns.
- Perception: use OKLCH or HSL to reason about lightness steps; check contrast after every change; avoid pure black and white as defaults (tint slightly), avoid saturated colours on large areas in Operate screens.

## typeset: typography
- Operate and Read: one well-tuned family and a fixed role scale are often right. Persuade: display type may carry the voice.
- Choose faces for the subject, not the default you reach for; if two families, make them clearly different; check pt-BR diacritics, tabular numerals for data and a licence that allows web use (prefer open-licence fonts such as SIL OFL via `next/font`).
- Scale: define roles (display, h1 to h3, body, small, caption) with size, line height, weight and tracking; body 16 px or more, line height 1.5 to 1.65, serif slightly more; tracking not tighter than -0.04em; display size capped near 6 rem.
- Line breaks: `text-wrap: balance` on headings, `pretty` on paragraphs; no orphan single words; optical alignment of large type.
- Avoid the generated tells: one accented word in a heading, tracked all-caps labels, mono as "technical" costume.

## layout: spacing, rhythm, hierarchy
- Set a spatial thesis: the reading order, the primary region, and the spacing scale (a 4 or 8 px base).
- Group by proximity: tight within a group, generous between groups; more space above a heading than below; consistent gutters and one container width.
- Do not wrap everything in cards; use spacing, alignment and dividers first. Never nest cards.
- Operate and Read: predictable structure and stable density. Responsive: stack at narrow widths, keep tap targets, avoid horizontal scroll, use CSS grid with `minmax(0, 1fr)`.
- Verify by squinting: the hierarchy must survive blur.

## delight: personality at the right moments
- Find the moment (first success, completion, recovery, long wait, empty state) and write one delight thesis.
- Match the response to the effort and consequence: routine saves feel certain, milestones may expand. Never fake work or delay completion for a flourish.
- Errors and recovery lead with the problem and the way out; humour never trivialises loss, money, privacy or health. In a clinic product keep tone calm and professional; no jokes at the patient's expense.
- It must stay pleasant on the hundredth use.

## clarify: UX copy
- Audit labels, buttons, errors, empty states, tooltips and confirmations for ambiguity and jargon.
- Actions say what happens ("Salvar alterações", "Cancelar consulta"); the same action keeps the same name across the flow (the button "Publicar" leads to the toast "Publicado").
- Errors: say what went wrong, why if known, and how to fix it; no blame, no apologies for the user's input, never vague ("Algo deu errado" alone).
- Empty states name the next action; success states confirm what changed; destructive confirmations name the object and the consequence.
- Plain language, active voice, sentence case, pt-BR spelling; keep terms consistent with the product glossary; check length for expansion.

## adapt: devices and screen sizes
- Define the target set (phone 360 to 430, tablet, laptop, large desktop) and input types (touch, mouse, keyboard).
- Mobile first with real breakpoints from the content, not device names; layouts reflow rather than shrink; tables become cards or scroll regions with a sticky first column; navigation becomes a drawer or bottom bar of at most five items.
- Touch: 44 px targets with spacing, no hover-only affordances, no drag-only actions (WCAG 2.5.7), safe-area insets, `100dvh` rather than `100vh` for full-height layouts.
- Check text scaling, landscape, and PWA or print needs if relevant (hand off to `mobile-pwa`).

## optimize: UI performance
- Diagnose with a measurement first (Lighthouse, DevTools Performance, React Profiler): largest contentful paint element, layout shift sources, long tasks, main-thread cost of effects.
- Fix in order: image sizes and formats with explicit dimensions, fonts (`next/font`, `font-display`), render-blocking CSS and scripts, animation cost (blur, large shadows, layout-property animation), list virtualisation, skeletons that match final size.
- Code-level React and Next.js rules belong to `react-boas-praticas`; field and load measurement to `performance`.
