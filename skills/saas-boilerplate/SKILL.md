---
name: saas-boilerplate
description: "Guide to starting and customizing a SaaS from the Open SaaS template (Wasp: React + Node.js + Prisma, with auth, Stripe/Polar/Paddle/Lemon Squeezy payments, e-mail, S3 uploads, admin dashboard, landing page). Covers prerequisites (Node, Docker, WSL2 on Windows), wasp new, database, env files, the customization checklist, what to delete, deploy, and when NOT to use it (it is not Next.js: choose it only if you accept the Wasp stack, otherwise just borrow the checklist). Use when the user asks to bootstrap a SaaS from a template or boilerplate. Triggers: \"começar um SaaS\", \"boilerplate de SaaS\", \"Open SaaS\", \"template de SaaS\", \"usar Wasp\", \"start a SaaS from a template\", \"saas starter kit\". Not for: designing the product (definir-mvp), auth or payments in an existing Next.js app (auth, pagamentos-polar)."
license: MIT
metadata:
  role: tool
  department: opcionais
  argument-hint: "[start|customize|checklist|decide] <project name or question>"
  forja-version: "0.1.0"
---

# SaaS boilerplate (Open SaaS on Wasp)

A guide for starting a SaaS from the Open SaaS template and for turning the generic template into your product without leaving demo code behind. It also answers the earlier question: should this project use Wasp at all?

## When to use
- The user wants a running SaaS skeleton (login, billing, e-mail, admin, landing page) in days, not weeks.
- A project was created from Open SaaS and needs customizing, cleaning or deploying.
- The user wants a feature checklist ("what does a SaaS need besides the core feature?") even without using the template.

**Not for:** deciding what to build (`definir-mvp`), auth or payments in an app that is already Next.js (`auth`, `pagamentos-polar`, `pagamentos-brasil`), database design of the product's own tables (`modelar-banco`), the production release itself (`lancar`).

## Core principles
1. **Wasp is a different stack, not a Next.js starter.** Open SaaS is a Wasp app: a `main.wasp.ts` spec declares routes, auth, operations and jobs, and Wasp generates a React client plus a Node server. Choose it deliberately, or borrow the checklist and build on your own stack.
2. **Docs are the source of truth, and they move.** Open SaaS and Wasp publish `llms.txt` indexes. Fetch the guide for the current task instead of trusting memory; command names and versions change.
3. **A template is a pile of decisions.** Every provider it ships (Stripe, Polar, Paddle, Lemon Squeezy, S3, Plausible, OpenAI demo) is a decision you have not made yet. Keep what the product needs, delete the rest.
4. **One boilerplate per project.** Never merge a second starter into the same repository.
5. **Never invent a Wasp command.** Run `wasp --help` or read the CLI reference when unsure.

## Workflow
1. **Decide (Rules 1-4).** Present the fit table to the user. Result: "use Open SaaS" / "borrow the checklist" / "different stack", confirmed by the user.
2. **Check prerequisites (Rule 5).** Run `node -v`, `docker --version`; on Windows confirm WSL2. Result: the list of missing tools, shown before installing anything.
3. **Fetch the docs map.** Fetch `https://docs.opensaas.sh/llms.txt`, then the Getting Started and Guided Tour pages it links (raw markdown URLs). Result: commands verified against the current docs.
4. **Create and run.** Install the Wasp CLI, `wasp new` (template `saas`), start the dev database, run the first migration, copy the env file, `wasp start`. Result: the app opens at the client URL.
5. **Customize.** Work through the checklist in Rule 12, top to bottom, committing after each group. Result: no leftover "Open SaaS" names, demo pages or unused providers.
6. **Wire real providers.** One at a time (payments, e-mail, storage), each following its own guide in the docs map, with test keys first. Result: each provider works in test mode end to end.
7. **Deploy.** Follow the Deploying guide; show the user the target, cost and env vars before anything is created. Result: a staging URL.
8. **Report** what was kept, what was removed, and what is still a placeholder.

## Rules

### Deciding
1. Choose Open SaaS when the product is a classic SaaS (accounts, subscriptions, an admin view), the team accepts a full-stack framework with its own conventions, and a fast first version matters more than controlling every layer.
2. Do not choose it when the product must live in an existing Next.js code base, when the team needs the Next.js ecosystem (server components, the App Router, Vercel-first deployment) or when you need a Brazilian payment method such as Pix or boleto (the template ships Stripe, Polar, Paddle and Lemon Squeezy; see `pagamentos-brasil`).
3. For a clinic SaaS (the user's planned product), say plainly: the template has no multi-tenancy, no audit trail and no LGPD features. Those come from `multi-tenant`, `trilha-auditoria` and `lgpd` whatever you pick, and they are easier to add on a stack the user knows.
4. "Borrow the checklist" is a valid outcome: take the customization list (Rule 12) and the feature inventory as a to-do list for any stack.

### Prerequisites and setup
5. Prerequisites to verify, not assume: Node.js and npm at the version the template pins (read `.nvmrc` in the template and the Wasp quick start), Docker running (the managed dev database uses it), and on Windows WSL2 with the project on the Linux file system, because Wasp does not see file changes on the Windows file system.
6. Install the CLI with `npm i -g @wasp.sh/wasp-cli` (inside WSL2 on Windows), then confirm with `wasp version`. Ask before installing anything globally.
7. Create the project with `wasp new` and pick the `saas` template. The result has an `app/` folder (the Wasp project), a `blog/` folder (Astro docs and blog, deletable) and `e2e-tests/` (Playwright).
8. Run from `app/`: start the dev database, then in a second terminal `wasp db migrate-dev`, then `cp .env.server.example .env.server`, then `wasp start`. The dummy keys in the example file are enough to boot; real keys come later. Ports by default: database 5432, client 3000, server 3001.
9. The command to start the database is written two ways in the sources read (`wasp start db` in the CLI reference and Getting Started; `wasp db start` in the Guided Tour). Use `wasp start db`; if it fails, run `wasp --help`.
10. After editing `schema.prisma`, run `wasp db migrate-dev` again. Never edit `.wasp/` (generated output). When something odd happens, `wasp clean` and retry.

### Customizing
11. The spec is `app/main.wasp.ts`; each feature has its own `*.wasp.ts` next to its code (`src/auth/auth.wasp.ts`, `src/payment/payment.wasp.ts`, and so on). Older Wasp versions used a `main.wasp` file; check which one the project has before editing.
12. Customization checklist, in order (from the template's Guided Tour):
    - Rename: app `name` and `title` in `main.wasp.ts` (changing `name` creates a new empty dev database: re-run the DB start, migrate and start steps); meta tags in `src/client/head.wasp.ts`; `defaultFrom.name` in `src/server/emailSender.wasp.ts`.
    - Remove what the product does not use: auth methods in `src/auth/auth.wasp.ts` (if you drop `email`, also drop the password-reset and verification routes and pages), e-mail sending, Plausible in `head`, file upload (the `File` model in `schema.prisma`, `src/file-upload/`), the AI demo (`src/demo-ai-app/`), unused payment providers.
    - Look and style: replace `public/favicon.ico` and the banner image and update `og:image`/`twitter:image`; JSON-LD in `SchemaMarkup.tsx`; `navBar`, `features`, `testimonials`, `faqs` in `contentSections`; logos in `static`; global styles in `Main.css`.
    - Analytics and admin: Plausible domain, the daily-stats job in `src/analytics/` (provider and cron schedule), the admin dashboard components.
    - Env files: put real keys in `.env.server` and `.env.client`, delete unused variables from them and from the `.example` files.
    - Other: new GitHub repository, hosting, domain, e2e tests updated to your changes, a CI pipeline.
13. Never leave template testimonials, fake logos, "Open SaaS" copy or sample prices on a public page. Replace or remove them (they read as false claims).
14. Payments: keep exactly one provider at first. Follow its guide, use the provider's test mode, and check the webhook flow end to end before any real charge. Never put a secret key in `.env.client`.
15. Do not rename or reshape the core entities (user, subscription fields) blindly: the payment and admin code depends on them. Rename, then run the type checker and the e2e tests.

### Deploy and updates
16. Wasp's CLI documents `wasp build` and `wasp deploy` (the reference lists Fly.io and Railway for `wasp deploy`); the Open SaaS Deploying guide may describe other targets. Read it, then show the user the target, estimated cost and the env vars before creating anything.
17. Updating a project created from the template is manual: read "How (Not) to Update Your Open SaaS App" before trying to merge upstream changes. Pin the Wasp version in `main.wasp.ts` and upgrade Wasp deliberately, one minor at a time.
18. Treat template defaults as unreviewed: run `seguranca` and `segredos-config` on the result before launch.

## Anti-patterns
- Bolting Open SaaS pieces into a Next.js project: the pieces assume Wasp operations and entities. Borrow ideas and the checklist, not files.
- Shipping with all providers enabled "just in case". Remove what you do not use.
- Leaving the demo AI app and the mock-user seed in production.
- Copying `.env.server.example` values into a public repository.
- Running two boilerplates in one repository.
- Treating the checklist as optional because the app "already runs".

## Handoffs
- `definir-mvp`: what the product is, before choosing a template.
- `pagamentos-polar`, `pagamentos-brasil`: payment provider choices beyond what the template ships.
- `multi-tenant`, `trilha-auditoria`, `lgpd`: what a clinic SaaS needs and the template lacks.
- `seguranca`, `segredos-config`: review before launch.
- `lancar`: the actual production release.
- `emails`, `auth`: when you replace the template's e-mail or auth with your own.

## Sources
- [Open SaaS repository (wasp-lang/open-saas, MIT)](https://github.com/wasp-lang/open-saas) — structure (`template/app`, `main.wasp.ts`, feature folders), the three bundled skills (getting-started, guided-tour, add-wasp-skills), CLAUDE.md fetch-the-docs rule.
- [Open SaaS docs index (llms.txt)](https://docs.opensaas.sh/llms.txt) — list of guides: Getting Started, Guided Tour, payments, deploying, updating.
- [Open SaaS Getting Started](https://raw.githubusercontent.com/wasp-lang/open-saas/main/opensaas-sh/blog/src/content/docs/start/getting-started.mdx) — prerequisites, install, `wasp new`, DB, migration, env, ports.
- [Open SaaS Guided Tour](https://raw.githubusercontent.com/wasp-lang/open-saas/main/opensaas-sh/blog/src/content/docs/start/guided-tour.md) — project structure and the customization checklist.
- [Wasp CLI reference](https://wasp.sh/docs/general/cli) — which commands exist (`wasp start db`, `wasp db migrate-dev`, `wasp build`, `wasp deploy`, `wasp clean`).
- [Wasp quick start](https://wasp.sh/docs/quick-start) — installation, WSL2 requirement.
- Open questions: the Node.js minimum differs between the sources read (template `.nvmrc` vs the Wasp quick start page) and the template pins Wasp `^0.27.0` while the Wasp `llms.txt` page names 0.26 as latest; check `wasp version`, `.nvmrc` and the docs at the time of use.
