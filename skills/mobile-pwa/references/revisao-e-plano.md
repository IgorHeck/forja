# Mobile e PWA — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | The mobile approach is documented with reasons | read docs/README | medium |
| 2 | Manifest has name, 192/512 icons, start_url, display, maskable icon | open `manifest.webmanifest`, Lighthouse | medium |
| 3 | HTTPS everywhere, no mixed content | browser console, `curl -I` | high |
| 4 | A service worker exists with a per-route strategy | read `sw.js` / Workbox config | medium |
| 5 | Old caches are deleted on activate; update prompt exists | read the SW | medium |
| 6 | No personal/health data in HTTP cache or unencrypted local storage | inspect Cache Storage, IndexedDB | critical |
| 7 | Offline writes use an outbox with idempotency keys | read sync code | medium |
| 8 | Push permission is asked after a user gesture, payloads carry no personal data | read the subscribe flow and sender | high |
| 9 | iOS push/install limits are handled with fallbacks | test on iPhone, read docs | medium |
| 10 | Tokens live in secure store (native) or HttpOnly cookies (web) | grep AsyncStorage/localStorage | critical |
| 11 | `eas.json` has development, preview, production profiles | read the file | low |
| 12 | Runtime version policy set; OTA only changes JS/assets | read `app.config` and update scripts | high |
| 13 | Version code/build number increments automatically | check `autoIncrement` or CI | low |
| 14 | Deep links use https universal/app links with verified association files | fetch `.well-known` files | medium |
| 15 | Link parameters validated; login required for personal data | read link handlers | high |
| 16 | Tested on a low-end Android and throttled network | ask for evidence/test notes | medium |
| 17 | Performance budgets exist and are checked in CI | read CI, Lighthouse config | low |
| 18 | Remote session revocation and short token life exist | read auth code | high |
| 19 | Privacy policy link and store data-safety answers are accurate | read store listings | medium |
| 20 | Crash reporting and Android vitals are monitored | check Sentry/Play Console | medium |
| 21 | Web and mobile share validation and API types | inspect packages | low |
| 22 | Secrets are not bundled in the client | grep bundle/config for keys | critical |

## Plan: what this department delivers
- **foundation:** approach decision record (web vs PWA vs Expo), responsive layouts, HTTPS, performance budget, device test matrix with one low-end Android.
- **mvp:** manifest and icons, service worker with app-shell caching, install prompt UX, offline read of key screens, secure session handling, web push for Android/desktop with iOS fallback via email/WhatsApp.
- **growth:** offline writes with sync and conflict rules, Expo app (EAS Build/Submit/Update) if a native need appears, deep links, staged rollouts, Android vitals tracking.
- **Decisions for the user:** PWA only vs add Expo (recommended: PWA first), what works offline (recommended: read agenda and patient summary, queue simple notes), whether push is needed on iOS (recommended: do not depend on it; use WhatsApp/email for appointment reminders).
- **Dependencies:** `backend-integracoes` (push sender, sync endpoints, idempotency), `seguranca-conformidade` (offline data, LGPD), `produto` skills (UX), `infra-operacao` (CDN, crash reports), `qualidade` (device tests, Lighthouse CI).
