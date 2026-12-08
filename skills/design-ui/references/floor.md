# The quality floor

Rules that hold on every UI the skill produces or reviews, whatever the visual direction. The floor is mechanics, not taste: with every item green, spend the rest of the effort on the chosen direction. A written brief or an existing `DESIGN.md` can override a "default" below, but never a "ban" or an accessibility item.

Merged from three MIT/Apache sources (see Sources in `../SKILL.md`): Impeccable's craft floor, Hallmark's floor, and Anthropic's frontend-design guidance. Wording is original.

## A. Hard rules (never waived)
1. Every colour and every font goes through a token declared once at `:root` (or a theme block, or the framework theme such as Tailwind `@theme`). No literal colours or `font-family` in components.
2. Never `transition: all`. Animate only `transform`, `opacity` and, where smooth on the target devices, `filter`, `clip-path`, `backdrop-filter`; never `width`, `height`, `top` or `left`.
3. Every interactive element has a visible `:focus-visible` style that appears instantly, with at least 3:1 contrast against its surroundings, and is never hidden entirely by sticky headers or banners (WCAG 2.4.11).
4. Every animation has a `prefers-reduced-motion: reduce` alternative that keeps the state change understandable (for example a short fade instead of a slide); content is visible without JavaScript for static pages.
5. Never invent proof: no made-up metrics, testimonials, customer logos, case-study counts, certifications or awards. Use real data, a clearly labelled placeholder, or leave the slot out. For a clinic product never imply accreditation, CFM endorsement or security certification that does not exist.
6. Never a purple-to-blue gradient, gradient text, a card inside a card, an emoji or Unicode glyph used as an icon, or a hand-drawn fake browser or OS window.
7. Contrast: body and placeholder text at least 4.5:1, large text (18 pt, or 14 pt bold) and UI component boundaries at least 3:1 (WCAG 1.4.3 and 1.4.11). On coloured surfaces tint secondary text from the surface hue, never plain grey.
8. `overflow-x` never produces a horizontal scrollbar at 320 px; image-bearing grid tracks use `minmax(0, 1fr)`; long words wrap (`overflow-wrap: anywhere` or `break-word` plus `min-width: 0`).
9. Touch and pointer targets at least 24 by 24 CSS px (WCAG 2.5.8 minimum); aim for 44 by 44 on touch screens.
10. Body text at least 16 px with line height 1.5 to 1.65; running text never under 12 px; measure 45 to 75 characters.
11. Do not rely on colour alone for state (error, success, selected, chart series): pair with text, icon or pattern.
12. Never remove the focus outline without a replacement; never disable zoom (`user-scalable=no`).

## B. Defaults (waive with a written reason)
13. First viewport at 1280 x 800 shows the headline, one supporting sentence and the primary action without scrolling (marketing pages). App screens show their main work area.
14. About 80 words on any one screen of a marketing page; the hero text is the headline, one sentence and its actions. Fullness comes from scale, imagery and real content, not more words.
15. Container is capped and centred; at 1920 px the gutters grow, the measure does not.
16. One primary button style, one container width, one radius per nesting level, one spacing scale (4 or 8 px base).
17. No eyebrow or kicker above every heading, no numbered section markers (01 / 02 / 03) unless the content is a real sequence, no tracked ALL CAPS labels, no middle-dot-joined meta strings, no arrow glued to every link.
18. No identical icon-heading-text card grid as the page structure; no hero-metric template (big number, small label, supporting stats, accent) unless the data is real and the layout earns it.
19. No one-sided coloured stripe on a rounded box; no hard offset shadows outside a deliberately neo-brutalist direction; shadows carry offset and blur.
20. Glass, blur, glow and mesh gradients only as a specific, justified effect, not as default decoration.
21. Monospace only for code, data and measurements. System display faces (Impact, Arial Black) are not a display voice; source a real face.
22. A modal only when the task needs interruption or protected focus; otherwise inline or a side panel.
23. Motion: one authored moment per page at most (a page-load sequence or one reveal); no identical fade-and-slide on every section; routine feedback is fast (100 to 200 ms) and eases out.
24. Light or dark is chosen from the real use scene (who, where, ambient light), not by category habit; a dark mode is its own palette, not an inversion.
25. Calibration against "generated page" tells: warm cream background with a high-contrast serif and terracotta accent; near-black with a single acid accent; broadsheet hairline-rule layout; the same rounded card and soft grey shadow on everything. These are legitimate when the brief asks; they are tells when chosen by default. Check that your direction is a choice made for this product.

## C. Verify (batch these in one look at the rendered result)
- Render at 320, 768 and 1280 px widths; look at the screenshot, do not trust code alone.
- Tab through with the keyboard: order, visible focus, no traps.
- All states present: hover, focus, active, disabled, loading, empty, error, success, with real or realistic content (long names, missing data).
- Contrast of every token pair (compute, do not eyeball).
- Reduced motion on; 200 percent zoom and text-only enlargement; dark mode if offered.
- Copy: controls name their action ("Salvar alterações", not "Enviar"); errors say what happened and how to recover; product language, not system language.
- Every requirement in the brief is present and findable within seconds.

## D. Mechanical checks you can run
- Grep CSS and TSX for hex or `rgb(` outside the token file; for `transition: all`; for `outline: none` or `outline: 0`; for `user-scalable=no`; for `100vw`.
- Contrast: compute with the WCAG formula or a library (for example `wcag-contrast`) over the token pairs.
- Automated accessibility scan (axe-core through Playwright `@axe-core/playwright`, or the browser's Lighthouse) catches only a subset of WCAG issues; manual keyboard and screen-reader checks remain necessary.
- Impeccable ships a CLI detector (`npx impeccable detect`) for pattern problems in HTML and CSS; optional, install only with the user's approval, and never needed for this skill to work.
