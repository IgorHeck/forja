---
name: logo
description: "Designs logos and brand marks from brief to production files: discovery brief, concepts, mark type choice (wordmark, monogram, pictorial, abstract, emblem, combination), clean geometric SVG, optical refinement, colour, 16 px and one-colour tests, presentation board, favicon/app-icon export and short brand guidelines, using bundled Python scripts. Adapted from the MIT-licensed logo-design-skill by kaankiziltug. Argument: what to do, e.g. 'new logo for <name>', 'critique <file.svg>', 'favicon from <file.svg>'. Triggers: logo, logotipo, marca, identidade visual, favicon, ícone do app, criar logo, refazer logo, brand mark, wordmark, monogram, brand guidelines. Not for: UI screens and design systems (design-ui), launch videos (video-lancamento)."
license: MIT
metadata:
  department: opcionais
  role: tool
  argument-hint: "<new logo for NAME | critique FILE.svg | export FILE.svg>"
  forja-version: "0.1.0"
---

# Logo and Brand-Mark Design

A tool skill for making a logo that works at 16 px and on a wall, in one colour, for years: one clear idea, built as clean SVG, proven with tests, delivered as files plus a one-page usage guide. The process, references and scripts are adapted from `logo-design-skill` (MIT, kaankiziltug); see Sources and `NOTICE`.

## When to use
- A new logo, wordmark, monogram, symbol, favicon or app icon (for example the brand of the clinic SaaS).
- A critique, comparison or refresh of an existing mark.
- Exporting variants (black, white, mono, square, favicon set, web icons) from an existing SVG.
- A short brand guideline (clear space, minimum size, colour codes, misuse).

**Not for:** screens, components, design tokens (`design-ui`); launch videos or motion (`video-lancamento`); trademark registration or legal clearance (needs a professional search, see Rules).

## Core principles
1. A logo identifies; it does not explain. One idea, sayable in one sentence.
2. Simple but ownable: reduce until the idea is clear, then keep one distinctive detail.
3. Relevant, not literal: do not draw the product (a tooth for a dentist); avoid category clichés unless given a genuinely fresh form. For a health brand that means no crosses, stethoscopes or hearts by default.
4. Prove, do not claim: render the SVG, look at it, run the audit and the size tests; never say a test passed that was not run.
5. Show concepts before building the kit: the kit is most of the work and only makes sense for an approved direction.

## Workflow
1. **Pick the mode.** Design (new), Critique (`references/critique.md`), Redesign (`references/redesign.md`), System (`references/identity-system.md`), Assets (export script only).
2. **Brief** (`references/discovery-brief.md`): exact name spelling, what it does, audience, 3 to 5 brand adjectives, competitors, constraints, who decides. If the user gives little, ask at most five questions in one message or state assumptions and go on.
3. **Research the category** and list its clichés. The upstream library helps only if fetched (section "Optional reference library"); otherwise rely on `references/mark-types.md` and knowledge of the sector.
4. **Concepts:** write 8 to 12 one-sentence concepts across at least two mark types (`references/mark-types.md`), score them (idea clarity, distinction, simplicity, relevance, small-size strength), build only the best three that differ most.
5. **Build in SVG, black first** (`references/svg-construction.md`): `viewBox="0 0 256 256"` for symbols, few anchors, exact angles, consistent stroke and radii, no live text in a final file, no raster, no filters. Save every iteration (`concept-a-v1.svg`, `-v2.svg`).
6. **Test and refine, at least two loops** (`references/testing-checklist.md`, `references/visual-techniques.md`):
   ```bash
   python scripts/render_png.py concept-a.svg --out-dir renders --size 512
   python scripts/svg_audit.py concept-a.svg concept-b.svg concept-c.svg
   python scripts/preview_sheet.py concept-a.svg concept-b.svg concept-c.svg -o preview.html
   ```
   Open the renders and actually look. On Windows use `python` or `py -3`, not the Store stub `python3`.
7. **Checkpoint: stop and show.** Build the overview with `concept_sheet.py` (greyscale first), show it with one line per concept and a recommendation, offer the full kit and wait for the answer.
8. **Kit, only after approval:** refine geometry and a small-size cut; colour (`references/color.md`); type and lockups (`references/typography.md`); presentation board (`presentation_board.py` with `templates/presentation-spec.example.json`); exports (`export_variants.py`, `--web-icons` for favicon.ico, PNG set, webmanifest); guidelines from `templates/brand-guidelines-template.md`; final checklist in `references/process.md` section 7.

## Scripts (all `scripts/*.py`, dependency-free Python 3)
| Script | Use |
| --- | --- |
| `concept_sheet.py` | One-image concept overview (mark, lockup, 64/32/16 px, notes, recommendation) for the checkpoint |
| `svg_audit.py` | Checks live text, rasters, filters, colour count, gradients, strokes, near-miss angles, tiny details, centring |
| `preview_sheet.py` | HTML test sheet: size ladder, pixel test, backgrounds, one-colour, squint blur, mirror/rotate, favicon and app-icon contexts |
| `presentation_board.py` | Client board with industry mockups from a JSON spec; `--png-dir` exports slides; `--list-mockups` |
| `render_png.py` | SVG to PNG at exact sizes, favicon.ico; `--which` lists available renderers |
| `export_variants.py` | black, white, mono, square, favicon and app-icon SVGs; `--png`; `--web-icons`; `--favicon-source` |
| `search_library.py`, `build_catalog.py`, `svglib.py` | Library search (needs the optional library), catalog rebuild (maintainers only), shared helpers |

Run scripts by the full path of this skill folder (for example `python <skill-dir>/scripts/svg_audit.py logo.svg`).

## Optional reference library (not bundled)
The upstream project ships about 1,400 classified SVG logos (about 14 MB) used for studying how marks are built. They are trademarks of their owners and are deliberately not copied into forja. To use them, fetch them into this skill folder (needs git; shows nothing to the user's project):
```bash
git clone --depth 1 --filter=blob:none --sparse https://github.com/kaankiziltug/logo-design-skill.git /tmp/logo-lib
git -C /tmp/logo-lib sparse-checkout set skills/logo-design/assets/library
cp -r /tmp/logo-lib/skills/logo-design/assets/library/. <skill-dir>/assets/library/
```
Afterwards `search_library.py --technique negative-space --exemplary` and `--summary` work. Ask the user before cloning. Without the library the scripts still work except library search and the "shelf test" references; `stats.json` (small, bundled) is enough for `svg_audit.py`. See `references/library-guide.md` and `references/TRADEMARKS.md`.

## Rules
1. Reply in the user's language; keep identifiers and file names in English.
2. Always run the checkpoint (step 7) unless the user said not to check in; if the user cannot reply, stop there and describe the kit.
3. Never copy, trace or lightly modify a library or third-party logo; if a concept resembles one, change it.
4. Finished SVGs contain paths only: no `<text>`, no embedded raster, no filters or masks. Exploration with `<text>` must be flagged.
5. Limit colour to 1 or 2 plus neutrals; the one-colour and reversed versions must work; give HEX, RGB, CMYK and a Pantone suggestion marked as approximate.
6. Test sizes: the idea must survive 16 px (favicon) and a 24 px header; provide a simplified small-size cut when it does not.
7. Fonts used in a lockup must allow logo use; say which font was assumed and deliver letters as outlines. Prefer open-licence fonts (SIL OFL) when the user has no font licence.
8. Say plainly that trademark clearance is not guaranteed. Before the user adopts the name or mark for a business, suggest a search at INPI (Brazil) and a reverse image search. Do not state it is registrable.
9. Writing files into the user's repository (favicon, `public/`, `app/icon.*`) or overwriting an existing logo: show the file list first and ask. Exports go to a new folder by default (for example `brand/`).
10. For Next.js: place `favicon.ico` only at the top level of `app/`, and `icon.(ico|jpg|png|svg)` or `apple-icon.(jpg|png)` under `app/`; Next.js adds the `<link>` tags itself; keep the `<head>` snippet from `export_variants.py --web-icons` for other stacks.
11. Healthcare brands: avoid medical clichés by default, keep high contrast (the mark may sit on coloured UI), and check colour meaning with the target audience; do not imply accreditation or regulatory badges.
12. Keep `NOTICE` and `references/LICENSE-logo-design-skill.txt` with any redistribution of the copied files.

## Anti-patterns
- Clip-art literalism or category clichés with no twist; fix by pushing the metaphor or dropping it.
- Generic initials in an unmodified stock font; build custom letterforms or one ownable cut.
- More than three colours, or gradients and shadows rescuing a weak form; go back to black and white.
- Details thinner than about 1/48 of the mark, hairlines, gaps that close at small size.
- Near-miss angles, lumpy curves from many anchors, uneven stroke weights; use exact angles and fewer anchors.
- Building the full kit before the user picked a direction.
- Claiming tests were done without rendering or running the scripts.
- Treating the library as a template.

## Handoffs
- To `design-ui`: final palette and typeface choices to seed `DESIGN.md` and tokens; icon and favicon files for the app shell.
- To `video-lancamento`: SVG masters and colour codes for intros and end cards.
- To `shadcn`: brand colours to map onto the theme variables.
- From `definir-mvp` or the product brief: name, audience and tone for the brief.

## Sources
- [logo-design-skill (kaankiziltug), MIT](https://github.com/kaankiziltug/logo-design-skill) — workflow, references, scripts and templates, read from the local clone `/home/claude/repos/kaankiziltug_logo-design-skill` (SKILL.md, references/, scripts/, LICENSE, TRADEMARKS.md).
- [Upstream LICENSE (MIT)](https://github.com/kaankiziltug/logo-design-skill/blob/main/LICENSE) — copied unmodified into `references/LICENSE-logo-design-skill.txt`.
- [Upstream TRADEMARKS notice](https://github.com/kaankiziltug/logo-design-skill/blob/main/TRADEMARKS.md) — why the logo library is fetched by the user and not redistributed.
- [Next.js docs: favicon, icon and apple-icon metadata files](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/app-icons) — supported file names, types and locations for `favicon`, `icon`, `apple-icon` (fetched).
- [INPI](https://www.gov.br/inpi/pt-br) — Brazilian trademark office, for the clearance search suggestion (page not fetched; the suggestion is general advice, not a legal claim).
