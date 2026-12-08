---
paths:
  - "**/*.html"
  - "**/*.tsx"
  - "**/*.jsx"
  - "**/*.vue"
  - "**/*.component.ts"
  - "**/vite.config.*"
  - "**/angular.json"
  - "**/next.config.*"
---
# Web performance

> Extends `../common/performance.md`. Skills: `performance`, `seo`.

- Targets (Core Web Vitals, p75 of real users): LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1. Measure with Lighthouse/PageSpeed and field data before and after a change.
- Ship less JavaScript: route-level code splitting, lazy-load heavy widgets (charts, editors, maps), tree-shakable imports (`import { x } from 'lib'`, not the whole library), budgets enforced in the build (`angular.json` budgets, bundle analyzer in Vite/Next).
- Images: modern formats (AVIF/WebP), explicit `width`/`height` (no layout shift), `loading="lazy"` below the fold, `fetchpriority="high"` on the LCP image, responsive `srcset`.
- Fonts: `font-display: swap`, preload only the critical font, subset when possible.
- Data: avoid request waterfalls, cache API responses with correct `Cache-Control`/ETags, paginate or virtualise long lists.
- Main thread: no long tasks over 50 ms in interactions; debounce search inputs (~300 ms); move heavy computation to a Web Worker.
