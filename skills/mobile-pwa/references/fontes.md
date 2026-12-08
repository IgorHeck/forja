# Mobile e PWA — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [web.dev: Learn PWA](https://web.dev/learn/pwa) — service workers, Cache Storage, Workbox, storage topics (index page).
- [web.dev: Install criteria](https://web.dev/articles/install-criteria) — Chrome install conditions and manifest members.
- [MDN: Making PWAs installable](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable) — per-browser installability, service worker not required, `beforeinstallprompt` not on iOS.
- [MDN: Caching strategies for PWAs](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Caching) — cache first, stale-while-revalidate, network first, network only.
- [web.dev: Storage for the web](https://web.dev/articles/storage-for-the-web) — quotas, eviction, 7-day Safari cap, avoid localStorage.
- [WebKit: Web Push for Web Apps on iOS and iPadOS](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/) — iOS 16.4 Home Screen requirement and user-gesture permission (a beta-era announcement; verify current behaviour).
- [heise: iOS 26 web app behaviour](https://heise.de/-10749652) — sites added to the Home Screen open as web apps by default in iOS 26; push impact not stated.
- [Expo: EAS Build](https://docs.expo.dev/build/introduction/), [EAS Submit](https://docs.expo.dev/submit/introduction/), [EAS Update](https://docs.expo.dev/eas-update/introduction/), [Runtime versions](https://docs.expo.dev/eas-update/runtime-versions/) — build profiles, submission rules, OTA limits, runtime version policies.
- [Expo: SecureStore](https://docs.expo.dev/versions/latest/sdk/securestore/) — Keystore/Keychain backing, size caveat, `requireAuthentication`.
- [Expo: Deep linking](https://docs.expo.dev/guides/deep-linking/) — schemes, universal links and App Links recommendation.
- [Android vitals thresholds](https://developer.android.com/topic/performance/vitals) — crash and ANR bad-behaviour thresholds.
- [StatCounter: mobile OS share in Brazil](https://gs.statcounter.com/os-market-share/mobile/brazil) — Android about 88%, iOS about 11.5% (Nov 2026).
