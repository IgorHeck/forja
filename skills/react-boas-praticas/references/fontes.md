# React and Next.js Best Practices — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [Next.js docs: Fetching data](https://nextjs.org/docs/app/getting-started/fetching-data) — parallel and sequential fetching, streaming with Suspense and `loading.js`, `React.cache`, preloading, `use()` with promises.
- [Next.js docs: Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components) — `"use client"` boundary and bundle impact, passing minimal props, children slots, providers, `server-only`.
- [Next.js docs: Lazy loading](https://nextjs.org/docs/app/guides/lazy-loading) — `next/dynamic`, `ssr: false` restrictions, loading on interaction, preload on intent.
- [Next.js docs: Data security](https://nextjs.org/docs/app/guides/data-security) — data access layer, DTOs, Server Action authn/authz, return values, audit list.
- [Next.js docs: after](https://nextjs.org/docs/app/api-reference/functions/after) — non-blocking work, best-effort durability, stable since v15.1.0.
- [Next.js docs: optimizePackageImports](https://nextjs.org/docs/app/api-reference/config/next-config-js/optimizePackageImports) — option marked experimental, default optimized package list.
- [React docs: React Compiler introduction](https://react.dev/learn/react-compiler/introduction) — automatic memoization, stable status, manual memoization guidance, Next.js 15.3.1 or later.
- [vercel-labs/agent-skills react-best-practices and composition-patterns](https://github.com/vercel-labs/agent-skills) — idea only, no licence file in the local clone (`/home/claude/novos/vercel-labs_agent-skills`); category list and rule topics used as a checklist of ideas, all text written in own wording and facts taken from the Next.js and React docs above.
