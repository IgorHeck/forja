---
paths:
  - "**/*.component.ts"
  - "**/*.component.html"
  - "**/*.service.ts"
  - "**/*.interceptor.ts"
  - "**/*.guard.ts"
  - "**/environment*.ts"
---
# Angular security

> Extends `../typescript/security.md`. Skill: `seguranca`.

- Angular escapes interpolation and property bindings by default; keep it that way. `bypassSecurityTrustHtml/Url/ResourceUrl/Script` only on content you produced or sanitized, with a comment saying why; never on user or API content.
- No `[innerHTML]` with untrusted HTML unless it passes Angular's sanitizer (it does by default — do not bypass) or DOMPurify.
- Never build templates or URLs from user input (`javascript:` URLs); never use `ElementRef.nativeElement.innerHTML =`.
- Enable Trusted Types and a Content Security Policy in production; Angular supports both (`trusted-types angular angular#unsafe-bypass` when bypass is truly needed).
- `environment.ts` is shipped to the browser: no secrets, API keys with privileges or internal URLs that must stay private.
- Auth tokens: prefer `HttpOnly` cookies set by the backend; if a bearer token is unavoidable, keep it in memory, attach it in an interceptor only to your API's origin, never to third-party URLs.
- CSRF: with cookie auth use `provideHttpClient(withXsrfConfiguration(...))` matching the backend's cookie/header names.
- Route guards hide screens; they are not authorization. Every permission is checked again by the API.
- Do not log tokens, CPF or health data to the console or to front-end error trackers; scrub them in the error handler.
- Keep Angular on a supported major (security fixes go to active and LTS versions only); `ng update` regularly.
