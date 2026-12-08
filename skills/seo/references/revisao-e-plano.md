# SEO for public pages — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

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
