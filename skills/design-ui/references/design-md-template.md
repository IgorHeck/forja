# DESIGN.md: the design-system record

`DESIGN.md` at the repository root is the single written source of truth for how the product looks and behaves. If it exists it overrides every default in this skill (never the accessibility rules). Refinement preserves it; only an explicit redesign replaces it. The structure follows the format used by Impeccable and the Stitch/DESIGN.md convention: machine-readable tokens in YAML frontmatter, human guidance in eight sections.

## Rules
1. Never silently overwrite an existing file: show it, then ask refresh, overwrite or merge.
2. Tokens in frontmatter must match the code (`globals.css`, `tailwind` theme, shadcn variables). The code is the runtime truth; the file documents and constrains it. When they drift, `document` refreshes the file.
3. Colours may use any valid CSS colour; keep the project's own format (hex, OKLCH) as the normative value.
4. Component tokens are limited to: `backgroundColor`, `textColor`, `typography`, `rounded`, `padding`, `size`, `height`, `width`. Shadows, motion and focus rings go in the prose sections.
5. Omit sections that do not apply; do not invent rules.
6. Keep it short enough to maintain (about 80 to 150 lines).

## Template
```markdown
---
name: <Product>
description: <one sentence: what it is and who uses it>
mode: operate            # persuade | operate | read | experience (per surface if mixed)
colors:
  primary: "oklch(0.55 0.12 230)"
  on-primary: "#FFFFFF"
  background: "#FFFFFF"
  foreground: "#0F172A"
  muted: "#F1F5F9"
  border: "#E2E8F0"
  destructive: "#B42318"
  success: "#067647"
  warning: "#B54708"
typography:
  display: { fontFamily: "<Family>", fontSize: "2.25rem", fontWeight: 600, lineHeight: 1.15 }
  body:    { fontFamily: "<Family>", fontSize: "1rem", fontWeight: 400, lineHeight: 1.6 }
rounded: { sm: "4px", md: "8px", lg: "12px" }
spacing: { sm: "8px", md: "16px", lg: "24px" }
components:
  button-primary: { backgroundColor: "{colors.primary}", textColor: "{colors.on-primary}", rounded: "{rounded.md}", height: "40px" }
---

## Overview
Product, audience, tone in 3 to 5 lines. Surface modes used (see skill modes).

## Colors
Roles and when to use each. Contrast pairs verified (list ratios). Dark mode values or "not offered".

## Typography
Families and why, scale, pt-BR checks, numerals (tabular for tables), loading method (`next/font`).

## Layout
Grid, container width, spacing scale, breakpoints, density options, navigation model.

## Elevation & Depth
Shadows (offset and blur), borders, overlays, z-index layers.

## Shapes
Radius per nesting level, icon library and stroke weight, imagery treatment.

## Components
Per component: variants, states (hover, focus, disabled, loading, error), behaviour notes, which shadcn primitive it wraps.

## Do's and Don'ts
Specific to this product (e.g. "Do show the patient's name and birth date on every clinical screen", "Don't use red for non-error emphasis").

## Known gaps
What is not yet designed or verified.
```

## Tokens to code
- Tailwind v4 or shadcn: map every colour role to the CSS variables in the global stylesheet (`--primary`, `--primary-foreground`, `--background`, `--foreground`, `--muted`, `--border`, `--destructive`, `--ring`, `--chart-*`) and expose custom ones through `@theme inline` (see `shadcn`).
- Check each foreground/background pair for contrast before committing; record the ratios in the Colors section.
- Version the file with the code; changes to `DESIGN.md` go through review like code.

## When to run `document`
New coherent system without a file; stale file after drift; before a large redesign (to capture the current state); after the first implementation of a new direction.
