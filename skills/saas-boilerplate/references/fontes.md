# SaaS boilerplate (Open SaaS on Wasp) — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [Open SaaS repository (wasp-lang/open-saas, MIT)](https://github.com/wasp-lang/open-saas) — structure (`template/app`, `main.wasp.ts`, feature folders), the three bundled skills (getting-started, guided-tour, add-wasp-skills), CLAUDE.md fetch-the-docs rule.
- [Open SaaS docs index (llms.txt)](https://docs.opensaas.sh/llms.txt) — list of guides: Getting Started, Guided Tour, payments, deploying, updating.
- [Open SaaS Getting Started](https://raw.githubusercontent.com/wasp-lang/open-saas/main/opensaas-sh/blog/src/content/docs/start/getting-started.mdx) — prerequisites, install, `wasp new`, DB, migration, env, ports.
- [Open SaaS Guided Tour](https://raw.githubusercontent.com/wasp-lang/open-saas/main/opensaas-sh/blog/src/content/docs/start/guided-tour.md) — project structure and the customization checklist.
- [Wasp CLI reference](https://wasp.sh/docs/general/cli) — which commands exist (`wasp start db`, `wasp db migrate-dev`, `wasp build`, `wasp deploy`, `wasp clean`).
- [Wasp quick start](https://wasp.sh/docs/quick-start) — installation, WSL2 requirement.
- Open questions: the Node.js minimum differs between the sources read (template `.nvmrc` vs the Wasp quick start page) and the template pins Wasp `^0.27.0` while the Wasp `llms.txt` page names 0.26 as latest; check `wasp version`, `.nvmrc` and the docs at the time of use.
