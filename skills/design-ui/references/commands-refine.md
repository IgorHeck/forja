# Refine sub-commands: polish, bolder, quieter, distill, harden, onboard

Adapted from Impeccable (Apache-2.0). Rule for all of them: **refinement preserves identity; redesign replaces it.** Keep the existing look, behaviour, copy and everything outside the requested scope. If a `DESIGN.md` exists it is the authority. Ask before replacing factual copy or adding claims.

## polish: final quality pass before shipping
1. Establish the system first: read `DESIGN.md`, tokens and shared components. Classify each discrepancy: missing token, one-off that should use a shared component, conceptual mismatch (flow or hierarchy differs from comparable screens), or local defect.
2. Gather evidence: render the screen at 320, 768 and 1280 px, every state, keyboard path.
3. Triage into must-fix, should-fix, skip. Fix the whole path, not one screen: alignment and spacing rhythm (tight groups, generous separation, more space above a heading than below), type scale and weights, colour and icon consistency (one stroke weight), states (hover, focus, disabled, loading, error, empty), copy and microcopy, dead code and console errors.
4. Verify with `floor.md` section C, then list what changed.

## bolder: amplify a safe or bland design
- Scope is sovereign: change only the target.
- Amplify what the system already owns (its motif, type scale, palette) at full strength; the result should look more like the same brand, not a different one.
- Commit to one decisive move, then quiet everything around it so the move reads; if every element got louder the section got flatter.
- Give the target its own rhythm: a peak in density or pace within the scroll.
- Keep content true; do not invent claims to be punchier.
- Skeleton test: strip colour and imagery; the hierarchy must still read.

## quieter: tone down a loud design
- Reduce colour variety and saturation (roughly 70 to 85 percent of current), let neutrals dominate (accent about 10 percent), use tinted greys, never grey text on a coloured surface.
- Reduce weight: heavy weights down a step, thinner or fewer borders, more space, fewer effects.
- Keep very few elements bold; hierarchy through size, weight and space rather than colour.
- Remove decoration that does not serve hierarchy; keep status colours with a non-colour cue.

## distill: strip to the essence
- Name the one purpose of the screen, the essential elements, what can be disclosed progressively, what can be combined.
- Information: one primary action, a few secondary, the rest tertiary or hidden; remove redundancy; progressive disclosure (accordions, steps) behind clear entry points.
- Visual: 1 to 2 brand colours plus neutrals and semantic colours; one family, 3 to 4 sizes, 2 to 3 weights; remove borders, shadows, containers that do not serve hierarchy; never nest cards; use spacing before boxes.
- Layout: linear flow over complex grids where the content allows.
- Check that no needed capability disappeared; list what was removed.

## harden: make it survive production
Check each dimension and fix what fails:
- **Text:** long names, long words and URLs wrap or truncate with a title; numbers and dates in the pt-BR format (`DD/MM/AAAA`, `1.234,56`) through `Intl`; text expansion for other locales; RTL only if needed (use logical properties).
- **Errors:** network failure, timeout, 4xx and 5xx, validation errors per field plus a summary, permission denied, session expired; every error says what happened and how to recover; no data lost on failure (keep form values).
- **Edge data:** empty, one item, many items (pagination or virtualisation), very long values, missing optional fields, special characters, double submit prevention.
- **Loading:** skeletons sized like the content to avoid layout shift, honest progress, no spinner-only screens beyond a second.
- **Concurrency and offline:** stale data, two users editing, retry with backoff, disabled controls while pending.
- **Accessibility under stress:** zoom 200 percent, reduced motion, high contrast, keyboard only.

## onboard: first run and empty states
- Show, do not tell; make onboarding optional where possible; shortest path to the first success (time to value); context over ceremony; respect the user's intelligence.
- Flows: welcome (one idea, one action), account setup asking only what is needed now, a first success, empty states that name the next action (use the project's empty-state component), contextual tooltips, progressive disclosure of features, guided tours only for complex tools (skippable, resumable, under five steps).
- Never block work behind a tour; never fake progress; log nothing sensitive in analytics events.
