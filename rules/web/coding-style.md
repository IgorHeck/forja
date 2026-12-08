---
paths:
  - "**/*.html"
  - "**/*.css"
  - "**/*.scss"
  - "**/*.sass"
  - "**/*.less"
  - "**/tailwind.config.*"
---
# Web (HTML and CSS)

> Extends `../common/coding-style.md`. Skills: `design-ui`, `shadcn`, `seo`, `mobile-pwa`.

- Semantic HTML first: `header`, `nav`, `main`, `section`, `article`, `footer`, `button` for actions, `a` for navigation, `label` tied to every input, one `h1` per page and ordered headings.
- Use the project's design tokens (CSS custom properties, Tailwind theme, design system) for colors, spacing, radius and typography; no hard-coded one-off values.
- Mobile first: layouts with flexbox/grid, `min-width` media queries or container queries; no fixed widths that break at 360 px; touch targets at least 44×44 px (24×24 minimum per WCAG 2.2).
- Avoid `!important` and deep selector chains; keep specificity low (BEM, CSS Modules, utility classes — whatever the project uses).
- Respect `prefers-reduced-motion` and `prefers-color-scheme` when the app supports themes.
- Forms: correct `type`/`inputmode`/`autocomplete` attributes (`email`, `tel`, `inputmode="numeric"` for CPF/CEP), visible labels (placeholder is not a label), errors next to the field and announced.
- Brazilian formats: dates `dd/mm/aaaa`, currency `R$ 1.234,56` via `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`, phone and CPF masks that do not block paste.
