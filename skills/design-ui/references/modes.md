# Surface modes (decide before designing)

Choose the mode from the surface being requested, not from the product. The mode sets how bold the design may be. Store it in the surface brief. Adapted from Impeccable's four visitor modes (Apache-2.0).

| Mode | The visitor... | Examples | Ambition shows as |
| --- | --- | --- | --- |
| **Persuade** | decides and acts | landing page, pricing, marketing, clinic public site | bold, distinct point of view; real imagery; one memorable move |
| **Operate** | completes a task | dashboard, agenda, patient chart, forms, admin, settings | precision, scanability, consistency, known patterns |
| **Read** | understands something | docs, help centre, article, terms, privacy policy | structure for comprehension, calm column, wayfinding |
| **Experience** | is inside the work | portfolio, gallery, showcase | the artifact leads, the interface recedes |

## Operate (most of a clinic SaaS)
- The page is first a working product of its category; the visual identity serves it. Identity lends type, palette, density and one signature move; it never supplies the layout, navigation model or controls.
- Use standard controls the user already knows: buttons, tabs, inputs, selects, filters, tables with sortable headers, navigation that reads as navigation. A screen an engineer cannot build from standard components is a picture, not a product.
- Colour does real jobs: a committed shell, state colours, data series, selection. A grey screen with one accent is the category default without polish, not restraint.
- Work from realistic content: real field names, plausible patient names and dates, long values, empty and error states. Never lorem ipsum tiles.
- A headline number that changes over time shows its recent history.
- Density: let the user choose compact or comfortable where tables dominate. Keep one primary action per view.
- Self-check: cover the logo; does it read as a product of its category, could a user do the task from it, is it as clean as the category standard and more distinctive?

## Persuade
- Open with the offer made intelligible and desirable, one clear action in its working form (for a clinic: bookable slots or a booking button, not a link elsewhere), and one thing only this product can prove.
- Spend boldness in one place; keep everything around it disciplined. The world may carry the page, never be a picture of it: the parts (navigation, copy, actions) still work as a page.
- Avoid the template: split hero with a badge row, centred headline over a row of equal cards.

## Read
- A frame the identity owns (masthead, rail, ground, openers, code and table styling) around a calm reading column: reading face, real contrast, 60 to 75 characters measure, body about 16 px.
- Never replace navigation with something to learn; always show where the reader stands and the way forward.
- Monospace for code and parameters only, not for running text or headings.
- Legal pages (privacy, terms): plain structure, headings, dates of last update, no decoration competing with the text.

## Experience
- The work leads from the first viewport; chrome recedes; controls stay discoverable and keyboard reachable.

## How the mode changes sub-commands
- `animate`: Persuade and Experience may carry voice in motion; Operate and Read use motion for feedback, state and continuity only.
- `colorize`: Persuade may let colour own large areas; Operate uses colour for action, selection, status, wayfinding; rarity gives an accent its force.
- `typeset`: Operate and Read favour one well-tuned family and a fixed scale; Persuade may use display type decisively.
- `layout`: Operate and Read keep predictable structure and stable density; Persuade may be asymmetric if earned.
- `delight`: in Operate concentrate it at meaningful moments (first use, completion, recovery); reliability carries the rest.
