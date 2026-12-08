# SEO for public pages — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [Google Search Central - Introduction to robots.txt](https://developers.google.com/search/docs/crawling-indexing/robots/intro) - robots.txt manages crawling, is not a way to keep pages out of Google; use noindex.
- [Google - Build and submit a sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) - formats, 50 MB/50,000 URL limit, absolute URLs, lastmod, ignored priority and changefreq, submission as a hint.
- [Google - Consolidate duplicate URLs](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls) - redirects, rel=canonical, self-referencing, absolute URLs, consistency.
- [Google - JavaScript SEO basics](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics) - rendering, SSR/pre-rendering recommendation, `<a href>` links, soft 404s in SPAs.
- [Google - HTTP status codes and network errors](https://developers.google.com/search/docs/crawling-indexing/http-network-errors) - handling of 200, redirects, 404/410, 5xx, soft 404.
- [Google - Title links](https://developers.google.com/search/docs/appearance/title-link) - title element best practices.
- [Google - Snippets and meta descriptions](https://developers.google.com/search/docs/appearance/snippet) - unique descriptions, no length limit, truncation.
- [Google - Intro to structured data](https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data) - JSON-LD recommended, visible content, Rich Results Test.
- [Google - Structured data search gallery](https://developers.google.com/search/docs/appearance/structured-data/search-gallery) - supported types (Organization, Software app, Breadcrumb, Article, Local business).
- [Google - Software app structured data](https://developers.google.com/search/docs/appearance/structured-data/software-app) - required name, offers.price, rating or review.
- [Google - FAQ structured data](https://developers.google.com/search/docs/appearance/structured-data/faqpage) - page carries the May and June 2026 deprecation and removal entries for the FAQ rich result.
- [Google - Localized versions (hreflang)](https://developers.google.com/search/docs/specialty/international/localized-versions) - methods, self-reference, return links, x-default, language and region codes.
- [Google - Creating helpful, reliable, people-first content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content) - people-first content, E-E-A-T, YMYL accuracy for health.
- [Google - Get started with Search Console](https://developers.google.com/search/docs/monitor-debug/search-console-start) - verification, performance, indexing, sitemaps, CWV and URL Inspection reports.
- [web.dev - Web Vitals](https://web.dev/articles/vitals) - LCP, INP, CLS thresholds at the 75th percentile.
- [Next.js - Metadata and OG images](https://nextjs.org/docs/app/getting-started/metadata-and-og-images) - `metadata`, `generateMetadata`, `robots`, `sitemap` and OG image file conventions.
- [Next.js - JSON-LD guide](https://nextjs.org/docs/app/guides/json-ld) - script-tag approach, `<` sanitization, `schema-dts`.
- [Google Business Profile Help - Improve your local ranking](https://support.google.com/business/answer/7091) - relevance, distance, prominence, verification, no paid ranking.
