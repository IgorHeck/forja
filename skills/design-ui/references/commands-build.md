# Build sub-commands: shape, init, document, extract, system

Adapted from Impeccable (Apache-2.0) `shape`, `init`, `document` and `extract` playbooks, plus the system step from ui-ux-pro-max. Invoke as `/forja:design-ui <sub-command> [target]`.

## shape: plan the screen before code
Goal: a confirmed design brief, no code.
1. Read `PRODUCT.md` (if the project has one) and `DESIGN.md`; inspect the target files or screenshots first.
2. Ask two or three questions per round, one round by default, only what changes the result:
   - What is this surface for and what problem must it solve? Who arrives, in what situation and state of mind?
   - What is the one thing they must understand or do? What does success look like?
   - What real content, data and ranges (minimum, typical, maximum) must it carry? Which states matter (first run, empty, loading, error, success, permissions, overflow)?
   - What must stay untouched? Which platform, accessibility, localisation (pt-BR) or performance constraints bind?
   Assert the likely answer and invite correction; never dump a questionnaire. Never ask for CSS values or style adjectives.
3. Choose the surface mode (`modes.md`).
4. Write the smallest useful brief, 3 to 5 bullets when settled: job and audience; outcome and proof; direction; scope and anti-goals; states and ranges; interaction and layout intent; constraints and open decisions.
5. Present it for confirmation or one correction round, then stop. Shape writes no code.

## init: record product truth (`PRODUCT.md`)
Captures durable facts, not visuals: users and jobs, what the product makes possible and its different mechanism, constraints, terminology, evidence, platform, accessibility needs, confirmed voice and brand commitments. Scan the repo first (docs, package files, routes, roles, names) and ask only about material gaps; treat repository evidence as a hypothesis the user must confirm. Never overwrite an existing file silently; never record aesthetic direction here. For this user: record that the product is a clinic SaaS used by reception, clinicians and managers, pt-BR, LGPD-sensitive.

## document: write `DESIGN.md` from code
Records the design system that already exists so every later session and teammate follows it. Template and rules: `design-md-template.md`.
1. Find the sources in priority order: CSS custom properties (`--color-*`, `--font-*`, `--radius-*`, `--shadow-*`), the Tailwind config or `@theme` block, the shadcn variables in the global CSS, CSS-in-JS themes, token JSON files, main components (button, input, card, nav, dialog), the global stylesheet, and the rendered result if a browser is available (computed styles).
2. Extract values; group colours into roles (primary, neutral, surface, text, border, status). Omit roles that do not exist rather than inventing them.
3. Write descriptive language only after confirming it with the user (names of the look, density, tone).
4. If a `DESIGN.md` exists, show it and ask: refresh, overwrite or merge. Never silently overwrite.
5. If the project is pre-implementation, offer a seed mode: write a directional `DESIGN.md` from the `shape` brief and re-run after code exists.

## extract: tokens and components into the system
Find repeated values and patterns (the same hex used five times, three near-identical buttons) and propose consolidation: a token, a variant, or a shared component. Before moving anything, list what changes and where; refactoring many files needs the user's confirmation. Prefer extending existing components over creating parallel ones. Output: the proposed token names, the components to merge, a migration list, and the risk of visual change.

## system: generate a starting design system from the style bank
For a new product with no direction yet. Use the searchable bank described in `style-bank.md` (optional, from the ui-ux-pro-max project) or reason manually:
1. Extract product type, audience, context, style keywords and the stack (from `package.json`; never assume).
2. Produce candidates for style, palette (4 to 6 named values with their foreground pairs), type pairing (heading and body, both with pt-BR glyph support), layout pattern, and the anti-patterns to avoid for this product type.
3. Review the candidate against the brief: if it is what you would produce for any product of this type, change it and say what changed.
4. Check every palette pair for contrast; then write the result into `DESIGN.md` and the theme variables (`shadcn` for a shadcn project).
5. For a clinic: see `clinic-ui.md` before accepting a "trust blue" default.
