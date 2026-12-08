---
name: mobile-pwa
description: "Phones: PWA (manifest, service worker, offline, install) or a mobile app decision. Triggers: PWA, app no celular, mobile, offline, instalar no celular."
license: MIT
metadata:
  department: opcionais
  argument-hint: "[review|plan] <app, platform or feature>"
  forja-version: "0.3.0"
---

# Mobile e PWA

This department gets the product into users' pockets with the lightest approach that meets the need. It guarantees an explicit choice between responsive web, PWA and native, a working install and update path, honest offline behaviour, secure handling of tokens and local data, and acceptable speed on cheap Android phones.

## When to use
- The user asks for an app, "works on the phone", install to home screen, offline mode, push notifications or store publishing.
- Choosing between PWA and React Native/Expo for a new product (for example patient app or clinic staff app).
- An existing mobile web or app has install, update, push, deep-link, security or performance problems.

**Not for:** backend APIs and queues (`backend-integracoes`), UI design system and UX (`produto` skills), general web performance and security audits (`qualidade`, `seguranca-conformidade`). If the product will only ever be used on desktop, report NOT APPLICABLE and name the trigger ("applies once users need the product on phones or offline").

## Modes
- **build** — decides the approach and implements PWA or Expo setup, offline, push, links, store release
- **review** — audits mobile readiness of an existing web or mobile app; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of mobile for a new project; output follows the Department Plan in the same contract

## Core principles
1. **Lightest option that meets the need.** Responsive web first, PWA when install/offline/push helps, native only when a capability or store presence requires it.
2. **The audience decides.** In Brazil, Android is about 88% of mobile OS share (StatCounter, Nov 2026), many devices are low-end and networks are uneven, so test on those, not on a flagship.
3. **Offline is a product decision**, not a toggle: choose what works offline, how conflicts resolve, and what must never be stored on the device.
4. **One codebase where it pays.** Share logic, types, API clients and validation; do not force-share UI that must feel native.
5. **Mobile data is exposed data.** Phones get lost; tokens and health data need device-level protection and remote revocation.
6. **Ship updates safely.** Know what can go over the air and what needs a store review.

## Workflow (build)
1. **Gather needs**: users and devices, offline need, push need, camera/biometrics/Bluetooth, store requirement, team skills. Result: a requirement list marked must/should.
2. **Choose the approach** with the decision table (Rules 1). Result: one recommended option plus the trigger to migrate later.
3. **If PWA**: manifest, HTTPS, service worker, caching strategy per route, offline data plan, install UX, push if needed (Rules 2–4).
4. **If Expo/React Native**: project setup, shared packages, `eas.json` profiles, runtime version policy, deep links, secure storage (Rules 5–8).
5. **Secure it** (Rules 9) and **optimise for low-end Android** (Rules 10).
6. **Test on real devices**: one low-end Android, one recent Android, one iPhone; on throttled network and airplane mode.
7. **Release**: PWA by deploy plus service-worker update flow; native through EAS Build then EAS Submit, with a staged rollout.
8. **Report**: approach, what works offline, what is not supported (iOS limits), next steps.

## Rules

### 1. PWA vs React Native/Expo vs responsive web
| Need | Responsive web | PWA | Expo / React Native |
| --- | --- | --- | --- |
| Reach, no install, links from WhatsApp/email | best | best | needs install |
| Home-screen icon, standalone window | no | yes | yes |
| Offline reading and light offline writing | no | yes (with limits) | yes |
| Push notifications | no | Android yes; iOS only when installed (verify) | yes (APNs/FCM) |
| Background tasks, Bluetooth, deep device APIs, widgets | no | limited | yes |
| Store presence/discovery | no | limited | yes |
| Update speed | instant | instant (SW update cycle) | OTA for JS only, binaries via stores |
| Cost and team | lowest | low | highest (two store accounts, builds) |

1. Default recommendation for a clinic SaaS: responsive web now, PWA for staff and patient convenience (install, offline agenda), Expo only when a native-only need (background sync, biometrics beyond WebAuthn, store listing demanded by customers) appears.
2. Choose Expo when the team already knows React and needs native modules, and plan for two store accounts (Apple Developer Program, Google Play Console) and review delays.
3. Do not build a native shell around a website just to be "in the store"; stores may reject thin wrappers and you inherit the cost of both.

### 2. PWA requirements
1. Serve everything over HTTPS (localhost allowed for development); include `<link rel="manifest" href="/manifest.webmanifest">` on every page.
2. Chromium install criteria for the manifest: `name` or `short_name`, `icons` with at least a 192 px and a 512 px entry, `start_url`, `display` of `standalone`, `fullscreen`, `minimal-ui` or `window-controls-overlay`, and `prefer_related_applications` absent or false. Also add a maskable icon and `theme_color`, `background_color`, `scope` and a stable `id`.
3. A service worker is not required to be installable, but is required for offline and push; ship one anyway.
4. Chrome fires `beforeinstallprompt` after engagement conditions are met; capture it and show your own install button at a good moment. Safari on iOS has no `beforeinstallprompt`: show instructions for Share > Add to Home Screen.
5. iOS 26 reportedly opens sites added to the Home Screen as web apps by default (user can switch it off); do not depend on this for push, test it.
6. Test with Lighthouse and the browser's Application panel; also test the installed app, not only the tab.

### 3. Service worker and offline
1. Choose a strategy per request type: cache first for the versioned app shell and static assets; stale-while-revalidate for content where speed and fair freshness matter; network first for data where freshness matters but a stale copy beats nothing; network only for what must never be stale (payments, availability, anything legally time-sensitive).
2. Never cache `POST` requests or responses with personal or health data in the HTTP cache; store such data deliberately in IndexedDB (rule 4).
3. Version caches (`app-shell-v12`) and delete old ones in `activate`; use Workbox (precaching, routing, expiration plugins) rather than hand-rolled caching for non-trivial apps.
4. Plan the update flow: a new service worker waits until old tabs close; show an "update available, reload" prompt and call `skipWaiting` only through that user action.
5. Clone responses before caching; handle `QuotaExceededError` on every write.
6. Show offline state in the UI and queue writes (outbox in IndexedDB) with idempotency keys; sync on reconnect, using Background Sync where supported with a foreground fallback.
7. Define conflict rules up front (last write wins only for harmless fields; otherwise show a merge or reject with explanation).

### 4. Local storage and quotas
1. Use Cache Storage for assets, IndexedDB (through a wrapper such as `idb`) for data, OPFS for files; avoid localStorage (synchronous, about 5 MB, strings only) and cookies for app data.
2. Safari allows roughly 1 GB and caps script-writable storage at 7 days of no use for sites in the browser; installed home-screen apps are exempt. Treat local data as a cache that can vanish; the server is the source of truth.
3. Request persistent storage (`navigator.storage.persist()`) for data that must survive, and check `navigator.storage.estimate()`.
4. For health data offline: store the minimum, encrypt sensitive fields with a key not kept next to the data (WebCrypto, key derived after login), set an expiry, wipe on logout, and decide this with `seguranca-conformidade`.

### 5. Push notifications
1. Web Push works with the Push, Notifications and Service Worker APIs and VAPID keys; send from the server with a library such as `web-push`; store subscriptions per user and device, delete on 404/410.
2. iOS and iPadOS (16.4 and later): push works only for web apps added to the Home Screen with a manifest `display` of `standalone` or `fullscreen`, and permission must be requested in response to a user gesture. Verify the current Apple documentation and the user's iOS version before promising iOS push; the sources read here were the 16.4 announcement and secondary articles.
3. Ask permission in context (after a user action that explains the value), never on first load; one denied prompt is hard to undo.
4. Keep payloads small and free of personal or health data ("You have a new message"), because push passes through third-party services; fetch the detail after opening.
5. Offer in-app notification settings; fall back to email or SMS/WhatsApp for critical reminders (appointments), since push delivery is best effort.
6. In native apps use Expo Notifications with APNs and FCM credentials configured through EAS.

### 6. Expo and React Native basics
1. Create the app with `npx create-expo-app`, use Expo Router for file-based navigation, and keep native config in `app.json`/`app.config.ts`; prefer config plugins over editing native folders.
2. Use EAS Build (`eas build --platform android|ios|all`) with profiles in `eas.json`: `development` (dev client), `preview` (`"distribution": "internal"` for testers, APK or ad hoc), `production` (store builds). Keep credentials managed by EAS unless a policy requires otherwise.
3. Submit with EAS Submit (`eas submit --platform <p> --latest`): every upload needs a new `android.versionCode` / `ios.buildNumber`; Play requires the app to exist in Play Console and signing with an upload keystore, with CI needing a Google service account key; Apple builds land in TestFlight and still need metadata, screenshots and App Review. New Play apps first go to internal testing.
4. Use EAS Update for over-the-air fixes: it can change JavaScript, styles, images and copy, but not native code, permissions, the SDK version or anything needing a new binary. Publish to a channel (`eas update --channel production`); users get it on next launch; rollback by republishing a previous update.
5. Set a runtime version policy so updates only reach compatible binaries: `appVersion` (bump with native changes) or `fingerprint` (automatic, more builds). Any native change requires a new build before publishing an update.
6. Check each store's current rules before relying on OTA for large behaviour changes; do not use OTA to change the app's primary purpose (verify Apple and Google policies).
7. Roll out in stages (Play staged rollout, TestFlight phased release) and watch crash reports before 100%.

### 7. Sharing code with web
1. Use a monorepo (pnpm workspaces or Turborepo): `packages/core` (types, Zod schemas, API client, business rules), `apps/web`, `apps/mobile`.
2. Share logic and validation, not UI; if UI is shared, use a cross-platform kit consciously and accept platform-specific screens.
3. Generate the API client from one contract (OpenAPI or tRPC) so web and mobile cannot drift.
4. Keep auth flows platform-appropriate: cookies for web, tokens in secure storage for native.

### 8. Deep links
1. Prefer universal links (iOS) and App Links (Android) over custom schemes: they use https URLs of your domain and fall back to the website when the app is not installed. Custom schemes (`myapp://`, set by `scheme` in app config) are fine for development and as a backup.
2. Host the association files on your domain (`/.well-known/apple-app-site-association` and `/.well-known/assetlinks.json`); the exact format must be taken from Apple and Android docs (not verified in this pass).
3. Map URL paths to screens one to one with the web routes, so a link from email, WhatsApp or SMS opens the same thing everywhere.
4. Validate every parameter from a link as untrusted input and require login before showing personal data.
5. Test with `npx uri-scheme open <url> --android|--ios` for schemes and on real devices for universal links.

### 9. Mobile security
1. Store tokens in the platform secure store: `expo-secure-store` (Android Keystore-encrypted storage, iOS Keychain); never in AsyncStorage, localStorage or logs. Values are small: iOS has refused values above about 2 KB, so store keys and tokens, not documents.
2. For sensitive actions use `requireAuthentication` (biometric/passcode); note that on enrolment changes the key is invalidated, so handle the error and re-login.
3. Use short-lived access tokens with refresh tokens, rotate on use, support remote revocation (logout all devices) and bind sessions to device records.
4. Use HTTPS only; consider certificate pinning only with a rotation plan, as a wrong pin bricks the app.
5. Do not ship secrets in the app bundle (API keys that grant more than public access); anything in the bundle is readable.
6. Turn off screenshots or blur the app switcher snapshot on screens with health data when the risk assessment asks for it; auto-lock after inactivity.
7. For the PWA, the same: short sessions, HttpOnly Secure SameSite cookies, no tokens in localStorage.
8. Apply LGPD: ask permissions (camera, location, notifications) in context, minimise collected data, publish a privacy policy link required by both stores, and complete the store data-safety forms accurately.

### 10. Performance on low-end Android
1. Set budgets: JS under about 170 KB gzip for the first load of a web route, LCP under 2.5 s on a throttled "Slow 4G" profile with 4x CPU slowdown, interaction latency under 200 ms.
2. Test on a real low-end device (2–3 GB RAM) or emulate CPU throttling; watch memory and jank, not only load time.
3. Web: code-split by route, lazy-load heavy components, serve modern image formats with explicit sizes, avoid large client-side libraries (dates, charts) on the first screen, virtualise long lists.
4. React Native: use the Hermes engine (default in Expo), `FlashList` or virtualised lists, avoid inline heavy computations during render, memoise only where profiling shows a gain, keep images resized.
5. Reduce data use: compress responses, paginate, send deltas, honour `Save-Data`; many users are on prepaid plans.
6. Keep the APK/AAB small and track Android vitals in Play Console: Play flags apps above roughly 1.09% user-perceived crash rate or 0.47% ANR rate overall (8% per phone model) and may reduce visibility.

## Review and plan modes
In **review** or **plan** mode, read `references/revisao-e-plano.md` (checklist with severities and the deliverables per phase). Do not load it for build work.

## Anti-patterns
- Building native first for a CRUD product; start with responsive web or a PWA.
- Caching authenticated API responses blindly; choose per route and exclude personal data.
- Asking for push permission on first load; ask in context.
- Storing JWTs in localStorage or AsyncStorage; use secure store or HttpOnly cookies.
- Assuming OTA can ship native changes; it cannot.
- Testing only on a flagship phone on office Wi-Fi; test low-end and throttled.
- Promising iOS push without testing on an installed web app.

## Handoffs
- `backend-integracoes`: push delivery, sync API, idempotency, versioned APIs for old app versions.
- `seguranca-conformidade`: offline encryption, token policy, store privacy answers.
- `produto` skills: install and offline UX.
- `infra-operacao`: release pipelines, monitoring.
- `ia-no-produto`: on-device or API AI features must follow its privacy rules.

## Sources
Listed in `references/fontes.md` (for maintainers).
