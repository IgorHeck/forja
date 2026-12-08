---
paths:
  - "**/*.tsx"
  - "**/*.jsx"
  - "**/middleware.ts"
  - "**/app/**/route.ts"
  - "**/actions.ts"
---
# React / Next.js security

> Extends `../typescript/security.md`. Skill: `seguranca`.

- JSX escapes text by default. `dangerouslySetInnerHTML` only with HTML sanitized by DOMPurify (or produced by you), with a comment saying why.
- Never put user input into `href`/`src` without checking the scheme (block `javascript:` and `data:` for links); never build `<script>` content from data.
- Secrets never in client code or client bundles: only `NEXT_PUBLIC_*`/`VITE_*` reach the browser, so nothing private gets that prefix.
- Server Actions and route handlers are public HTTP endpoints: validate input with a schema, authenticate, authorize the record (tenant/ownership) on every call; do not rely on the UI hiding a button.
- Do not pass full database objects from Server Components to Client Components; select the fields the UI needs (they are serialised into the page).
- Middleware is not the only auth layer; check again where data is read or written.
- Auth tokens in `HttpOnly` cookies; no tokens in `localStorage` for apps with sensitive data.
- Configure CSP (nonces with Next.js middleware), `frame-ancestors`, HSTS and the other security headers.
- Third-party scripts (analytics, chat widgets) load only after consent when they collect personal data (LGPD); keep them off pages with health data.
