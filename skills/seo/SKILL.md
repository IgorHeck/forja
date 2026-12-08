---
name: seo
description: "SEO for the public pages of a SaaS (landing, pricing, blog, help center) - technical SEO (crawlability, robots.txt, sitemap.xml, canonical URLs, status codes, SSR/SSG in Next.js), Core Web Vitals, metadata (title, description, Open Graph), schema.org JSON-LD (Organization, SoftwareApplication, Breadcrumb; FAQ rich results are no longer shown), hreflang, search-intent content, local SEO for clinics (Google Business Profile) and Search Console. Use to build, audit or plan search visibility. Triggers: SEO, otimização para buscadores, indexação, sitemap, robots.txt, canonical, meta tags, Open Graph, dados estruturados, Core Web Vitals, Search Console, Google Meu Negócio, landing page, blog, structured data, hreflang. Not for - product analytics (analytics-produto), paid ads, pages behind login, general performance (performance)."
license: MIT
metadata:
  department: crescimento-producao
  argument-hint: "[review|plan] <site URL, repo path or page type>"
  forja-version: "0.1.0"
---

# SEO for public pages

This department makes the public side of the product (landing, pricing, blog, help center, clinic pages) discoverable, correctly rendered by crawlers, fast, and described accurately in search results, while the logged-in app stays out of the index. It guarantees crawlable HTML, one canonical URL per page, valid metadata and structured data, passing Core Web Vitals and a monitoring loop in Search Console.

## When to use
- Building or reviewing a landing page, pricing page, blog or help center.
- Choosing rendering (SSG/SSR) and URL structure for public routes in Next.js.
- Setting metadata, Open Graph, sitemap, robots.txt, canonical, JSON-LD.
- Pages not indexed, duplicated URLs, wrong titles in results, slow pages, traffic drop.
- Local visibility for clinics (Google Business Profile).

**Not for:** in-product usage metrics (`analytics-produto`); general front-end performance and bundle work (`performance`); paid acquisition and social campaigns; private routes behind login (they must not be indexed); copywriting strategy beyond intent matching.

## Modes
- **build** — produces rendering and routing choices, metadata helpers, `robots`, `sitemap`, JSON-LD components, content briefs and the Search Console setup.
- **review** — audits SEO in an existing system; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of search visibility for a new project; output follows the Department Plan in the same contract

## Core principles
1. **Crawlers read HTML.** Public content must be present in the server response (SSG/SSR), reachable through real links, and return correct status codes.
2. **One page, one URL.** Duplicates are resolved with redirects and canonical tags, not left for Google to guess.
3. **Content for people first.** Pages should match what searchers want; trying to game ranking with volume or tricks backfires.
4. **Do not index what should be private.** The authenticated app, staging and patient-related pages never appear in search.
5. **Structured data must describe visible content,** and a rich result is never guaranteed; check current guidance before investing.
6. **Measure with real data.** Search Console and field Core Web Vitals, not feelings.

## Workflow (build)
1. **Inventory the public URLs** (landing, pricing, features, blog, help center, legal) and mark everything else (app, admin, API, staging) as non-indexable. Result: a route table with indexable yes/no.
2. **Choose rendering** (rules 1-5) and the URL scheme (rules 6-9).
3. **Implement metadata, canonical and Open Graph** with one helper (rules 17-24).
4. **Generate `robots` and `sitemap`** (rules 10-16) and reference the sitemap.
5. **Add JSON-LD** where valid (rules 25-30) and validate.
6. **Meet Core Web Vitals** (rules 31-35) and test on mobile.
7. **Write content to intent** (rules 36-41): one primary topic per page, with a brief.
8. **Set up Search Console** and Google Business Profile for clinics (rules 43-50); submit the sitemap, verify the domain.
9. **Monitor** monthly: coverage, queries, vitals, status errors.

## Rules

### Rendering and crawlability
1. Render all public marketing, blog and help pages statically (SSG) or on the server (SSR/ISR) so the content is in the initial HTML; in Next.js use Server Components and avoid client-only rendering of main content.
2. Google renders JavaScript in a second step, but still recommends server-side or pre-rendering because it is faster for users and not every bot runs JavaScript; do not depend on client rendering for text, headings or links.
3. Use real `<a href>` links for navigation (Next.js `<Link>` outputs them); Google only follows links of that form. Do not use fragments (`#/route`) for routes.
4. Return correct status codes: 200 for real pages, 301 (or 308) for permanent moves, 404 or 410 for removed pages (never a 200 "not found" page, a soft 404), 503 with `Retry-After` for planned downtime. A 5xx slows crawling and persistent errors drop pages from the index.
5. Keep the authenticated app, admin and API out of the index with an `X-Robots-Tag: noindex` header or `noindex` meta tag, and also behind login; remember that robots.txt alone does not prevent indexing.

### URLs
6. Use short, lowercase, hyphenated, readable URLs in Portuguese for Brazilian audiences (`/precos`, `/blog/como-reduzir-faltas-na-clinica`); one trailing-slash policy, one host (with or without `www`), HTTPS only.
7. Redirect every variant (http to https, www to non-www, trailing slash, uppercase) with a single 301 to the canonical URL.
8. Avoid session ids and tracking parameters in indexable URLs; strip UTM parameters from the canonical.
9. When a page moves, 301 the old URL to the new one and update internal links and the sitemap; keep redirects at least 12 months.

### robots.txt and sitemap
10. Serve `/robots.txt` at the root; use it to manage crawl load and block non-public areas (`/app/`, `/api/`, `/admin/`), never to hide pages from search, because a blocked URL can still be indexed without its content. Use `noindex` on pages that must not appear, and do not block them in robots.txt or Google never sees the tag.
11. Do not block CSS, JS or images that pages need to render; blocked pages are not rendered.
12. In Next.js generate `app/robots.ts` and `app/sitemap.ts` from the route table (file conventions that output `/robots.txt` and `/sitemap.xml`).
13. List only canonical, indexable, 200 URLs in `sitemap.xml`, absolute and UTF-8; maximum 50,000 URLs or 50 MB uncompressed per file, with an index file beyond that.
14. Set `lastmod` only when content changes meaningfully and accurately; Google ignores `priority` and `changefreq`, so leave them out.
15. Reference the sitemap in `robots.txt` (`Sitemap: https://example.com/sitemap.xml`) and submit it in Search Console; submission is a hint, not a guarantee.
16. Generate sitemaps from the database or content source automatically (blog posts, help articles), not by hand.

### Metadata
17. Give every page a unique `<title>` of roughly 50-60 characters that names the page's topic first and the brand last (`Agenda online para clínicas | NomeProduto`); avoid boilerplate and keyword stuffing. Google may rewrite titles.
18. Give every page a unique meta description of about 120-160 characters that summarises the page and invites the click; Google may use it as a snippet when it fits the query, and truncates by device width, with no strict limit.
19. Exactly one `<h1>` per page, close to the title in meaning; use headings in order for structure.
20. Set `rel="canonical"` as an absolute URL on every indexable page, including a self-referencing one; keep canonical, sitemap and redirects consistent, and put the canonical in the initial HTML, not injected by JavaScript.
21. Set `metadataBase` once in the root layout and per-page `alternates.canonical` in Next.js; use `generateMetadata` for dynamic routes (blog posts, help articles) and memoize the data fetch shared with the page.
22. Add Open Graph and Twitter tags (`og:title`, `og:description`, `og:image` 1200x630, `og:url`, `og:locale` `pt_BR`) so shared links look right; Next.js can generate images with `opengraph-image`.
23. Set `<html lang="pt-BR">`; use `noindex` on thin or duplicate pages (internal search results, tag pages with little content, filter combinations).
24. Add a favicon and a web app manifest; use descriptive `alt` text for images and descriptive file names.

### Structured data
25. Use JSON-LD (Google's recommended format) rendered in the server HTML; it must describe content visible on the page, and the page must be accessible to Google (not blocked, not noindex, not behind login).
26. Sanitize the JSON when injecting in React: replace `<` with `<` after `JSON.stringify` to prevent script injection; type payloads with `schema-dts` if desired.
27. Use `Organization` (name, url, logo, contact, `sameAs` social profiles) on the home page; `BreadcrumbList` on deep pages; `Article`/`BlogPosting` on blog posts with author and dates.
28. Use `SoftwareApplication` for the product only if you can satisfy Google's requirements: `name`, `offers.price` (0 if free) and a genuine `aggregateRating` or `review`; never fabricate ratings. Without real reviews, the markup brings no rich result and can violate guidelines; keep the page content clear instead.
29. FAQ markup: Google's FAQ rich result documentation was deprecated in May 2026 and removed in June 2026, with the feature no longer shown in search. Do not add `FAQPage` for rich results; keep a visible FAQ section for users, and recheck Google's documentation before relying on it.
30. Validate with the Rich Results Test and the Schema Markup Validator before release, and watch the rich result reports in Search Console after deployment.

### Core Web Vitals and performance
31. Target "good" at the 75th percentile of real users, mobile and desktop separately: LCP at most 2.5 s, INP at most 200 ms, CLS at most 0.1; all three must pass.
32. For LCP: serve the hero image with `next/image` marked as the priority/preloaded image (the prop name depends on your Next.js version, check its docs), correct dimensions and modern formats (AVIF/WebP), preload the LCP resource, avoid client-rendered hero text, use a CDN and cache static HTML.
33. For INP: keep main-thread work short, load third-party scripts (chat, analytics, tag managers) after interaction or with `afterInteractive`/`lazyOnload`, and avoid heavy hydration on marketing pages.
34. For CLS: set width and height on images and embeds, reserve space for banners (cookie consent) and use `font-display: swap` with `next/font` to avoid layout shifts.
35. Test lab data (Lighthouse/PageSpeed Insights) in CI, but judge by field data (Chrome UX Report, Search Console Core Web Vitals report).

### Content and intent
36. Define one primary search intent per page (informational, commercial, transactional, navigational) and shape the page to answer it; do not make a page compete with another on the same topic (cannibalisation).
37. Write for people: first-hand experience, clear answers, real depth, author and update dates that reflect real changes; avoid mass-produced, automated or thin content and fake "freshness" edits.
38. For health-related topics, content must be accurate and consistent with expert consensus; have a qualified health professional review clinical claims and show their credentials, and avoid promising results.
39. Build a simple topic map: landing (product), solution pages per specialty (dermatologia, odontologia, fisioterapia...), comparison and pricing pages, blog guides answering real questions from `feedback-clientes` and support, help-center articles for how-to queries.
40. Link internally with descriptive anchor text from blog and help pages to product pages; every page reachable within 3 clicks from the home page.
41. Check intent by looking at the current results for the target query before writing; match the dominant format (guide, list, tool, comparison).

### Internationalization
42. Multilingual only if you serve distinct audiences: use separate URLs per language (`/pt-br/`, `/en/`), never auto-redirect by IP; add `hreflang` annotations (`pt-BR`, `en`, `x-default`) listing every version including itself, reciprocal on all pages. Use ISO 639-1 language and optional ISO 3166-1 region codes; a region alone is invalid. Skip hreflang entirely for a Brazil-only site.

### Local SEO for clinics (note)
43. For each clinic location create and verify a Google Business Profile with accurate name, address, phone, hours, category and services; keep it consistent with the website and other listings.
44. Local ranking depends on relevance, distance and prominence; complete profiles, reviews and replies, photos and links help, and there is no paid way to rank higher in the local results.
45. Put the clinic's name, address and phone as visible text on a location page, with `LocalBusiness` or `MedicalClinic` JSON-LD matching the profile exactly, and embed the map.
46. Follow professional advertising rules when describing services and results (for example medical councils' rules) and obtain consent before showing patient reviews or photos; check the regulator's current rules (open question: confirm with CFM/CRO guidance for each profession).

### Monitoring
47. Verify the domain property in Search Console (DNS verification), submit the sitemap, and review monthly: Page indexing (errors, excluded), Performance (queries, pages, CTR), Core Web Vitals, rich results and manual actions.
48. Use the URL Inspection tool to test live URLs and request indexing for key new pages; do not request indexing in bulk.
49. Set alerts for sudden drops in indexed pages, spikes in 404/5xx, or CWV regressions; compare before/after when changing templates, and keep a change log of SEO-relevant releases.
50. Keep staging out of the index (password, `noindex` header, robots block) and make a deploy check that fails if production serves `noindex` on public pages.

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Main content of public pages is in the initial HTML | `curl -s URL` and look for the h1 and body text | high |
| 2 | Internal navigation uses `<a href>` | inspect HTML and links | medium |
| 3 | Status codes correct (200, 301, 404/410), no soft 404 | `curl -I` samples; Search Console reports | high |
| 4 | Authenticated app, admin and staging are not indexable | check noindex headers, login walls, robots | critical |
| 5 | `robots.txt` exists, blocks private areas, lists the sitemap, does not block needed assets | open `/robots.txt` | high |
| 6 | `sitemap.xml` contains only canonical, indexable, 200 URLs | fetch and sample | medium |
| 7 | Each page has a unique title and description | crawl, check duplicates | medium |
| 8 | One `<h1>` per page | crawl | low |
| 9 | Canonical is absolute, self-referencing and in the initial HTML | view source | high |
| 10 | URL variants redirect with one 301 | test http, www, slash, uppercase | medium |
| 11 | Open Graph tags and image present | social preview or view source | low |
| 12 | `lang` set; hreflang only if multilingual and reciprocal | view source | low |
| 13 | JSON-LD valid, visible-content based, sanitized | Rich Results Test; check injection code | medium |
| 14 | No fabricated ratings or reviews in markup | read structured data | high |
| 15 | No reliance on FAQ rich result | grep `FAQPage` | low |
| 16 | LCP, INP, CLS pass at p75 on mobile | Search Console CWV or PageSpeed field data | medium |
| 17 | Images sized, optimised, lazy except LCP | inspect `next/image` usage | medium |
| 18 | Third-party scripts do not hurt INP | Lighthouse and trace | medium |
| 19 | Search Console verified, sitemap submitted | check access | medium |
| 20 | Indexing coverage reviewed; key pages indexed | Search Console | medium |
| 21 | One intent per page, no cannibalisation | compare queries per page | low |
| 22 | Health claims reviewed by a professional | read pages | high |
| 23 | Google Business Profile verified and consistent with the site (clinics) | check profile and NAP | medium |
| 24 | Production does not serve `noindex` on public pages | deploy check, fetch headers | critical |

## Plan: what this department delivers
**Foundation**
- Route table (indexable vs private), rendering choice (SSG/ISR for public pages), URL scheme, canonical host, `robots.ts`, `sitemap.ts`, metadata helper with titles, descriptions, canonical and OG; noindex on the app and staging.

**MVP**
- Landing, pricing and one page per target specialty with intent-driven copy; Organization and BreadcrumbList JSON-LD; Core Web Vitals pass on mobile; Search Console and Business Profile set up; first 5-10 help articles.

**Growth**
- Blog programme tied to real customer questions; comparison pages; internal-linking review; hreflang and English version if needed; monthly Search Console review; CWV budget in CI; link-earning (partners, associations).

**Decisions the user usually has to make:** subdomain vs subfolder for blog and help center (recommend subfolders on the main domain); languages; whether the help center is public (recommend yes); who writes and clinically reviews content; local pages per clinic.

**Dependencies:** `react-boas-praticas` (rendering, performance), `containers-ambientes` and `cache` (redirects, headers, CDN), `analytics-produto` (privacy-friendly site analytics, consent), `lgpd` (cookie banner effect on CLS and consent), `notas-cliente` (public changelog page), `feedback-clientes` (content ideas).

## Anti-patterns
- Client-only rendering of landing pages - SSG/SSR the content.
- Using robots.txt to hide pages - use `noindex` or login.
- Same title and description on every page - generate unique ones.
- Sitemaps listing redirects, noindex and 404 URLs - list only canonical 200 URLs.
- Fake star ratings in `SoftwareApplication` - use real reviews or none.
- FAQPage markup for rich results - the rich result is no longer shown.
- Keyword stuffing and mass AI articles - answer real questions with real expertise.
- One page targeting ten topics - one intent per page.
- Cookie banner pushing content down - reserve space to avoid layout shift.
- Indexed staging site - protect it and check headers on deploy.

## Handoffs
- `react-boas-praticas` receives: rendering mode per route, metadata helper, image and font rules.
- `containers-ambientes` receives: redirects, HTTPS, headers (`X-Robots-Tag`), staging protection; `cache` receives: CDN caching of static HTML.
- `analytics-produto` receives: public-site analytics choice (cookieless) and conversion events from landing to signup.
- `lgpd` receives: tools and cookies used on public pages.
- `feedback-clientes` provides: questions for content; `notas-cliente` provides: the public changelog URL.

## Sources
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
