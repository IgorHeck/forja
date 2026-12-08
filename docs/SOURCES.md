# Índice de fontes por skill

Gerado a partir da seção `Sources` de cada `SKILL.md`. Cada linha é uma fonte lida pelo autor da skill; fatos que não puderam ser confirmados estão marcados como questão em aberto dentro da própria skill.

## ajuda
- `skills/diretor/references/registry.md` — roles, applicability, models, status and the routing table (read it every time).
- `skills/diretor/SKILL.md` and `skills/diretor/references/contract.md` — director subcommands and the report contract.
- `hooks/forja-router.mjs`, `hooks/git-guard.mjs` and `hooks/hooks.json` — the automatic triage and git guard settings (read the header comments).
- `docs/AUTHORING.md` — the house standard that every skill follows.
- [Extend Claude with skills (Claude Code docs)](https://code.claude.com/docs/en/skills) — plugin skills are namespaced `/plugin-name:skill-name`.
- [Subagents (Claude Code docs)](https://code.claude.com/docs/en/sub-agents) — agents bundled with a plugin and their model field.
- [Claude Code plugins documentation](https://code.claude.com/docs/en/plugins) — how plugins and their skills are installed and discovered.

## analytics-produto
- [Amplitude - Plan your taxonomy](https://amplitude.com/docs/data/data-planning-playbook) - naming consistency, object-action events, properties with one meaning, fewer events with properties.
- [Twilio Segment - Tracking plan best practices](https://www.twilio.com/docs/segment/protocols/tracking-plan/best-practices) - business goals first, static event names, fixed property keys, plan as single source of truth.
- [PostHog - Group analytics, frontend vs backend](https://posthog.com/tutorials/frontend-vs-backend-group-analytics) - groups per event on the server, groupIdentify, reset on logout.
- [PostHog - Privacy and GDPR compliance](https://posthog.com/docs/privacy/gdpr-compliance) - self-hosting responsibilities, EU cloud, cookieless mode, avoiding PII, opt-out.
- [Plausible - Data policy](https://plausible.io/data-policy) - cookieless counting and daily-rotating hash, self-hosting option.
- [Amplitude - North Star playbook](https://amplitude.com/books/north-star) - North Star Metric as a single unifying measure with input metrics.
- [Lei 13.709/2018 (LGPD)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) - principles of purpose and necessity (art. 6), legal bases (art. 7), consent requirements and revocation (art. 8).
- [ANPD - Guia orientativo: Cookies e proteção de dados pessoais](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-orientativo-cookies-e-protecao-de-dados-pessoais.pdf) - cookie categories, banner expectations; the PDF itself could not be opened, so details come from the summary below (see open question in rule 18).
- [Lefosse - ANPD publica guia orientativo sobre cookies](https://lefosse.com/noticias/anpd-publica-guia-orientativo-sobre-o-uso-de-cookies) - law-firm summary: publication 18 Oct 2022, cookie criteria, legitimate interest for audience measurement, banner rules.

## angular
- [Angular documentation (angular.dev)](https://angular.dev/overview) — components, signals, control flow, DI, routing, forms.
- [Angular: Signals guide](https://angular.dev/guide/signals) — `signal`, `computed`, `effect`, `linkedSignal`, `resource`.
- [Angular style guide](https://angular.dev/style-guide) — naming, file organisation, one concept per file.
- [Angular: Security](https://angular.dev/best-practices/security) — sanitization, bypass APIs, CSP, Trusted Types, XSRF.
- [Angular: Testing](https://angular.dev/guide/testing) — TestBed, HTTP testing, component harnesses, router testing harness.
- [Angular: Update guide](https://angular.dev/update-guide) and [releases and support](https://angular.dev/reference/releases) — one major at a time, supported versions.
- [RxJS documentation](https://rxjs.dev/guide/overview) — flattening operators and error handling.
- [ECC: angular-developer skill and rules/angular](https://github.com/affaan-m/ECC) (MIT) — version-aware guidance and review checklist; paraphrased.

## api-design
- [RFC 9457 - Problem Details for HTTP APIs](https://www.rfc-editor.org/rfc/rfc9457.html) — error media type, members, extension members, security note on internals.
- [Microsoft Azure Architecture: RESTful web API design](https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design) — noun resources, method semantics, status codes per method, limit/offset caps, versioning options, 202 async pattern.
- [Microsoft Azure REST API Guidelines](https://github.com/microsoft/api-guidelines/blob/vNext/azure/Guidelines.md) — RFC 3339 dates, error structure, paging with nextLink, repeatable requests with a 5 minute minimum window.
- [Google AIP-158 Pagination](https://google.aip.dev/158) — page size defaults and clamping, opaque tokens, end-of-collection signal, token expiry guidance.
- [Stripe API: Idempotent requests](https://docs.stripe.com/api/idempotent_requests) — key generation, 255 characters, 24 hour pruning, parameter comparison, saved responses.
- [IETF draft: The Idempotency-Key HTTP Header Field](https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/) — 400/409/422 behaviours; still an Internet-Draft, not an RFC.
- [RFC 9745 - The Deprecation HTTP Response Header Field](https://www.rfc-editor.org/rfc/rfc9745.html) — date format, deprecation link relation, relation to Sunset.
- [RFC 8594 - The Sunset HTTP Header Field](https://www.rfc-editor.org/rfc/rfc8594.html) — HTTP-date format, sunset link relation, hint semantics.
- [RFC 6585 - Additional HTTP Status Codes](https://www.rfc-editor.org/rfc/rfc6585.html) — 429 and Retry-After.
- [OWASP API Security Top 10 (2023)](https://api-security.owasp.org/editions/2023/en/0x11-t10/) — BOLA, broken authentication, property-level authorization, unrestricted resource consumption.

## aplicar
- [OpenSpec: openspec-apply-change](https://github.com/Fission-AI/OpenSpec/blob/main/skills/openspec-apply-change/SKILL.md) (MIT, Fission AI; read) — select change, read context files, loop with minimal edits, pause conditions, never narrow specified behavior, tick only when fully done; the CLI parts are replaced by file reads.
- [OpenSpec: openspec-verify-change](https://github.com/Fission-AI/OpenSpec/blob/main/skills/openspec-verify-change/SKILL.md) (MIT, Fission AI; read) — what verify expects, so apply leaves evidence it can check.
- [OpenSpec: docs/opsx.md](https://github.com/Fission-AI/OpenSpec/blob/main/docs/opsx.md) (MIT, Fission AI; read) — the fluid "actions on a change" model: apply may update artifacts.
- [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/) — commit message format used per task group.
- Kept from the removed `implementar-plano` (own earlier skill, from github/spec-kit, obra/superpowers and addyosmani/agent-skills, MIT): proof before ticking, stop conditions, disjoint-file delegation with review, report of blockers as they happen.

## aprender
- [Compound Engineering guide (Every)](https://every.to/guides/compound-engineering) — the plan/work/review/compound loop, the four parts of the compound step, docs/solutions and CLAUDE.md as destinations.
- [Claude Code memory and CLAUDE.md docs](https://code.claude.com/docs/en/memory) — CLAUDE.md is loaded at the start of each session, so it is the place for rules that must always apply.
- [ce-compound skill (Every compound-engineering-plugin)](https://github.com/EveryInc/compound-engineering-plugin/tree/main/skills/ce-compound) — capture vs refresh jobs; store each lesson in its cheapest durable form (a test or lint rule first, then a coding standard, then a repo learning).
- [continuous-learning-v2 skill (ECC)](https://github.com/affaan-m/ECC/tree/main/skills/continuous-learning-v2) — small learned rules kept per project, promoted to global only when they repeat across projects.

## arquivar
- [OpenSpec: openspec-archive-change](https://github.com/Fission-AI/OpenSpec/blob/main/skills/openspec-archive-change/SKILL.md) (MIT, Fission AI; read) — completion checks, sync assessment per capability, blocked rules, target collision checks, structural verification, move to archive.
- [OpenSpec: openspec-sync-specs](https://github.com/Fission-AI/OpenSpec/blob/main/skills/openspec-sync-specs/SKILL.md) (MIT, Fission AI; read) — agent-driven intelligent merge, new-capability rules, retirement conditions, main spec format.
- [OpenSpec: openspec-bulk-archive-change](https://github.com/Fission-AI/OpenSpec/blob/main/skills/openspec-bulk-archive-change/SKILL.md) (MIT, Fission AI; read) — conflict detection on the same capability, chronological resolution, status table.
- [OpenSpec: docs/concepts.md](https://github.com/Fission-AI/OpenSpec/blob/main/docs/concepts.md) (MIT, Fission AI; read) — delta semantics and the archive step. The docs sync, ADR step and release-note draft are forja's own addition.
- [MADR](https://adr.github.io/madr/) — decision record template used for ADRs.

## atualizar-dependencias
- [Semantic Versioning 2.0.0](https://semver.org/) — meaning of MAJOR/MINOR/PATCH, `0.y.z`, pre-release precedence.
- [Node.js: previous releases](https://nodejs.org/en/about/previous-releases) — release phases, production on LTS only, annual cadence from Node.js 27.
- [nodejs/release schedule](https://github.com/nodejs/release#release-schedule) — LTS start, maintenance and end-of-life dates, 12 + 18 month phases.
- [npm audit](https://docs.npmjs.com/cli/v10/commands/npm-audit) — `--audit-level`, `--omit=dev`, `audit fix`, `--force`, `audit signatures`.
- [npm ci](https://docs.npmjs.com/cli/v10/commands/npm-ci) — frozen lockfile install behaviour.
- [npm outdated](https://docs.npmjs.com/cli/v10/commands/npm-outdated) — current, wanted, latest.
- [npm deprecate](https://docs.npmjs.com/cli/v10/commands/npm-deprecate) — deprecating versions and warnings at install.
- [Dependabot options reference](https://docs.github.com/en/code-security/dependabot/working-with-dependabot/dependabot-options-reference) — `groups`, `schedule`, `cooldown`, `open-pull-requests-limit`, `versioning-strategy`, `ignore`.
- [About Dependabot security updates](https://docs.github.com/en/code-security/dependabot/dependabot-security-updates/about-dependabot-security-updates) — alerts vs security vs version updates, auto-triage rules.
- [Renovate configuration options](https://docs.renovatebot.com/configuration-options/) — `schedule`, `timezone`, `groupName`, `matchUpdateTypes`, `minimumReleaseAge`, `prConcurrentLimit`, `lockFileMaintenance`, `automerge`, `rangeStrategy`.
- [Renovate preset configs](https://docs.renovatebot.com/presets-config/) — what `config:recommended` includes.
- [Renovate: dependency pinning](https://docs.renovatebot.com/dependency-pinning/) — pin apps, ranges for libraries, lockfile role.
- [OSV](https://google.github.io/osv.dev/) — database and API.
- [OSV-Scanner: scan source](https://google.github.io/osv-scanner/usage/scan-source/) — lockfile scanning, call analysis, ignores.
- [OSV-Scanner: license scanning](https://google.github.io/osv-scanner/usage/license-scanning/) — `--licenses` with an SPDX allowlist.
- [FIRST EPSS](https://www.first.org/epss/) — exploit prediction score.
- [Knip](https://knip.dev/) — unused dependencies, exports and files.
- [Next.js codemods](https://nextjs.org/docs/app/guides/upgrading/codemods) — `@next/codemod upgrade`, `--dry`, `--print`.

## auditar-repo
- [ponytail-audit and ponytail-debt](https://github.com/DietrichGebert/ponytail) (MIT; local clone repos/DietrichGebert_ponytail/skills) — importance order, "no case, no finding", report shape, debt ledger with trigger tags; paraphrased.
- [Mrsavage92/codebase-untangler: audit template](https://github.com/Mrsavage92/codebase-untangler) (MIT; local clone) — entry-point table, module map, hotspots, duplication, dead code, dependency issues, risk register.
- [mattpocock/skills: improve-codebase-architecture](https://github.com/mattpocock/skills) (MIT; local clone) — deep-module vocabulary, deletion test, weighting recently changed areas.
- [ECC: agents/refactor-cleaner.md](https://github.com/affaan-m/ECC) (MIT; local clone repos/affaan-m_ECC/agents) — dead-code and duplicate cleanup candidates (read as idea).
- [npm audit documentation](https://docs.npmjs.com/cli/commands/npm-audit) — dependency vulnerability check (page not fetched in this session; open question: confirm `--omit=dev` flag against the docs).

## auth
- [Better Auth documentation (repository docs, MIT)](https://github.com/better-auth/better-auth) — installation, e-mail and password, sessions, cookies, rate limit, 2FA, passkey, organization and access control, account linking, security page; read from the local clone of `docs/content/docs`. Written in my own words; the separate better-auth/skills repository has no licence and was not used.
- [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html) — password length (15 single factor, 8 with MFA), 64-character minimum for maximum, no composition rules or forced rotation, blocklist, failed-attempt limit of at most 100.
- [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) — Argon2id minimum parameters, scrypt and bcrypt settings, pepper.
- [OWASP Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) — cookie attributes, `__Host-`, timeouts, renewal after privilege change.
- [OWASP Top 10:2025, A07 Authentication Failures](https://top10.owasp.org/2025/) — category used to frame the review checklist.

## backup-recuperacao
- [AWS, Disaster recovery options in the cloud](https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html) — four DR strategies, backups and PITR, cross-region/account copies, replication vs corruption, scheduled test restores.
- [Google Cloud, Disaster recovery planning guide](https://docs.cloud.google.com/architecture/dr-scenarios-planning-guide) — RTO/RPO definitions, setting them from business impact, DR testing, auditable recovery.
- [PostgreSQL, Continuous archiving and PITR](https://www.postgresql.org/docs/current/continuous-archiving.html) — base backup, WAL archiving, `restore_command`, `recovery_target_time`, caveats, `pg_dump` limits.
- [AWS, S3 Object Lock](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html) — WORM, governance vs compliance mode, legal hold, requires versioning.
- [CISA, Back up business data](https://www.cisa.gov/back-business-data) — the 3-2-1 rule, scheduled recovery tests, encryption.
- [CISA, #StopRansomware Guide](https://www.cisa.gov/stopransomware/ransomware-guide) — offline encrypted backups, testing restores, immutable storage caution.
- [Lei 13.709/2018 (LGPD), arts. 15-16, 46](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) — end of processing, deletion, conservation exceptions, security measures.

## busca
- [PostgreSQL docs: Text search tables and indexes](https://www.postgresql.org/docs/current/textsearch-tables.html) — expression index vs stored generated column, explicit configuration requirement.
- [PostgreSQL docs: GIN and GiST text search indexes](https://www.postgresql.org/docs/16/textsearch-indexes.html) — GIN as preferred index, GiST lossiness, build-time notes.
- [PostgreSQL docs: Controlling text search](https://www.postgresql.org/docs/current/textsearch-controls.html) — query parsers, setweight, ts_rank/ts_rank_cd, ts_headline cost and HTML safety.
- [PostgreSQL docs: Dictionaries](https://www.postgresql.org/docs/current/textsearch-dictionaries.html) — Snowball stemmers including Portuguese, stop words, filtering dictionaries.
- [PostgreSQL docs: unaccent](https://www.postgresql.org/docs/current/unaccent.html) — unaccent in a text search configuration chain (the IMMUTABLE wrapper pattern is common practice; see open questions).
- [PostgreSQL docs: pg_trgm](https://www.postgresql.org/docs/current/pgtrgm.html) — trigram similarity, GIN/GiST operator classes, LIKE/ILIKE acceleration, thresholds.
- [Use The Index, Luke: Paging through results](https://use-the-index-luke.com/no-offset) — why offset is slow and unstable, keyset method and limits.
- [Prisma docs: Pagination](https://www.prisma.io/docs/orm/prisma-client/queries/pagination) — offset vs cursor in Prisma.
- [Meilisearch docs: Comparison to alternatives](https://www.meilisearch.com/docs/learn/resources/comparison_to_alternatives) — Meilisearch, Typesense and Elasticsearch trade-offs.
- [Meilisearch docs: Tenant tokens](https://www.meilisearch.com/docs/learn/security/multitenancy_tenant_tokens) and [Typesense docs: Scoped search keys](https://typesense.org/docs/29.0/api/api-keys.html) — server-embedded tenant filters; keep admin keys on the backend.

## cache
- [MDN: HTTP caching](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching) — private vs shared caches, Cache-Control directives, ETag validation, Vary, heuristic caching, authenticated content, recommended patterns (`s-maxage` behaviour is general HTTP knowledge, not from this page).
- [web.dev: stale-while-revalidate](https://web.dev/articles/stale-while-revalidate) — meaning and use of the directive.
- [Azure Architecture Center: Cache-Aside pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside) — read and write paths, why invalidate after the store update, TTL and eviction, consistency issues, when not to use, write-through contrast, no sensitive data.
- [Redis docs: Key eviction](https://redis.io/docs/latest/develop/reference/eviction/) — `maxmemory`, `allkeys-lru` as default for caches, `noeviction`, not mixing cache and persistent data, hit-rate formula from `INFO stats`.
- [Redis: Cache stampede prevention](https://redis.antirez.com/fundamental/cache-stampede-prevention.html) — `SET NX PX` lock with token check, early refresh (X-Fetch), serving stale.
- [Cloudflare blog: Sometimes I cache](https://blog.cloudflare.com/sometimes-i-cache/) — cache lock vs probabilistic early revalidation, and the note that most services do not need it.

## cobertura-testes
- [Google Testing Blog: Code Coverage Best Practices](https://testing.googleblog.com/2020/08/code-coverage-best-practices.html) — coverage as a signal, diff coverage, no single magic number.
- [JaCoCo documentation](https://www.jacoco.org/jacoco/trunk/doc/) — Maven/Gradle integration, check rules.
- [PIT mutation testing](https://pitest.org/) — mutation operators and Maven/Gradle usage.
- [Stryker Mutator](https://stryker-mutator.io/) — mutation testing for JS/TS and .NET.
- [Vitest coverage](https://vitest.dev/guide/coverage) — v8/istanbul providers and thresholds.
- [coverage.py](https://coverage.readthedocs.io/) — branch coverage, configuration, exclusions.
- [Go: The cover story](https://go.dev/blog/cover) — Go coverage tooling.
- [coverlet](https://github.com/coverlet-coverage/coverlet) — .NET coverage collection.
- [ECC: test-coverage command, pr-test-analyzer agent, ai-regression-testing](https://github.com/affaan-m/ECC) (MIT) — gap analysis approach; paraphrased.

## compacto
- [Claude Code: Manage costs effectively](https://code.claude.com/docs/en/costs) — `/clear` between tasks, `/compact` with focus instructions, `/context`, `/usage`, subagents for verbose work, cost of compacting a large context.
- [Claude Code best practices](https://code.claude.com/docs/en/best-practices) — `/clear` after two failed corrections, `/compact` with a focus, one clean session per task.
- [affaan-m/ECC strategic-compact](https://github.com/affaan-m/ECC/tree/main/skills/strategic-compact) (MIT) — compact at logical boundaries, not arbitrary points; decision guide idea, paraphrased. Its hook and token thresholds are not reproduced here.
- [affaan-m/ECC context-budget](https://github.com/affaan-m/ECC/tree/main/skills/context-budget) (MIT) — use the native live meter (`/context`) instead of estimating; a skill cannot run a slash command for the user.
- Matt Pocock's terse-reply skill (referred to in the catalog as "caveman") was not available in the local clones; this skill's reply rules are own wording.

## containers-ambientes
- [Docker: Building best practices](https://docs.docker.com/build/building/best-practices/) — multi-stage builds, digest pinning, non-root USER, .dockerignore, apt-get practice.
- [Dockerfile reference: HEALTHCHECK](https://docs.docker.com/reference/dockerfile/) — option defaults and exit codes.
- [The Twelve-Factor App: Dev/prod parity](https://12factor.net/dev-prod-parity) — time, personnel and tools gaps; same backing services everywhere.
- [The Twelve-Factor App: Config](https://12factor.net/config) — config as environment variables; no named environment groups.
- [The Twelve-Factor App: Build, release, run](https://12factor.net/build-release-run) — immutable releases, strict stage separation.
- [Docker Compose: Use Compose in production](https://docs.docker.com/compose/how-tos/production/) — override file for production, removing code mounts, restart policy.
- [Docker Compose: Environment variables best practices](https://docs.docker.com/compose/how-tos/environment-variables/best-practices/) — secrets over env vars, per-environment env files.
- [Docker Desktop: WSL best practices](https://docs.docker.com/desktop/features/wsl/best-practices/) — keep bind-mounted code on the Linux filesystem; inotify events.

## corrigir-build
- [Maven Dependency Plugin: tree](https://maven.apache.org/plugins/maven-dependency-plugin/tree-mojo.html) and [Gradle: viewing and debugging dependencies](https://docs.gradle.org/current/userguide/viewing_debugging_dependencies.html) — conflict diagnosis.
- [TypeScript: module resolution](https://www.typescriptlang.org/docs/handbook/modules/reference.html) — `NodeNext`, `exports`, ESM/CJS.
- [Angular: build budgets](https://angular.dev/tools/cli/build#configuring-size-budgets) — budget errors.
- [Go modules reference](https://go.dev/ref/mod) — `go mod tidy`.
- [NuGet: Central Package Management](https://learn.microsoft.com/en-us/nuget/consume-packages/central-package-management) — versions in `Directory.Packages.props`.
- [ECC: build-error-resolver and the per-language build resolvers](https://github.com/affaan-m/ECC) (MIT) — minimal-diff policy and per-stack error tables; paraphrased.

## criar-mcp
- [mcp-builder skill (anthropics/skills, Apache-2.0)](https://github.com/anthropics/skills/tree/main/skills/mcp-builder) — four-phase process, tool naming, pagination, annotations, evaluation method (10 questions), TypeScript v2 vs v1 guidance, quality checklist.
- [Build an MCP server (modelcontextprotocol.io)](https://modelcontextprotocol.io/docs/develop/build-server) — tools, resources, prompts; logging rule for stdio servers.
- [MCP authorization specification](https://modelcontextprotocol.io/specification/draft/basic/authorization) — optional, OAuth 2.1 based, Protected Resource Metadata, audience validation, 401/403, Bearer header only, stdio takes credentials from the environment.
- [MCP TypeScript SDK README](https://raw.githubusercontent.com/modelcontextprotocol/typescript-sdk/main/README.md) — `@modelcontextprotocol/server` is the current stable line; install and minimal server.
- [MCP Inspector docs](https://modelcontextprotocol.io/docs/tools/inspector) — web, `--cli` and `--tui` modes, secret storage warning.
- [Connect Claude Code to tools via MCP](https://code.claude.com/docs/en/mcp) — `claude mcp add`, scopes, `.mcp.json`, trust warning.

## custos-cloud
- [FinOps Foundation: Principles](https://www.finops.org/framework/principles/) — collaboration, ownership, timely data, central enablement, variable cost model.
- [FinOps Foundation: Phases](https://www.finops.org/framework/phases/) — Inform, Optimize, Operate cycle.
- [FinOps Foundation: Unit economics](https://www.finops.org/wg/unit-economics/) — per-unit metrics and how to compute them.
- [AWS Well-Architected: Cost Optimization pillar](https://docs.aws.amazon.com/wellarchitected/latest/cost-optimization-pillar/welcome.html) — financial management, usage awareness, cost-efficient resources, continuous optimization.
- [AWS Well-Architected: Cost awareness](https://docs.aws.amazon.com/wellarchitected/latest/cost-optimization-pillar/cost_cloud_financial_management_cost_awareness.html) — budgets, anomaly detection, treating overruns as incidents (page marked deprecated, kept for reference).
- [AWS Budgets](https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html) — budget types, actual vs forecast alerts, delays, actions.
- [AWS cost allocation tags](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/cost-alloc-tags.html) — activation, 24 hour delay, user-defined tags.
- [AWS Savings Plans FAQ](https://aws.amazon.com/savingsplans/faqs/) — hourly commitment, terms, flexibility versus Reserved Instances.
- [Amazon S3 lifecycle management](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lifecycle-mgmt.html) — transition and expiration rules, billing effects.
- [Amazon EC2 on-demand pricing](https://aws.amazon.com/ec2/pricing/on-demand/) — data transfer out charges and monthly free allowance.
- [Anthropic: Usage and Cost API](https://platform.claude.com/docs/en/manage-claude/usage-cost-api) — usage and cost grouped by workspace and model; admin key required (marked legacy there).
- [Anthropic: Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) — write and read multipliers, break-even.
- [Infracost docs](https://www.infracost.io/docs/) — cost estimates and tagging policy checks in PRs.

## dados-teste
- [Martin Fowler, Object Mother](https://martinfowler.com/bliki/ObjectMother.html) — what an object mother is, its reuse benefit and the coupling cost.
- [Test Data Builders (Murex Mikado kata reference)](https://murex.github.io/mikado-testbuilders-kata/docs/references/Test_Data_Builders.html) — builder with safe defaults, fluent overrides, `build()`.
- [Faker (Python) docs](https://faker.readthedocs.io/en/master/) — `Faker.seed`, `seed_instance`, no cross-patch guarantee.
- [Faker pt_BR locale](https://faker.readthedocs.io/en/master/locales/pt_BR.html) — `cpf`, `cnpj`, `cellphone_number`, `postcode`, `address`.
- [faker-js: Randomizer](https://fakerjs.dev/guide/randomizer) — seeding several instances with a shared randomizer, call-order effect.
- [faker-js: Localization](https://fakerjs.dev/guide/localization) — `fakerPT_BR`, locale fallback list.
- [Django testing tools](https://docs.djangoproject.com/en/stable/topics/testing/tools/) — rollback per test vs flush for `TransactionTestCase`.
- [Prisma: integration testing](https://www.prisma.io/docs/orm/prisma-client/testing/integration-testing) — disposable Docker Postgres, `migrate deploy`, seed and cleanup.
- [RFC 2606](https://www.rfc-editor.org/rfc/rfc2606) — reserved example/test domains.
- [Lei 13.709/2018 (LGPD)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) — art. 5 (III, XI), 12 and 13 par. 4.
- [ANPD, Estudo Preliminar: anonimização e pseudonimização](https://www.gov.br/anpd/pt-br/assuntos/regulacao/agenda-regulatoria-1/cp-estudo-preliminar_anonimizacao_e_pseudon.pdf/@@display-file/file) — techniques, re-identification risks, risk-based process.
- [Receita Federal: first alphanumeric CNPJ](https://www.gov.br/receitafederal/pt-br/assuntos/noticias/2026/julho/receita-federal-gera-o-primeiro-cnpj-em-formato-alfanumerico) — 31 July 2026 start, 14 characters, existing CNPJs unchanged.

## decidir
- [MADR 4.0.0](https://adr.github.io/madr/) and [its template](https://github.com/adr/madr/blob/main/template/adr-template.md) — front matter, sections, file naming; template fetched and read.
- [affaan-m/ECC council](https://github.com/affaan-m/ECC/tree/main/skills/council) (MIT) — voices with separate lenses, anti-anchoring by giving each only the question and compact context; adapted to Pragmatist / Skeptic / User / Maintainer.
- [addyosmani/agent-skills documentation-and-adrs](https://github.com/addyosmani/agent-skills) (MIT) — when to write an ADR, lifecycle (proposed, accepted, superseded), never delete old ADRs, match existing convention.
- [mattpocock/skills domain-modeling](https://github.com/mattpocock/skills) (MIT) — offer an ADR only if hard to reverse, surprising and a real trade-off.
- [github/spec-kit](https://github.com/github/spec-kit) (MIT) — the bundled `assess` extension (idea assessment ending in a go / kill verdict, listed in `extensions/catalog.json`): the go-or-stop verdict idea, own wording.

## definir-mvp
- [The Lean Startup: Principles](https://theleanstartup.com/principles) — build-measure-learn, MVP as a learning tool, validated learning, innovation accounting.
- [Basecamp Shape Up, ch. 3: Set boundaries](https://basecamp.com/shapeup/1.2-chapter-03) — appetite vs estimate, fixed time and variable scope, small and big batches.
- [Atlassian: Product brief](https://www.atlassian.com/agile/product-management/product-brief) — brief sections, problem first, assumptions and open questions, keep it short.
- [BMAD Method: Create a product brief](https://alexeyv.github.io/BMAD-METHOD/how-to/workflows/create-product-brief) — executive summary, problem, solution, users, MVP scope, risks structure.
- [Atlassian: Prioritization frameworks](https://www.atlassian.com/agile/product-management/prioritization-framework) — MoSCoW as a way to define an MVP.
- [Wikipedia: MoSCoW method](https://en.wikipedia.org/wiki/MoSCoW_method) — Must / Should / Could / Won't definitions and pitfalls.

## desembaracar
- [Mrsavage92/codebase-untangler](https://github.com/Mrsavage92/codebase-untangler) (MIT; local clone repos/Mrsavage92_codebase-untangler) — the six-phase state machine, gates, override phrase, refactor ritual, audit template and patterns (strangler fig, introduce seam); adapted and paraphrased, override phrase translated.
- [Superpowers: executing-plans and finishing-a-development-branch](https://github.com/obra/superpowers) (MIT; local clone) — verify-before-continue and branch finishing.
- [Strangler Fig pattern (Martin Fowler)](https://martinfowler.com/bliki/StranglerFigApplication.html) — incremental replacement (page not fetched in this session; open question: confirm wording).
- [Martin Fowler: Test Pyramid](https://martinfowler.com/bliki/TestPyramid.html) — prefer many fast low-level tests, fewer broad ones; applied to the safety-net hierarchy.

## design-ui
- [Impeccable (pbakaus), Apache-2.0](https://github.com/pbakaus/impeccable) — modes, sub-command playbooks, craft floor, DESIGN.md format; read from the local clone `/home/claude/repos/pbakaus_impeccable` (skill/SKILL.src.md, skill/reference/*.md, LICENSE).
- [Hallmark (Nutlope), MIT](https://github.com/Nutlope/hallmark) — the sixteen-item floor and gate tiers; local clone `/home/claude/repos/Nutlope_hallmark`.
- [ui-ux-pro-max-skill (nextlevelbuilder), MIT](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) — priority categories, searchable style bank idea; local clone `/home/claude/novos/nextlevelbuilder_ui-ux-pro-max-skill`.
- [anthropics/skills frontend-design, Apache-2.0](https://github.com/anthropics/skills) — subject-grounded design, two-pass plan and review, copy guidance; local clone `/home/claude/novos/anthropics_skills/skills/frontend-design`.
- [WCAG 2.2 "What's new"](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/) — new criteria and levels; fetched.
- [Understanding SC 2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) — 24 by 24 CSS px and exceptions; fetched.
- [Understanding SC 2.4.11 Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) — sticky headers and banners; fetched.
- [WCAG 2.2 Recommendation](https://www.w3.org/TR/WCAG22/) — contrast thresholds 1.4.3 and 1.4.11, 4.1.1 removed; fetched (first part).
- [Nielsen Norman Group: 10 usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) — critique scoring list; fetched.
- [Lei 13.146/2015, art. 63](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13146.htm) — website accessibility duty in Brazil; fetched.
- [Lei 13.709/2018 (LGPD)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) — health data as sensitive personal data (art. 5, II; art. 11); not re-fetched here, see `lgpd`.
- Open questions: eMAG current version and WCAG 2.2 mapping; medical-device and electronic-record certification (ANVISA, CFM, SBIS); IEC 62366-1 applicability. Not confirmed.

## diagnosticar
- [Superpowers: systematic-debugging](https://github.com/obra/superpowers) (MIT; local clone novos/obra_superpowers) — root cause first, one hypothesis at a time, three-failures rule; paraphrased.
- [mattpocock/skills: diagnosing-bugs](https://github.com/mattpocock/skills) (MIT; local clone novos/mattpocock_skills) — feedback-loop-first, minimise, ranked falsifiable hypotheses, tagged debug logs; paraphrased.
- [addyosmani/agent-skills: debugging-and-error-recovery](https://github.com/addyosmani/agent-skills) (MIT; local clone) — stop-the-line, localise by layer, bisect.
- [git-bisect documentation](https://git-scm.com/docs/git-bisect) — `git bisect run` automation (standard Git feature; page not re-fetched in this session, open question: confirm flags against the page).
- [PostgreSQL docs: EXPLAIN](https://www.postgresql.org/docs/current/sql-explain.html) — ANALYZE and BUFFERS for the perf branch; ANALYZE executes the statement.

## diretor
- `references/contract.md`, `references/profile.md`, `references/registry.md`, `references/dispatch.md` — forja's own contracts.
- [Claude Code: Subagents](https://code.claude.com/docs/en/sub-agents) — dispatching departments and reviewers in separate contexts, model per agent.
- [Claude Code: Hooks](https://code.claude.com/docs/en/hooks) — how the `forja-router` note reaches the conversation (`UserPromptSubmit` additional context).
- [OpenSpec](https://github.com/Fission-AI/OpenSpec) (MIT) — the change workflow (see `CREDITS.md`).
- [ECC](https://github.com/affaan-m/ECC) (MIT) — per-stack reviewer agents and "review by the files that changed" routing.

## documentar
- [arc42 overview](https://arc42.org/overview) and [arc42 documentation](https://docs.arc42.org/home/) — the 12 section names and purposes; the material is licensed CC BY-SA 4.0, so only the structure is used and all text is own wording.
- [Diataxis](https://diataxis.fr/) and [Diataxis: start here](https://diataxis.fr/start-here/) — the four types, their purposes, and the action/cognition and acquisition/application axes.
- [MADR](https://adr.github.io/madr/) — template sections, `NNNN-title-with-dashes.md` naming, status values, version 4.0.0, MIT or CC0 licence.
- [C4 model](https://c4model.com/) — the four levels (context, container, component, code).
- [Mermaid C4 diagrams](https://mermaid.js.org/syntax/c4.html) — the five C4 diagram types and their limitations (non-automatic layout, unfinished features).
- [GitHub docs: creating diagrams](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams) — Mermaid renders in Markdown files, issues and PRs; C4 is not listed as confirmed.
- [Write the Docs: docs as code](https://www.writethedocs.org/guide/docs-as-code/) — version control, plain text, review, automated tests for documentation.
- [OpenSpec: openspec-archive-change](https://github.com/Fission-AI/OpenSpec/blob/main/skills/openspec-archive-change/SKILL.md) (MIT, Fission AI; read) — the idea of closing a change into the long-lived record; the mapping to arc42, Diataxis and MADR is forja's own.
- Adapted with attribution (MIT, paraphrased): `living-docs-governance`, `architecture-decision-records` and `codebase-onboarding` from affaan-m/ECC (roles of constitution, map, status and history; one owner per fact; documentation as evidence); `documentation-and-adrs` from addyosmani/agent-skills (ADR timing and conventions); grill-with-docs and CONTEXT.md ideas from mattpocock/skills (shared glossary).

## documentos-legais
- [Lei 13.709/2018 (LGPD)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm) — art. 9 information, art. 11 sensitive data, arts. 33-36 transfer, art. 37, 39, 41.
- [Lei 12.965/2014 (Marco Civil da Internet)](https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2014/lei/l12965.htm) — art. 7 (clear information, separate express consent, public policies).
- [Lei 8.078/1990 (Código de Defesa do Consumidor)](https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm) — arts. 6, 46, 47, 51, 54 on clear and non-abusive contract terms.
- [ANPD letter on cookies to the Gov.br portal, 2022](https://www.gov.br/anpd/pt-br/assuntos/noticias/sei_pr-3368186-oficio.pdf) — recommendations on reject option, default-off consent-based cookies, per-category consent.
- [ANPD - Guia Orientativo Cookies e Proteção de Dados Pessoais](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-orientativo-cookies-e-protecao-de-dados-pessoais.pdf) — existence confirmed; full text not read.
- [ANPD - International Data Transfer](https://www.gov.br/anpd/pt-br/assuntos/assuntos-internacionais/transferencia-internacional-de-dados/international-affairs) — standard contractual clauses (Res. CD/ANPD 19/2024).
- [ANPD - Comunicação de Incidente de Segurança](https://www.gov.br/anpd/pt-br/canais_atendimento/agente-de-tratamento/comunicado-de-incidente-de-seguranca-cis) — 3-business-day deadline used in DPA incident clause.
- [Resolução CD/ANPD 18/2024 (copy hosted by TJBA)](https://www.tjba.jus.br/extrajudicial/wp-content/uploads/2024/08/RESOLUCAO-ANPD-No-18-Encarregado-de-Dados.pdf) — publication of the encarregado's identity and contact.

## dotnet
- [ASP.NET Core documentation](https://learn.microsoft.com/en-us/aspnet/core/) — minimal APIs, ProblemDetails, options validation, authorization policies, health checks.
- [EF Core documentation](https://learn.microsoft.com/en-us/ef/core/) — tracking vs no-tracking, split queries, concurrency tokens, migrations, raw SQL.
- [Integration tests in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/test/integration-tests) — `WebApplicationFactory`.
- [Build resilient HTTP apps](https://learn.microsoft.com/en-us/dotnet/core/resilience/http-resilience) — standard resilience handler.
- [TimeProvider](https://learn.microsoft.com/en-us/dotnet/standard/datetime/timeprovider-overview) — testable time.
- [ECC: dotnet-patterns, csharp-testing, rules/csharp](https://github.com/affaan-m/ECC) (MIT) — checklists; paraphrased.

## emails
- [React Email skill and docs (resend/react-email, MIT)](https://github.com/resend/react-email) — components, `pixelBasedPreset`, styling rules, required classes, rendering to HTML and plain text, sending, i18n, 102 KB clipping, accessibility; read from `skills/react-email/SKILL.md` and its references in the local clone; rewritten in my own words.
- [Resend: Send Email API](https://resend.com/docs/api-reference/emails/send-email) — 50 recipients, 40 MB attachments, tags, headers, Idempotency-Key (24 h, 256 characters).
- [Resend: Domains](https://resend.com/docs/dashboard/domains/introduction) — subdomain recommendation, tracking per domain, DMARC and BIMI guidance.
- [Resend: Webhook event types, verification and retries](https://resend.com/docs/webhooks/event-types.md) — event names, `resend.webhooks.verify`, svix headers, 8 retry attempts.
- [Resend: Rate limit](https://resend.com/docs/api-reference/rate-limit) — 10 requests per second per team by default, 429 and Retry-After.
- [Google: Email sender guidelines](https://support.google.com/a/answer/81126) — SPF, DKIM (1024 minimum, 2048 recommended), DMARC, TLS, spam rate under 0.30%, one-click unsubscribe headers.
- [LGPD, Lei 13.709/2018](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm) — art. 8 par. 5 (consent revocable at any time), art. 18 item IX, art. 7 item IX.

## engenharia-reversa
- [morluto/rea (MIT)](https://github.com/morluto/rea) — the `reverse-engineer-anything` skill (routing by target, connection rules, JavaScript CLI fallback) and README (what it analyzes, `npx rea-agents setup`).
- [REA DISCLAIMER.md](https://github.com/morluto/rea/blob/main/DISCLAIMER.md) — lawful-use list, what REA will not support, runtime and device warnings, commercial-tool licensing, results grant no rights.
- [REA supported targets and requirements](https://github.com/morluto/rea/blob/main/docs/reference/supported-targets.md) — Node.js version ranges and per-target requirements.
- [Lei 9.609/1998 (programa de computador), Planalto](https://www.planalto.gov.br/ccivil_03/leis/l9609.htm) — article 6 exceptions and article 12 penalty.
- Open question: whether decompilation for interoperability is lawful under Brazilian law for a given case; not answered here, refer to a lawyer.

## enxuto
- [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) (MIT) — the lazy-senior-dev ladder, the levels lite/full/ultra, the `shortcut:` comment, "never cut" list; paraphrased and merged.
- [forrestchang/andrej-karpathy-skills](https://github.com/forrestchang/andrej-karpathy-skills) — idea only, no licence: the four themes (think before coding, simplicity first, surgical changes, goal-driven execution); own wording.
- [affaan-m/ECC](https://github.com/affaan-m/ECC) (MIT) — `coding-standards` skill (KISS/YAGNI/DRY rules); ideas only.
- [Claude Code best practices](https://code.claude.com/docs/en/best-practices) — giving Claude a check to run so it can verify its own work.

## escrever-skill
- [Skill authoring best practices (Claude docs)](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices) — name and description limits, third person, 500-line body, one-level references, evaluation-first, test on all models.
- [Extend Claude with skills (Claude Code docs)](https://code.claude.com/docs/en/skills) — frontmatter fields, 1,536-character listing truncation, accepted keys outside Claude Code, plugin namespacing.
- [skill-creator (anthropics/skills, Apache-2.0)](https://github.com/anthropics/skills/tree/main/skills/skill-creator) — capture-intent interview, progressive disclosure, evals with and without the skill, description optimization, explain-the-why style.
- [writing-skills (obra/superpowers, MIT)](https://github.com/obra/superpowers/tree/main/skills/writing-skills) — skill writing as test-driven development (baseline, write, close loopholes), descriptions state triggers not workflow, when not to create a skill.
- [skill-create command (affaan-m/ECC, MIT)](https://github.com/affaan-m/ECC/blob/main/commands/skill-create.md) — deriving a skill from repeated workflows in the history; adapted in own wording.

## especificar
- OpenSpec (MIT, Fission AI): `schemas/spec-driven/schema.yaml` (proposal and specs instructions: sections, capabilities contract, delta operations, scenario format, 500-character limit, Purpose rule, MODIFIED workflow), `schemas/spec-driven/templates/`, `docs/writing-specs.md` and `docs/concepts.md`. Adapted in own words; forja uses no OpenSpec CLI. Local clone: `/home/claude/novos/Fission-AI_OpenSpec`.
- [Fission-AI/OpenSpec](https://github.com/Fission-AI/OpenSpec) (MIT) — the upstream project and its writing-specs guide.
- [github/spec-kit](https://github.com/github/spec-kit) (MIT) — clarify taxonomy and question rules, requirement-quality checklists, constitution idea; shortened and adapted.
- [spec-kit: spec-driven.md](https://github.com/github/spec-kit/blob/main/spec-driven.md) — specs as the source of truth.
- [addyosmani/agent-skills: spec-driven-development](https://github.com/addyosmani/agent-skills) (MIT) — capability map for multi-capability requests, surfacing assumptions.
- [RFC 2119](https://www.rfc-editor.org/rfc/rfc2119) — meaning of MUST, SHALL, SHOULD and MAY.

## estimar
- [Wikipedia: Three-point estimation](https://en.wikipedia.org/wiki/Three-point_estimation) — PERT formulas, standard deviation, triangular alternative, caveats about distribution and number of tasks.
- [Wikipedia: Cone of uncertainty](https://en.wikipedia.org/wiki/Cone_of_uncertainty) — early estimates off by 0.25x–4x, narrowing is not automatic.
- [Wikipedia: Reference class forecasting](https://en.wikipedia.org/wiki/Reference_class_forecasting) — inside vs outside view, the three steps, Flyvbjerg's method.
- [Mountain Goat Software: Agile estimating and planning presentations](https://www.mountaingoatsoftware.com/uploads/presentations/Introduction-Agile-Estimating-Planning-XP-Oslo-2008.pdf) — only the relative-estimation and shared baseline idea was confirmed.
- [Basecamp Shape Up, ch. 3: Set boundaries](https://basecamp.com/shapeup/1.2-chapter-03) — estimate vs appetite, fixed time and variable scope, small batches.

## explorar
- [OpenSpec explore skill](https://github.com/Fission-AI/OpenSpec/blob/main/skills/openspec-explore/SKILL.md) — the stance, read-only rule, capture offer with separate yes/no, ASCII-only diagrams (MIT, Fission AI)
- [OpenSpec explore guide](https://github.com/Fission-AI/OpenSpec/blob/main/docs/explore.md) — when to explore vs propose (MIT, Fission AI)
- [OpenSpec opsx workflow](https://github.com/Fission-AI/OpenSpec/blob/main/docs/opsx.md) — place of explore in the flow (MIT, Fission AI)
- Local: /home/claude/novos/Fission-AI_OpenSpec/skills/openspec-explore/SKILL.md, docs/explore.md

## feature-flags
- [Pete Hodgson - Feature Toggles (Martin Fowler's site)](https://martinfowler.com/articles/feature-toggles.html) - toggle categories, longevity vs dynamism, toggle point separation, testing both paths, treating toggles as inventory, expiry and caps.
- [OpenFeature - Introduction and specification](https://openfeature.dev/docs/reference/intro) - vendor-neutral API, evaluation context, providers, hooks, events, CNCF incubating status.
- [OpenFeature - Specification](https://openfeature.dev/specification/) - structure of the spec sections (evaluation API, providers, context, hooks).
- [Unleash - Feature flag best practices](https://docs.getunleash.io/topics/feature-flags/feature-flag-best-practices) - unique names, owners and expiry, removal and archive, kill switches, server-side evaluation.
- [PostHog - Feature flag best practices](https://posthog.com/docs/feature-flags/best-practices) - determinism, local evaluation, bootstrapping, naming, cleanup, gate flag.
- [GrowthBook - Feature rules](https://docs.growthbook.io/features/rules) - forced values, percentage rollouts sticky by attribute, experiments.

## feedback-clientes
- [Productboard - A guide to building effective product feedback loops](https://www.productboard.com/blog/a-guide-to-building-effective-product-feedback-loops/) - sources to collect from, centralising in one place, analysing and closing the loop as a continuous process.
- [Productboard - How to organize customer feedback](https://www.productboard.com/blog/how-to-organize-customer-feedback/) - central repository with a standard entry, broad categories plus specific tags, segments, mitigating bias through varied sources and criteria.
- [UserVoice - 7 best practices for closing the customer feedback loop](https://uservoice.com/blog/close-customer-feedback-loop) - personal follow-ups, timing (receipt, decision, shipment), logging messages, honest no.

## git-seguro
- [Git: git-push](https://git-scm.com/docs/git-push) — `--force` vs `--force-with-lease`, explicit expect form, background fetch caveat, `--force-if-includes`.
- [Git: git-reflog](https://git-scm.com/docs/git-reflog) — recovery after reset or rebase; expiry defaults 90 and 30 days; reflogs are local.
- [Claude Code hooks reference](https://code.claude.com/docs/en/hooks) — PreToolUse input (`tool_input.command`), `permissionDecision` output, settings locations, Windows shell behaviour. Open question: `ask` was checked only against the documented format.
- [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/) — message structure, `feat`/`fix`, `!` and `BREAKING CHANGE`.
- [mattpocock/skills: git-guardrails-claude-code](https://github.com/mattpocock/skills) (MIT; local clone) — hook idea and blocked-command list; rewritten as the Node script `hooks/git-guard.mjs`.
- [ECC: safety-guard](https://github.com/affaan-m/ECC) (MIT; local clone) — careful-mode watched patterns; advisory vs enforced distinction.
- [addyosmani/agent-skills: git-workflow-and-versioning](https://github.com/addyosmani/agent-skills) (MIT; local clone) — save points, atomic commits, worktrees.
- [Superpowers: finishing-a-development-branch](https://github.com/obra/superpowers) (MIT; local clone) — three-option finish and confirm-base-branch.

## github
- [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/) — message format, fix/feat/breaking mapping to SemVer.
- [release-please](https://github.com/googleapis/release-please) and [release-please-action](https://github.com/googleapis/release-please-action) — release PR, releasable types, manifest files, permissions, the GITHUB_TOKEN caveat, squash merge recommendation.
- [GitHub docs: about rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets) and [available rules](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets) — plan availability (free for public, Pro/Team/Enterprise for private) and the rule names.
- [GitHub docs: automatic deletion of head branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-the-automatic-deletion-of-branches) — setting location, admin-only, fork behavior.
- [OpenSpec: docs/opsx.md](https://github.com/Fission-AI/OpenSpec/blob/main/docs/opsx.md) (MIT, Fission AI; read) — one folder per change, apply then archive; the branch and PR convention is forja's own.
- [GitHub docs: issue forms syntax](https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/syntax-for-issue-forms) — required keys, labels must exist, folder.
- [GitHub docs: security hardening for GitHub Actions](https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions) — script injection, SHA pinning, least privilege, pull_request_target.
- [Dependabot options reference](https://docs.github.com/en/code-security/dependabot/working-with-dependabot/dependabot-options-reference) — groups, cooldown, commit-message prefix, ecosystems.
- [zizmor](https://github.com/zizmorcore/zizmor), [actionlint](https://github.com/rhysd/actionlint), [dependency-review-action](https://github.com/actions/dependency-review-action), [Trivy action](https://github.com/aquasecurity/trivy-action), [lychee-action](https://github.com/lycheeverse/lychee-action), [gitleaks-action](https://github.com/gitleaks/gitleaks-action) — what each tool checks and its plan or licence requirement.
- [GitHub docs: customizing code scanning (CodeQL)](https://docs.github.com/en/code-security/code-scanning/creating-an-advanced-setup-for-code-scanning/customizing-your-advanced-setup-for-code-scanning) — language identifiers (`javascript-typescript`, `actions`) and weekly schedule.
- Real workflows read for patterns (MIT, paraphrased, not copied): morluto/rea (release-please config, PR template, actionlint config), better-auth/better-auth (zizmor and PR-title workflows; it uses changesets for releases), github/spec-kit (issue forms, `config.yml`, CodeQL, Dependabot). Also adapted: `git-workflow-and-versioning` and `ci-cd-and-automation` (addyosmani/agent-skills), `github-ops` and `git-workflow` (affaan-m/ECC), `triage` and `to-issues` (mattpocock/skills). Better-auth skills were not used (no licence); trailofbits skills not used.

## go-backend
- [Effective Go](https://go.dev/doc/effective_go) and [Go Code Review Comments](https://go.dev/wiki/CodeReviewComments) — idioms, naming, errors, interfaces.
- [net/http package](https://pkg.go.dev/net/http) — routing patterns (Go 1.22), server timeouts, `MaxBytesReader`.
- [errgroup](https://pkg.go.dev/golang.org/x/sync/errgroup) — bounded concurrency with cancellation.
- [log/slog](https://pkg.go.dev/log/slog) — structured logging.
- [Go: Data race detector](https://go.dev/doc/articles/race_detector), [fuzzing](https://go.dev/doc/security/fuzz/) and [govulncheck](https://go.dev/doc/security/vuln/) — testing and security tooling.
- [sqlc documentation](https://docs.sqlc.dev/) — type-safe SQL.
- [ECC: golang-patterns, golang-testing, rules/golang](https://github.com/affaan-m/ECC) (MIT) — checklists; paraphrased.

## homologacao
- [Wikipedia: Acceptance testing](https://en.wikipedia.org/wiki/Acceptance_testing) — acceptance criteria, business-language cases, pass thresholds, sign-off, alpha/beta, contract and regulation acceptance.
- [ISTQB glossary (PDF)](https://api.glossary.istqb.org/storage/help/R0uz58NqLzUz48LVUuyGSF76NFj4LHQazSs0GlNS.pdf) — definitions of acceptance testing, UAT and regression testing.
- [Australian DTA Digital Service Standard, criterion 10: Test the service](https://dta.gov.au/standard/10-test-the-service) — end-to-end tests in an environment mirroring live, documented environments, test plans and scenarios, roll-back option.
- [GOV.UK Service Manual: How the beta phase works](https://www.gov.uk/service-manual/agile-delivery/how-the-beta-phase-works) — testing with a limited set of real users before wider release, keeping the legacy service until live.
- [GOV.UK Service Manual: Quality assurance and testing your service regularly](https://www.gov.uk/service-manual/technology/quality-assurance-testing-your-service-regularly) — testing types, usability and accessibility, automated tests in CI to protect existing behaviour.

## ia-no-produto
- [Anthropic: define success criteria and build evals](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests) — success criteria, eval design principles, grading methods, LLM-grader tips, PHI example.
- [Anthropic: prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) — breakpoints, minimum lengths, TTL, price multipliers (check the page for current numbers).
- [OpenAI: evals guide](https://developers.openai.com/api/docs/guides/evals) — migration guide; datasets from representative inputs, compare against saved results before using scores in CI.
- [OWASP Top 10 for LLM Applications 2025](https://genai.owasp.org/llm-top-10/) — the ten risks cited (prompt injection, improper output handling, system prompt leakage, unbounded consumption, vector and embedding weaknesses).
- [OWASP LLM01 Prompt Injection](https://genai.owasp.org/llmrisk/llm01-prompt-injection/) — mitigation list.
- [pgvector README](https://github.com/pgvector/pgvector) — extension setup, operators, HNSW/IVFFlat parameters, filtering, dimension limits.
- [Lei 13.709/2018 (LGPD)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) — Arts. 6, 11, 20, 33 (only the first 100k characters of the page were read; Art. 20 and 33 were within them).
- [CFM Resolução 2.454/2026 (notícia do portal CFM)](https://portal.cfm.org.br/noticias/cfm-normatiza-uso-da-ia-na-medicina) and [Mayer Brown summary](https://www.mayerbrown.com/pt/insights/publications/2026/03/brazilian-cfm-issues-resolution-on-the-use-of-artificial-intelligence-in-medicine) — oversight, responsibility, disclosure, risk classes, in force 180 days after the 27 Feb 2026 publication.
- [Senado: PL 2338/2023](https://www25.senado.leg.br/web/atividade/materias/-/materia/157233) — passed the Senate and sent to the Câmara on 17 Mar 2025; the Câmara status was not confirmed.

## impacto
- [OpenSpec concepts](https://github.com/Fission-AI/OpenSpec/blob/main/docs/concepts.md) — artifacts and dependency graph the impact step plugs into (MIT, Fission AI)
- [OpenSpec spec-driven schema](https://github.com/Fission-AI/OpenSpec/blob/main/schemas/spec-driven/schema.yaml) — artifact instructions style (MIT, Fission AI)
- [OpenSpec opsx workflow](https://github.com/Fission-AI/OpenSpec/blob/main/docs/opsx.md) — flow where impact is added (MIT, Fission AI)
- Local: skills/diretor/references/registry.md, contract.md, dispatch.md (forja); impact.md itself is forja's own addition, not in OpenSpec

## incidentes
- [Google SRE Book, Managing Incidents](https://sre.google/sre-book/managing-incidents/) — roles, declaring early, live incident document, handoffs.
- [Google SRE Book, Postmortem Culture](https://sre.google/sre-book/postmortem-culture/) — blameless principles, triggers, review, follow-up.
- [Atlassian, Incident management handbook](https://www.atlassian.com/incident-management/handbook) — incident manager role, chat room, tracking.
- [Atlassian, Incident communication](https://www.atlassian.com/incident-management/incident-communication) — status page as source of truth, update cadence, templates, security incidents.
- [Atlassian, Postmortems](https://www.atlassian.com/incident-management/postmortem) — blameless review, five whys, template sections, review timing.
- [PagerDuty, Incident response guide](https://docs.pagerduty.com/ops-guides/incident-response-guide) — structure of roles and process.
- [PagerDuty, Severity levels](https://docs.pagerduty.com/ops-guides/incident-response-guide/severity-levels) — severity criteria; treat the higher level when unsure.
- [PagerDuty, Being on-call](https://docs.pagerduty.com/ops-guides/incident-response-guide/being-oncall) — on-call duties, 5-minute escalation, backup, handoff.
- [ANPD, Incidente de segurança](https://www.gov.br/anpd/pt-br/assuntos/incidente-de-seguranca) — official page: three business days, content for data subjects, criteria for mandatory notification.
- [Resolução CD/ANPD nº 15/2024 (consolidated text, Normas Brasil)](https://www.normasbrasil.com.br/norma/resolucao-15-2024_458235.html) — articles on deadlines, content, record keeping; secondary mirror, to be checked against the Diário Oficial da União.
- [Lei 13.709/2018 (LGPD), art. 48](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) — duty to notify ANPD and data subjects.

## infra-como-codigo
- [Terraform: Remote state](https://developer.hashicorp.com/terraform/language/state/remote) — remote backends, locking, decomposition via shared outputs.
- [OpenTofu: Remote state](https://opentofu.org/docs/language/state/remote/) — same concepts for OpenTofu.
- [Terraform: Workspaces (CLI)](https://developer.hashicorp.com/terraform/cli/workspaces) — shared backend and credentials; separate roots per environment recommended.
- [Terraform: Develop modules](https://developer.hashicorp.com/terraform/language/modules/develop) — when to write modules, flat composition.
- [HCP Terraform recommended practices](https://developer.hashicorp.com/terraform/cloud-docs/recommended-practices) — version control and no manual changes as foundations.
- [Terraform: Import](https://developer.hashicorp.com/terraform/language/import) — import blocks and config generation.
- [Terraform: plan command](https://developer.hashicorp.com/terraform/cli/commands/plan) — `-detailed-exitcode`, `-refresh-only`, `-out`, `-lock-timeout`, `-generate-config-out`.
- [Terraform: Manage sensitive data](https://developer.hashicorp.com/terraform/language/manage-sensitive-data) — secrets in state, `sensitive` limits, ephemeral values.
- [Terraform tutorial: GitHub Actions](https://developer.hashicorp.com/terraform/tutorials/automation/github-actions) — plan on PR with comment, apply on merge.
- [GitHub: Manage environments](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments) — required reviewers, branch restrictions, environment secrets.
- [GitHub: OIDC in AWS](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws) — `id-token: write`, trust conditions on `sub` and `aud`.
- [AWS Well-Architected SEC02-BP05](https://docs.aws.amazon.com/wellarchitected/latest/framework/sec_identities_audit.html) — temporary credentials, least privilege reviews, rotation.
- [Infracost docs](https://www.infracost.io/docs/) — cost estimates in PRs, local parsing, tagging policies.

## integracoes-webhooks
- [Stripe: Receive Stripe events in your webhook endpoint](https://docs.stripe.com/webhooks) — raw body verification, `t`/`v1` signature scheme, 5 minute default tolerance, quick 2xx, duplicate handling by event id, no ordering guarantee, async queues, secret rolling with up to 7 days overlap, retries for up to three days.
- [Stripe API: Idempotent requests](https://docs.stripe.com/api/idempotent_requests) — idempotency keys for safe retries of POSTs.
- [Standard Webhooks specification](https://raw.githubusercontent.com/standard-webhooks/standard-webhooks/main/spec/standard-webhooks.md) — `webhook-id`, `webhook-timestamp`, `webhook-signature`, signed content, dual signatures for rotation, retry schedule, response code handling.
- [Amazon Builders' Library: Timeouts, retries and backoff with jitter](https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter) — timeouts per call, capped exponential backoff, jitter, retry amplification, token-bucket retry budgets, idempotency requirement; also its caution that circuit breakers add hard-to-test modal behavior.
- [Azure Architecture Center: Circuit Breaker pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker) — closed, open, half-open states, relation to retry, when not to use.
- [OWASP SSRF Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html) — DNS resolution checks, blocking private ranges, no redirects, IP pinning.
- [microservices.io: Transactional outbox](https://microservices.io/patterns/data/transactional-outbox.html) — idempotent consumers when publishing from the database.
- [OWASP API Security Top 10 (2023)](https://api-security.owasp.org/editions/2023/en/0x11-t10/) — SSRF and unsafe consumption of APIs as named risks.

## interrogar
- [mattpocock/skills: grilling and grill-with-docs, domain-modeling](https://github.com/mattpocock/skills) (MIT) — design tree, frontier, recommended answers, glossary-as-you-go; adapted to one question at a time.
- [obra/superpowers: brainstorming](https://github.com/obra/superpowers) (MIT) — look before you ask, echo the request back, ask only what changes what gets built.
- [addyosmani/agent-skills: interview-me and idea-refine](https://github.com/addyosmani/agent-skills) (MIT) — one question at a time until confident about the underlying intent.
- [Claude Code best practices: let Claude interview you](https://code.claude.com/docs/en/best-practices) — interview, then write the spec, then build in a fresh session.

## java-spring
- [Spring Boot reference documentation](https://docs.spring.io/spring-boot/reference/) — configuration properties, testing slices, Actuator, virtual threads, `@ServiceConnection`.
- [Spring Data JPA reference](https://docs.spring.io/spring-data/jpa/reference/) — projections, entity graphs, pagination, modifying queries.
- [Spring Security reference](https://docs.spring.io/spring-security/reference/) — `SecurityFilterChain`, method security, resource server, password encoding.
- [Spring Framework: Problem Details (ProblemDetail)](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-ann-rest-exceptions.html) and [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457.html) — error responses.
- [Testcontainers for Java](https://java.testcontainers.org/) — real databases in tests.
- [Quarkus guides](https://quarkus.io/guides/) — CDI scopes, Panache, Dev Services, reactive and blocking.
- [Hibernate ORM user guide](https://docs.jboss.org/hibernate/orm/current/userguide/html_single/Hibernate_User_Guide.html) — fetching strategies and N+1.
- [ECC: springboot-patterns, springboot-security, springboot-tdd, springboot-verification, jpa-patterns, java-coding-standards, mybatis-patterns, quarkus-*](https://github.com/affaan-m/ECC) (MIT) — checklists and review priorities; paraphrased and merged.

## jobs-filas
- [BullMQ: Retrying failing jobs](https://docs.bullmq.io/guide/retrying-failing-jobs) — `attempts`, fixed and exponential backoff formula, jitter option, custom backoff strategies.
- [BullMQ: Job Schedulers (repeatable jobs page)](https://docs.bullmq.io/guide/jobs/repeatable) — schedulers replace repeatable jobs (removed in v6), `upsertJobScheduler`.
- [BullMQ: Concurrency](https://docs.bullmq.io/guide/workers/concurrency) — worker concurrency, multiple workers, sandboxed processors for CPU-bound work.
- [pg-boss](https://pgboss.io/) — Postgres queue using SKIP LOCKED, dead-letter queues, cron scheduling, queue policies, transactional job insertion.
- [pg-boss queue options (docs source)](https://raw.githubusercontent.com/timgit/pg-boss/master/docs/api/queues.md) — `retryLimit`, `retryDelay`, `retryBackoff`, `retryDelayMax`, `expireInSeconds`, `retentionSeconds`, `deadLetter`, policies.
- [Graphile Worker](https://worker.graphile.org/docs) — Postgres queue, exponential backoff, 25 default attempts, crontab, `job_key` dedupe.
- [microservices.io: Transactional outbox](https://microservices.io/patterns/data/transactional-outbox.html) — outbox table, message relay, polling vs log tailing, idempotent consumers.
- [Amazon Builders' Library: Timeouts, retries and backoff with jitter](https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter) — timeouts, capped exponential backoff, jitter, retry amplification, idempotency, per-host offsets for periodic jobs.

## jornadas-usuario
- [NN/g: Journey Mapping 101](https://www.nngroup.com/articles/journey-mapping-101/) — elements of a journey map, one actor, separating research from assumptions.
- [NN/g: User Journeys vs. User Flows](https://www.nngroup.com/articles/user-journeys-vs-user-flows/) — journeys span channels and time with emotions; flows are in-product task steps.
- [NN/g: Personas vs. Jobs-to-Be-Done](https://www.nngroup.com/articles/personas-jobs-be-done/) — how personas and jobs complement each other.
- [Strategyn: Jobs to be Done](https://strategyn.com/jobs-to-be-done/) — solution-free job statements; job map is not a journey map.
- [Mermaid: Flowchart syntax](https://mermaid.js.org/syntax/flowchart.html) — directions, node shapes, edge labels, subgraphs, the lowercase `end` warning.

## lancar
- [Martin Fowler: BlueGreenDeployment](https://martinfowler.com/bliki/BlueGreenDeployment.html) — blue-green switch, rollback, and decoupling schema changes from application releases.
- [Martin Fowler: ParallelChange](https://martinfowler.com/bliki/ParallelChange.html) — expand, migrate, contract phases.
- [Prisma docs: deploy database changes with Prisma Migrate](https://www.prisma.io/docs/orm/prisma-client/deployment/deploy-database-changes-with-prisma-migrate) — `migrate deploy` in CI/CD, not from a local machine against production.
- [GitHub docs: managing environments for deployment](https://docs.github.com/en/actions/managing-workflow-runs-and-deployments/managing-deployments/managing-environments-for-deployment) — required reviewers, wait timer, deployment branches; plan limits for private repositories.
- Adapted with attribution (MIT): `shipping-and-launch` from addyosmani/agent-skills (pre-launch checklist structure, staged rollout, advance/hold/roll-back thresholds), `deployment-patterns` from affaan-m/ECC (rolling, blue-green, canary), `ship-safety` and ADR-0006 references from polarsource/polar (schema-ahead-of-code, blocking DDL, jobs in flight). All paraphrased and merged.

## lgpd
- [Lei 13.709/2018 (LGPD), compiled text](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm) — arts. 5, 6, 7, 9, 11, 14, 15-16, 18-19, 33-36, 37-41, 46-49, 52.
- [Lei 13.787/2018](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/L13787.htm) — prontuário digitisation and the 20-year minimum retention (art. 6).
- [Lei 15.211/2025 (ECA Digital)](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/Lei/L15211.htm) — scope and effective date.
- [ANPD - Comunicação de Incidente de Segurança](https://www.gov.br/anpd/pt-br/canais_atendimento/agente-de-tratamento/comunicado-de-incidente-de-seguranca-cis) — 3 business days, criteria, content.
- [Resolução CD/ANPD 15/2024 (text via Normas Brasil, not an official page)](https://www.normasbrasil.com.br/norma/resolucao-15-2024_458235.html) — article-level details of incident communication; confirm on gov.br/anpd.
- [ANPD - RIPD](https://www.gov.br/anpd/pt-br/canais_atendimento/agente-de-tratamento/relatorio-de-impacto-a-protecao-de-dados-pessoais-ripd) — when a RIPD is expected, minimum content, high-risk criteria.
- [Resolução CD/ANPD 2/2022](https://www.gov.br/anpd/pt-br/acesso-a-informacao/institucional/atos-normativos/regulamentacoes_anpd/resolucao-cd-anpd-no-2-de-27-de-janeiro-de-2022) — small-scale agents, high-risk criteria, doubled deadlines.
- [Resolução CD/ANPD 18/2024 (encarregado), copy hosted by TJBA](https://www.tjba.jus.br/extrajudicial/wp-content/uploads/2024/08/RESOLUCAO-ANPD-No-18-Encarregado-de-Dados.pdf) — designation, publication, conflicts; confirm on gov.br/anpd.
- [ANPD - International Data Transfer](https://www.gov.br/anpd/pt-br/assuntos/assuntos-internacionais/transferencia-internacional-de-dados/international-affairs) — Res. CD/ANPD 19/2024, standard clauses, adequacy.
- [Mattos Filho - end of SCC adaptation period](https://www.mattosfilho.com.br/?p=115485) — secondary source for the 23 Aug 2025 date (title only seen in search; verify on gov.br/anpd).
- [Resolução CFM 1.821/2007](https://sistemas.cfm.org.br/normas/arquivos/resolucoes/BR/2007/1821_2007.pdf) — CFM retention rules for records, see Open questions.

## logo
- [logo-design-skill (kaankiziltug), MIT](https://github.com/kaankiziltug/logo-design-skill) — workflow, references, scripts and templates, read from the local clone `/home/claude/repos/kaankiziltug_logo-design-skill` (SKILL.md, references/, scripts/, LICENSE, TRADEMARKS.md).
- [Upstream LICENSE (MIT)](https://github.com/kaankiziltug/logo-design-skill/blob/main/LICENSE) — copied unmodified into `references/LICENSE-logo-design-skill.txt`.
- [Upstream TRADEMARKS notice](https://github.com/kaankiziltug/logo-design-skill/blob/main/TRADEMARKS.md) — why the logo library is fetched by the user and not redistributed.
- [Next.js docs: favicon, icon and apple-icon metadata files](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/app-icons) — supported file names, types and locations for `favicon`, `icon`, `apple-icon` (fetched).
- [INPI](https://www.gov.br/inpi/pt-br) — Brazilian trademark office, for the clearance search suggestion (page not fetched; the suggestion is general advice, not a legal claim).

## migracao-dados
- [PostgreSQL: COPY](https://www.postgresql.org/docs/current/sql-copy.html) — CSV format, ENCODING, HEADER, ON_ERROR, REJECT_LIMIT.
- [PostgreSQL: INSERT (ON CONFLICT)](https://www.postgresql.org/docs/current/sql-insert.html) — upsert semantics, unique index inference.
- [PostgreSQL: Character set support](https://www.postgresql.org/docs/current/multibyte.html) — LATIN1, WIN1252, UTF8 conversion and validation.
- [Receita Federal: CNPJ alfanumérico (perguntas e respostas)](https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/perguntas-e-respostas/cnpj/cnpj-alfanumerico.pdf) — format, July 2026 start, module 11 check digits.
- [Serpro: incidentes de segurança com dados pessoais](https://www.serpro.gov.br/menu/noticias/noticias-2025/incidentes-seguranca-dados-pessoais) — three business days to notify ANPD, operator duty (Resolução CD/ANPD 15/2024).
- [Lei 13.709/2018 (LGPD)](https://www.planalto.gov.br/ccivil_03/leis/l13709.htm) — principles of necessity and security, roles of controller and operator (text not opened in this research).
- [ANPD: guia de segurança para agentes de pequeno porte](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/anonimizado___guia_orientat-_seg_da_inf_p_atpp.pdf) — referenced for security practice; contents not opened.
- CPF check-digit algorithm and rules were applied from general knowledge; the Receita pamphlet was not opened. Validate against known test numbers.
- Retention periods for legacy data (public records, medical records, tax) per customer.
- Whether the target's import API exists and which business rules it enforces.
- The ANPD security guide and LGPD article text were not opened; verify article-level duties with the customer's DPO.

## migracoes-banco
- [strong_migrations README](https://raw.githubusercontent.com/ankane/strong_migrations/master/README.md) — catalogue of unsafe operations and their safe alternatives (concurrent indexes, NOT NULL via check constraint, NOT VALID foreign keys, batched backfills, timeouts).
- [PostgreSQL docs: CREATE INDEX](https://www.postgresql.org/docs/current/sql-createindex.html) — CONCURRENTLY behaviour, two scans, no transaction block, INVALID index on failure.
- [PostgreSQL docs: ALTER TABLE](https://www.postgresql.org/docs/current/sql-altertable.html) — NOT VALID/VALIDATE lock levels, SET NOT NULL scan skip, ADD COLUMN default rewrite rules, type change rewrite.
- [PostgreSQL docs: Explicit locking](https://www.postgresql.org/docs/current/explicit-locking.html) — ACCESS EXCLUSIVE conflicts and statements that take it.
- [PostgreSQL docs: Client connection defaults](https://www.postgresql.org/docs/current/runtime-config-client.html) — lock_timeout, statement_timeout, idle_in_transaction_session_timeout and the advice to set them per role or session.
- [Stripe: Online migrations at scale](https://stripe.com/blog/online-migrations) — four-step dual-write pattern and incremental change.
- [GitLab: Migration style guide](https://docs.gitlab.com/ee/development/migration_style_guide.html) — no-downtime rule, concurrent indexes, batched background migrations, lock retries, timing budgets, reversibility, one foreign key per transaction.
- [Prisma docs: Development and production workflows](https://www.prisma.io/docs/orm/prisma-migrate/workflows/development-and-production) — migrate dev vs deploy, shadow database, advisory lock.
- [Prisma docs: Customizing migrations](https://www.prisma.io/docs/orm/prisma-migrate/workflows/customizing-migrations) — `--create-only`, rename generates drop+add, expand and contract advice.

## mobile-pwa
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

## modelar-banco
- [PostgreSQL docs: Constraints](https://www.postgresql.org/docs/current/ddl-constraints.html) — ON DELETE actions, FK columns not auto-indexed, CHECK/UNIQUE NULL semantics, NULLS NOT DISTINCT.
- [PostgreSQL docs: CREATE INDEX](https://www.postgresql.org/docs/current/sql-createindex.html) — partial index rules and limits.
- [PostgreSQL docs: UUID type](https://www.postgresql.org/docs/current/datatype-uuid.html) — native UUIDv4 and UUIDv7 generation (the `uuidv7()` function name and version 18 availability come from the functions chapter and release notes; see open question).
- [PostgreSQL wiki: Don't Do This](https://wiki.postgresql.org/wiki/Don't_Do_This) — timestamptz, numeric instead of money, text instead of varchar(n), identity instead of serial, NOT IN.
- [Prisma docs: Indexes](https://www.prisma.io/docs/orm/prisma-schema/data-model/indexes) — `@@index`, `@@unique`, GIN type, partial indexes preview feature.
- [Prisma docs: Customizing migrations](https://www.prisma.io/docs/orm/prisma-migrate/workflows/customizing-migrations) — renames generate drop+add by default.
- [Lei 13.787/2018](https://planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13787.htm) — minimum 20 years from last entry for patient records (art. 6).
- [Lei 13.709/2018 (LGPD)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) — deletion after processing ends and permitted retention (art. 16), data-subject rights (art. 18).

## modelos
- [Model configuration (Claude Code docs)](https://code.claude.com/docs/en/model-config) — aliases, priority order for setting the model, environment variables, effort, `opusplan`, `availableModels`.
- [Advisor tool (Claude Code docs)](https://code.claude.com/docs/en/advisor) — `/advisor`, `advisorModel`, `--advisor`, accepted pairings, requirements, cost, experimental status.
- [Settings reference (Claude Code docs)](https://code.claude.com/docs/en/settings-reference) — `model`, `advisorModel` and `modelSettings` entries.
- [Subagents (Claude Code docs)](https://code.claude.com/docs/en/sub-agents) — `model` and `effort` frontmatter, resolution order, `CLAUDE_CODE_SUBAGENT_MODEL(_FORCE)`, fields ignored for plugin agents.
- [Skills (Claude Code docs)](https://code.claude.com/docs/en/skills) — the skill `model` field applies for one turn when invoked by command.
- [model-route command (affaan-m/ECC, MIT)](https://github.com/affaan-m/ECC/blob/main/commands/model-route.md) — haiku/sonnet/opus heuristic and the required output (model, confidence, reason, fallback).
- Plugin files: `agents/*.md` (10 agents), `skills/diretor/references/registry.md`.
- Open question: on other surfaces of the Claude app, whether the advisor and agent models apply.

## mudanca
- [OpenSpec concepts](https://github.com/Fission-AI/OpenSpec/blob/main/docs/concepts.md) — folder model, specs vs changes, delta idea (MIT, Fission AI)
- [OpenSpec update-change skill](https://github.com/Fission-AI/OpenSpec/blob/main/skills/openspec-update-change/SKILL.md) — coherent revision in any direction, confirm each edit, new-name rule (MIT, Fission AI)
- [OpenSpec spec-driven schema](https://github.com/Fission-AI/OpenSpec/blob/main/schemas/spec-driven/schema.yaml) — artifact dependencies, delta format, skip_specs (MIT, Fission AI)
- Local: /home/claude/novos/Fission-AI_OpenSpec/docs/opsx.md, docs/concepts.md, skills/openspec-update-change/SKILL.md, schemas/spec-driven/

## multi-tenant
- [AWS: SaaS Tenant Isolation Strategies](https://docs.aws.amazon.com/whitepapers/latest/saas-tenant-isolation-strategies/saas-tenant-isolation-strategies.html) — silo, pool and bridge vocabulary and isolation layers (the fetched page was only the introduction; model definitions here also follow the whitepaper's well-known framing; see open questions).
- [Azure Architecture Center: Multitenant data approaches](https://learn.microsoft.com/en-us/azure/architecture/guide/multitenant/approaches/storage-data) — shared database, sharding, dedicated database trade-offs, table-per-tenant antipattern, tenant offboarding, noisy neighbors.
- [PostgreSQL docs: Row Security Policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) — default deny, USING/WITH CHECK, owner and BYPASSRLS bypass, FORCE, referential-integrity bypass, performance cautions.
- [PostgreSQL docs: System administration functions](https://www.postgresql.org/docs/current/functions-admin.html) — `set_config` transaction-local flag and `current_setting` with `missing_ok`.
- [AWS Database Blog: Multi-tenant data isolation with PostgreSQL Row Level Security](https://aws.amazon.com/blogs/database/multi-tenant-data-isolation-with-postgresql-row-level-security/) — session variable pattern, app role without owner/BYPASSRLS, pooler pitfalls, silent filtering behaviour.
- [Meilisearch docs: Tenant tokens](https://www.meilisearch.com/docs/learn/security/multitenancy_tenant_tokens) and [Typesense docs: Scoped search keys](https://typesense.org/docs/29.0/api/api-keys.html) — server-signed tenant scoping for search.
- [Lei 13.787/2018](https://planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13787.htm) — 20-year minimum retention from last entry for patient records.
- [Lei 13.709/2018 (LGPD)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) — deletion and permitted retention (art. 16), data-subject rights (art. 18).

## node-typescript
- [TypeScript handbook and tsconfig reference](https://www.typescriptlang.org/tsconfig/) — `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`.
- [Node.js documentation](https://nodejs.org/docs/latest/api/) — `fetch`, `AbortSignal.timeout`, `AsyncLocalStorage`, process signals.
- [NestJS documentation](https://docs.nestjs.com/) — modules, pipes and validation, guards, exception filters, configuration.
- [Express 5 migration guide](https://expressjs.com/en/guide/migrating-5.html) — async error handling.
- [Fastify documentation](https://fastify.dev/docs/latest/) — validation and serialization, encapsulation.
- [Prisma documentation](https://www.prisma.io/docs) — select/include, transactions, migrate deploy, raw queries.
- [Zod documentation](https://zod.dev/) — schema parsing and inferred types.
- [Vitest guide](https://vitest.dev/guide/) and [MSW docs](https://mswjs.io/docs/) — tests, coverage, network mocking.
- [Node.js Best Practices (goldbergyoni)](https://github.com/goldbergyoni/nodebestpractices) — read for checklist ideas only (CC BY-SA 4.0; nothing copied).
- [ECC: typescript-patterns, backend-patterns, nestjs-patterns, rules/typescript](https://github.com/affaan-m/ECC) (MIT) — review priorities; paraphrased.

## nota-fiscal
- [Portal NFS-e (gov.br/nfse)](https://www.gov.br/nfse/pt-br) — official hub for the national standard.
- [NFS-e FAQ v1.4 (gov.br)](https://www.gov.br/nfse/pt-br/perguntas-frequentes/perguntas-frequentes-nfs-e-v1-4-20261118.pdf) — MEI rule, municipal adherence, ADN sharing from 1 Jan 2026, cancellation parameters (730 days), substitution codes and rules.
- [Implementação da NFS-e (ADN)](https://www.gov.br/nfse/pt-br/municipios/como-implementar-a-nfs-e-1/implementacao-da-nfs-e-adn) — municipal adhesion to ADN.
- [Documentação técnica NFS-e](https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica) — documentation sections, drafts note, layouts replaced 28/09/2025.
- [Manual de contribuintes, API do emissor público](https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/documentacao-atual/manual-contribuintes-emissor-publico-api-sistema-nacional-nfs-e-v1-2-out2025.pdf/@@download/file) — POST /nfse, GET endpoints, events.
- [Contábeis: NFS-e nacional obrigatória em 2026](https://www.contabeis.com.br/noticias/71679/nfs-e-nacional-sera-obrigatoria-para-municipios-a-partir-de-2026/) — LC 214/2025 as legal basis (secondary source).
- [LC 116/2003](https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp116.htm) — service list, ISS limits, place of taxation.
- [Receita Federal: CNPJ alfanumérico](https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/perguntas-e-respostas/cnpj/cnpj-alfanumerico.pdf) — format and check digits.
- [ITI glossário](https://www.gov.br/iti/pt-br/centrais-de-conteudo/glossario) — certificate types, maximum validity depends on type.
- [Focus NFe docs](https://doc.focusnfe.com.br/reference/introducao), [NFE.io docs](https://nfe.io/docs/), [PlugNotas docs](https://docs.plugnotas.com.br/) — capabilities.
- Whether your municipality is on the national emitter, its own system or both: check the portal and the city hall.
- Exact legal retention period for the XML and the place-of-taxation rule for your software service: accountant.
- Mutual TLS, payload encoding and error structure of the Sefin Nacional API: read the current manual; the page summary did not cover them.
- eNotas documentation could not be opened (robots restriction); its capabilities are unverified.
- Whether an A1 certificate's usual validity is one year: not confirmed on an official page; check with the authority.

## notas-cliente
- [OpenSpec: concepts.md](https://github.com/Fission-AI/OpenSpec/blob/main/docs/concepts.md) (MIT, Fission AI; read) — the proposal artifact (why and what changes) used as the source of the draft; the draft step is forja's own.
- [ProductPlan - Release notes best practices](https://www.productplan.com/learn/release-notes-best-practices) - write for customers, plain language, grouping, one-to-two-sentence notes, visuals, multiple channels.
- [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/) - changelogs are for humans, per-release entries, grouped change types, newest first, dates.
- [googleapis/release-please](https://github.com/googleapis/release-please) - generates release PRs and changelog from Conventional Commits; fix, feature and breaking-change version bumps.
- [GitHub Docs - About repository security advisories](https://docs.github.com/en/code-security/security-advisories/working-with-repository-security-advisories/about-repository-security-advisories) - keep vulnerability details private until a fix exists, then publish an advisory with the fixed version.

## notificacoes
- [Apprise (caronc/apprise, BSD 2-Clause)](https://github.com/caronc/apprise) — URL-per-service model, tags with OR and AND logic, priority prefixes and per-call retry on tags, YAML configuration with `template:` placeholders and `APPRISE_TEMPLATE_<NAME>`, Python API (`notify`, tags, attachments), exit status 4 and `--dry-run`, template-security notes; read from the README and `apprise/apprise.py` in the local clone, written in my own words.
- [Apprise API (caronc/apprise-api)](https://github.com/caronc/apprise-api) — `POST /notify` and `POST /notify/{KEY}`, JSON fields (`body`, `title`, `type`, `format`, `tag`, `template`), port 8000, `/config` volume, `APPRISE_AUTH_REQUIRED`, `APPRISE_ALLOW_TEMPLATES`, `STRICT_MODE`, hardened deployment advice. Read from the GitHub page; the first 100,000 characters only, so some environment variables may be missing here.
- [Apprise documentation site](https://appriseit.com/getting-started/) — referenced by the README for service URL formats (not opened individually; look up each service there).
- [LGPD, Lei 13.709/2018](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm) — art. 8 par. 5 and art. 18 item IX on revoking consent; relevant to per-channel opt-out.
- Patterns (outbox, idempotency keys, retry with jitter, dead-letter queue): general engineering practice, not taken from a single source.

## observabilidade
- [Google SRE Book, Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/) — four golden signals, symptoms vs causes, every page actionable, black-box vs white-box.
- [Google SRE Book, Service Level Objectives](https://sre.google/sre-book/service-level-objectives/) — SLI/SLO/SLA, percentiles, error budgets, setting targets.
- [Google SRE Workbook, Alerting on SLOs](https://sre.google/workbook/alerting-on-slos/) — multiwindow multi-burn-rate alerts and example thresholds.
- [OpenTelemetry, Signals](https://opentelemetry.io/docs/concepts/signals/) — traces, metrics, logs.
- [OpenTelemetry, Logs data model](https://opentelemetry.io/docs/specs/otel/logs/data-model/) — trace/span id on logs, severity number ranges.
- [OpenTelemetry, Sampling](https://opentelemetry.io/docs/concepts/sampling/) — when to sample and trade-offs.
- [OpenTelemetry, Handling sensitive data](https://opentelemetry.io/docs/security/handling-sensitive-data/) — minimisation, Collector scrubbing processors, hashing caveat.
- [Grafana, The RED Method](https://grafana.com/blog/the-red-method-how-to-instrument-your-services/) — RED for services, USE for infrastructure.
- [Brendan Gregg, The USE Method](https://www.brendangregg.com/usemethod.html) — utilization, saturation, errors per resource.
- [PagerDuty, Alerting Principles](https://docs.pagerduty.com/ops-guides/incident-response-guide/alerting-principles) — alert priorities, required alert content, testing alerts.
- [Sentry, Data scrubbing](https://docs.sentry.io/security-legal-pii/scrubbing/) — server-side scrubbing on by default; SDK-side controls are in the SDK docs.
- [Lei 12.965/2014 (Marco Civil), art. 15](https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2014/lei/l12965.htm) — 6-month retention of application access logs.
- [Lei 13.709/2018 (LGPD), arts. 15-16, 46](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) — end of processing, deletion, security measures.

## pagamentos-brasil
- [Guia do Pix Automático (BCB, v1.0)](https://www.bcb.gov.br/content/estabilidadefinanceira/pix/guia_pix_automatico.pdf) — roles, authorization journeys, 2 to 10 day scheduling, retry and cancellation rules.
- [Bancos passam a oferecer Pix Automático (Agência Brasil, 2025-06)](https://agenciabrasil.ebc.com.br/economia/noticia/2025-06/bancos-passam-oferecer-pix-automatico-partir-desta-segunda) — launch on 16 June 2025, payer authorizes once.
- [Nova regra do Pix amplia prazo para contestar golpe (Agência Brasil, 2026-09)](https://agenciabrasil.ebc.com.br/economia/noticia/2026-09/nova-regra-do-pix-amplia-prazo-para-contestar-golpe) — MED contest period 30 to 80 days from 1 Sept 2026, IN BCB 766.
- [API Pix (BCB, OpenAPI)](https://github.com/bacen/pix-api) — cob, cobv, rec, webhook endpoints, txid 26 to 35 alphanumeric, mTLS note.
- [Stripe: Pix payments](https://docs.stripe.com/payments/pix) — Pix Automático mandates, refund window, disputes, prohibited MCCs, IOF note.
- [Asaas: visão geral](https://docs.asaas.com/docs/visao-geral), [eventos de webhooks](https://docs.asaas.com/docs/eventos-de-webhooks), [Pix Automático vs Assinaturas](https://docs.asaas.com/docs/diferen%C3%A7a-entre-pix-autom%C3%A1tico-e-assinaturas) — capabilities, at-least-once delivery, persist-id-then-200 flow.
- [Pagar.me docs](https://docs.pagar.me/docs/overview-principal) — methods, recurrence, split, tokenizecard.js.
- [Mercado Pago: Checkout API Orders](https://www.mercadopago.com.br/developers/pt/docs/checkout-api-orders/overview) — methods, notifications, integration steps.
- [iugu: introduction](https://dev.iugu.com/docs/introduction-to-iugu) — methods, subscriptions, split, triggers.
- [Efí: API Pix](https://dev.efipay.com.br/docs/api-pix/) — Pix cob/cobv, boleto, subscriptions, split.
- [PCI SSC: about](https://www.pcisecuritystandards.org/about_us/) — who maintains PCI DSS and who enforces.
- [PCI SSC blog: SAQ A eligibility FAQ](https://blog.pcisecuritystandards.org/faq-clarifies-new-saq-a-eligibility-criteria-for-e-commerce-merchants) — iframe vs redirect, script-attack requirement, 1 April 2025.
- Whether each provider currently offers Pix Automático in production, and its fee: check each provider page.
- Idempotency header names and semantics for Mercado Pago, Pagar.me, Iugu, Efí.
- Card installments support for Stripe in Brazil (page could not be opened).
- Whether a payer can be a legal entity in Pix Automático (one news report says only individuals; BCB guide not conclusive on this point).
- Consumer withdrawal and refund obligations: needs lawyer review.

## pagamentos-polar
- [Polar docs: Merchant of Record](https://polar.sh/docs/merchant-of-record/introduction) and [taxes](https://polar.sh/docs/merchant-of-record/tax) — what Polar collects and remits, seller income-tax duties.
- [Polar docs: supported countries](https://polar.sh/docs/merchant-of-record/supported-countries.md) — payout countries via Stripe Connect Express, Brazil not listed, sanctioned countries (re-verify).
- [Polar docs: fees](https://polar.sh/docs/merchant-of-record/fees) — plan tiers, international card surcharge, dispute and payout fees (as of reading).
- [Polar docs: account reviews](https://polar.sh/docs/merchant-of-record/account-reviews) — review checklist, chargeback threshold, support response time.
- [Polar docs: webhook delivery](https://polar.sh/docs/integrate/webhooks/delivery) and [events](https://polar.sh/docs/integrate/webhooks/events) — signature headers, timeouts, retries, disabling, idempotency, which events grant or revoke access.
- [Polar docs: API introduction](https://polar.sh/docs/api-reference/introduction) — base URLs, tokens, rate limits, dated versions.
- [Polar docs: subscriptions](https://polar.sh/docs/features/subscriptions/introduction), [benefits](https://polar.sh/docs/features/benefits/introduction), [usage-based billing](https://polar.sh/docs/features/usage-based-billing/introduction), [checkout sessions](https://polar.sh/docs/features/checkout/session) — lifecycle, benefit types, meters and credits, session fields.
- Adapted with attribution (MIT): the Polar agent toolkit skills `polar-integration`, `polar-testing`, `polar-config`, `polar-migration` and `setup-polar` (polarsource/agent-toolkit) and the `polar-python-sdk` skill (polarsource/polar); checkout, webhook, test card and migration rules were paraphrased and merged, and details that conflicted with docs.polar.sh were resolved in favour of the docs (for example the webhook timeout is 10 seconds in the docs).

## performance
- [web.dev: Web Vitals](https://web.dev/articles/vitals) — thresholds (LCP 2.5 s, INP 200 ms, CLS 0.1), 75th percentile, field versus lab, lab proxy for INP.
- [web.dev: Optimize Largest Contentful Paint](https://web.dev/articles/optimize-lcp) — the four LCP subparts and their shares, `fetchpriority="high"`, never lazy-load the LCP image.
- [web.dev: Optimize Interaction to Next Paint](https://web.dev/articles/optimize-inp) — input delay, processing, presentation delay; yielding; start from field data.
- [PostgreSQL docs: EXPLAIN](https://www.postgresql.org/docs/current/sql-explain.html) — ANALYZE executes the statement (use a transaction and rollback), BUFFERS, estimate versus actual rows, stale statistics.
- [PostgreSQL docs: pg_stat_statements](https://www.postgresql.org/docs/current/pgstatstatements.html) — enabling and key columns.
- [Prisma docs: query optimization](https://www.prisma.io/docs/orm/prisma-client/queries/query-optimization-performance) — n+1 fixes (`include`, `in`, `relationLoadStrategy: "join"`, `findUnique` batching).
- [Prisma docs: logging](https://www.prisma.io/docs/orm/prisma-client/observability-and-logging/logging) — query log events and `duration`.
- [Next.js docs: package bundling](https://nextjs.org/docs/app/guides/package-bundling) — `next analyze`, `@next/bundle-analyzer`, `optimizePackageImports`, moving rendering work to Server Components.
- [addyosmani/agent-skills: performance-optimization](https://github.com/addyosmani/agent-skills) (MIT; local clone) — measure-fix-verify loop, keep-or-revert rule, attempt ledger, starting budgets; paraphrased.
- [ECC: agents/performance-optimizer.md](https://github.com/affaan-m/ECC) (MIT; local clone) — analysis command ideas.
- Vercel react-best-practices and vercel-optimize (local clone novos/vercel-labs_agent-skills): idea only, no licence; used for the ideas "remove waterfalls first" and "metrics before code", all facts taken from the official docs above.

## pesquisar-antes
- [affaan-m/ECC search-first](https://github.com/affaan-m/ECC/tree/main/skills/search-first) (MIT) — need, search, evaluate, adopt/extend/compose/build decision matrix; paraphrased.
- [addyosmani/agent-skills source-driven-development](https://github.com/addyosmani/agent-skills/tree/main/skills/source-driven-development) (MIT) — detect stack and versions, fetch the specific official page, source hierarchy, cite sources.
- [Claude Code best practices](https://code.claude.com/docs/en/best-practices) — give Claude something to check against and the facts it cannot see.
- [npm docs: npm-view and npm-audit](https://docs.npmjs.com/cli/v10/commands/npm-view) — registry inspection commands named in the workflow.

## pesquisar-mercado
- **foundation:** research question, alternatives list, jobs for the primary segment, bottom-up sizing with range, assumptions table. Acceptance: a go / narrow / no-go decision is recorded.
- **mvp:** full competitor matrix (Tier 1 in depth), positioning statement, 2–3 price hypotheses with tests, first 5–10 customer conversations summarised.
- **growth:** quarterly matrix refresh, win/loss notes, price experiments results, segment expansion sizing.
- **Decisions the user must make:** primary segment (specialty and size), who pays, price model (per professional vs per clinic), time-box. Recommend the narrowest segment you can reach personally.
- **Dependencies:** receives constraints from the `brasil` and `seguranca-conformidade` departments; provides segment, jobs and risks to `definir-mvp`, `jornadas-usuario`, `priorizar`.
- "1% of a US$ X billion market": replace with a bottom-up count of reachable customers.
- Copying a competitor's feature list as the plan: pick the decisive features and a differentiator instead.
- Declaring "no competitors": list substitutes and the status quo.
- Treating one review site ranking as market share: it measures reviews, not customers.
- Research without a decision: state the decision first.
- Undated prices and screenshots: always record the date.
- Reusing last year's brief without re-dating the prices.
- Quoting a market report without checking its method.
- Receives real customer voice later from `feedback-clientes` to refresh the brief.
- Feeds `definir-mvp` with segment, jobs, risks and positioning.
- Feeds `jornadas-usuario` with persona hypotheses and workarounds.
- Feeds `priorizar` with differentiators and table-stakes features (Kano must-be).
- Receives legal and sector constraints from the `brasil` and `seguranca-conformidade` departments.
- [Atlassian: Competitive analysis guide](https://www.atlassian.com/teams/marketing/guide/competitive-analysis) — steps, three-tier competitor list, what to compare, refresh each quarter, customer interviews and review sites as sources.
- [TechCrunch: How to calculate your startup's TAM, SAM and SOM](https://techcrunch.com/2022/03/09/how-to-calculate-your-startups-tam-sam-and-som/) — definitions, top-down vs bottom-up, pitfalls (inflated estimates, unverified figures).
- [Strategyn: Jobs to be Done](https://strategyn.com/jobs-to-be-done/) — solution-free job statements, job map, desired outcomes.
- [NN/g: Personas vs. Jobs-to-Be-Done](https://www.nngroup.com/articles/personas-jobs-be-done/) — how jobs and personas complement each other.
- [Atlassian: Product brief](https://www.atlassian.com/agile/product-management/product-brief) — evidence, assumptions and open questions in a brief.

## planejar
- OpenSpec (MIT, Fission AI): `schemas/spec-driven/schema.yaml` design and tasks instructions (when design is required, sections, checkbox format and what counts as done, verification per task, groups land their own tests and docs, follow-up section) and `schemas/spec-driven/templates/`. Own wording; forja does not use the OpenSpec CLI.
- [Fission-AI/OpenSpec](https://github.com/Fission-AI/OpenSpec) (MIT) — upstream project.
- [github/spec-kit](https://github.com/github/spec-kit) (MIT) — constitution gate idea, research then design, cross-artifact analysis.
- [obra/superpowers: writing-plans](https://github.com/obra/superpowers) (MIT) — plans for a reader who has not seen the code, bite-sized steps with exact files and tests.
- [addyosmani/agent-skills: planning-and-task-breakdown](https://github.com/addyosmani/agent-skills) (MIT) — dependency graph, vertical slicing, task sizing, checkpoints.
- [mattpocock/skills: to-tickets](https://github.com/mattpocock/skills) (MIT) — tracer-bullet slices and expand-migrate-contract for wide refactors.

## priorizar
- [Intercom: RICE, simple prioritization for product managers](https://www.intercom.com/blog/rice-simple-prioritization-for-product-managers/) — factors, impact and confidence scales, effort in person-months, formula, record deviations.
- [Atlassian: Prioritization frameworks](https://www.atlassian.com/agile/product-management/prioritization-framework) — MoSCoW, Kano, value vs effort, RICE trade-offs and how to choose.
- [Wikipedia: MoSCoW method](https://en.wikipedia.org/wiki/MoSCoW_method) — category definitions and pitfalls (ambiguous Won't, no ordering inside a bucket).
- [Wikipedia: Kano model](https://en.wikipedia.org/wiki/Kano_model) — categories, paired questionnaire, evaluation table.
- [Scaled Agile Framework: WSJF](https://framework.scaledagile.com/wsjf) — WSJF as cost of delay over job size, cost-of-delay components, ignoring sunk cost.

## progresso-marcos
- [GSD Core (open-gsd/gsd-core)](https://github.com/open-gsd/gsd-core) — README says structured artifacts such as STATE.md and CONTEXT.md persist across sessions; phase loop discuss/plan/execute/verify/ship. File contents were not confirmed from the docs, so the layout here is this skill's own design.
- [OpenSpec: concepts.md](https://github.com/Fission-AI/OpenSpec/blob/main/docs/concepts.md) (MIT, Fission AI; read) — changes in flight versus archived changes; reading them as a progress source is forja's own use.
- [BMad Method docs](https://docs.bmad-method.org/) — landing page shows epics/initiatives, the ticket tree and a "learn and adjust" loop after build and verify; sprint-status and course-correction pages were not read.
- [GitHub CLI manual: gh pr view](https://cli.github.com/manual/gh_pr_view) — `--json` fields (milestone, state, mergedAt) used for reconciliation.
- Burn-up vs burn-down, velocity forecast — general agile practice; no single source fetched in this pass.

## propor
- [OpenSpec propose skill](https://github.com/Fission-AI/OpenSpec/blob/main/skills/openspec-propose/SKILL.md) — one-step artifact generation, planning boundary, ambiguity rule (MIT, Fission AI)
- [OpenSpec opsx workflow](https://github.com/Fission-AI/OpenSpec/blob/main/docs/opsx.md) — propose, apply, archive flow (MIT, Fission AI)
- [OpenSpec spec-driven schema](https://github.com/Fission-AI/OpenSpec/blob/main/schemas/spec-driven/schema.yaml) — artifact order and instructions (MIT, Fission AI)
- Local: /home/claude/novos/Fission-AI_OpenSpec/skills/openspec-propose/SKILL.md, docs/opsx.md

## python-backend
- [FastAPI documentation](https://fastapi.tiangolo.com/) — dependencies, response models, async vs sync path operations, testing.
- [Django documentation](https://docs.djangoproject.com/en/stable/) — querysets (`select_related`), transactions, deployment checklist.
- [SQLAlchemy 2.0 documentation](https://docs.sqlalchemy.org/en/20/) — 2.0 style, loader strategies, sessions.
- [pytest documentation](https://docs.pytest.org/) — fixtures, parametrize.
- [Ruff documentation](https://docs.astral.sh/ruff/) — lint and format rules.
- [Pydantic documentation](https://docs.pydantic.dev/latest/) — models and settings.
- [ECC: python-patterns, python-testing, fastapi-patterns, django-*, rules/python](https://github.com/affaan-m/ECC) (MIT) — checklists; paraphrased.

## react-boas-praticas
- [Next.js docs: Fetching data](https://nextjs.org/docs/app/getting-started/fetching-data) — parallel and sequential fetching, streaming with Suspense and `loading.js`, `React.cache`, preloading, `use()` with promises.
- [Next.js docs: Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components) — `"use client"` boundary and bundle impact, passing minimal props, children slots, providers, `server-only`.
- [Next.js docs: Lazy loading](https://nextjs.org/docs/app/guides/lazy-loading) — `next/dynamic`, `ssr: false` restrictions, loading on interaction, preload on intent.
- [Next.js docs: Data security](https://nextjs.org/docs/app/guides/data-security) — data access layer, DTOs, Server Action authn/authz, return values, audit list.
- [Next.js docs: after](https://nextjs.org/docs/app/api-reference/functions/after) — non-blocking work, best-effort durability, stable since v15.1.0.
- [Next.js docs: optimizePackageImports](https://nextjs.org/docs/app/api-reference/config/next-config-js/optimizePackageImports) — option marked experimental, default optimized package list.
- [React docs: React Compiler introduction](https://react.dev/learn/react-compiler/introduction) — automatic memoization, stable status, manual memoization guidance, Next.js 15.3.1 or later.
- [vercel-labs/agent-skills react-best-practices and composition-patterns](https://github.com/vercel-labs/agent-skills) — idea only, no licence file in the local clone (`/home/claude/novos/vercel-labs_agent-skills`); category list and rule topics used as a checklist of ideas, all text written in own wording and facts taken from the Next.js and React docs above.

## regras
- [Claude Code: How Claude remembers your project — `.claude/rules/` and path-specific rules](https://code.claude.com/docs/en/memory) — rules directory, `paths` front matter, user-level rules, symlink behaviour.
- [Claude Code: Plugins reference](https://code.claude.com/docs/en/plugins-reference) — plugin components (rules are not one of them; hence the installer).
- [ECC: rules/ layered structure and installer](https://github.com/affaan-m/ECC) (MIT) — common + language layering and "specific overrides general"; forja added detection, hashes and preservation of edits.

## resolver-feedback-pr
- [gh pr view manual](https://cli.github.com/manual/gh_pr_view) — `--comments`, `--json` fields (reviews, comments, reviewDecision, latestReviews).
- [gh pr edit manual](https://cli.github.com/manual/gh_pr_edit) — `--add-reviewer` also re-requests a review.
- [GitHub REST: pull request review comments](https://docs.github.com/en/rest/pulls/comments) — listing comments, `in_reply_to_id`, the replies endpoint, pagination limits.
- [GitHub Docs: commenting on a pull request](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/reviewing-changes-in-pull-requests/commenting-on-a-pull-request) — resolving conversations, who can resolve, out-of-scope feedback to an issue.
- [Superpowers: receiving-code-review](https://raw.githubusercontent.com/obra/superpowers/main/skills/receiving-code-review/SKILL.md) — verify first, no performative agreement, push back with reasons, implementation order, reply in threads.
- Every compound engineering's resolve-pr-feedback — mentioned in the brief; the page was not fetched. GraphQL `reviewThreads` field names are from general knowledge and flagged for verification.

## retrospectiva
- [Sprint retrospective play (Atlassian Team Playbook)](https://www.atlassian.com/team-playbook/plays/retrospective) — steps and timings, 4–8 attendees, formats (4Ls, Sad/Mad/Glad), owner and deadline on every action, actions into the planning tool.
- [Agile Retrospectives (Derby and Larsen, Pragmatic Bookshelf)](https://pragprog.com/titles/dlret/agile-retrospectives/) — book page fetched; it did not list the five phases, which are cited from the authors' well-known model and should be verified in chapter 3.
- [Google SRE Book, Postmortem Culture](https://sre.google/sre-book/postmortem-culture/) — blameless postmortem principles (not re-fetched in this pass; verify before quoting).

## revisar
- [Google Engineering Practices: The Standard of Code Review](https://google.github.io/eng-practices/review/reviewer/standard.html) — approve when the change improves code health; label nits.
- [Superpowers: requesting-code-review and receiving-code-review](https://github.com/obra/superpowers) (MIT; local clone novos/obra_superpowers) — fresh-context reviewer, verify before implementing, no performative agreement; paraphrased.
- [addyosmani/agent-skills: code-review-and-quality](https://github.com/addyosmani/agent-skills) (MIT; local clone) — five axes, structural remedies, change sizing.
- [ponytail-review](https://github.com/DietrichGebert/ponytail) (MIT; local clone repos/DietrichGebert_ponytail/skills/ponytail-review) — numbered groups and verdict line; format only.

## saas-boilerplate
- [Open SaaS repository (wasp-lang/open-saas, MIT)](https://github.com/wasp-lang/open-saas) — structure (`template/app`, `main.wasp.ts`, feature folders), the three bundled skills (getting-started, guided-tour, add-wasp-skills), CLAUDE.md fetch-the-docs rule.
- [Open SaaS docs index (llms.txt)](https://docs.opensaas.sh/llms.txt) — list of guides: Getting Started, Guided Tour, payments, deploying, updating.
- [Open SaaS Getting Started](https://raw.githubusercontent.com/wasp-lang/open-saas/main/opensaas-sh/blog/src/content/docs/start/getting-started.mdx) — prerequisites, install, `wasp new`, DB, migration, env, ports.
- [Open SaaS Guided Tour](https://raw.githubusercontent.com/wasp-lang/open-saas/main/opensaas-sh/blog/src/content/docs/start/guided-tour.md) — project structure and the customization checklist.
- [Wasp CLI reference](https://wasp.sh/docs/general/cli) — which commands exist (`wasp start db`, `wasp db migrate-dev`, `wasp build`, `wasp deploy`, `wasp clean`).
- [Wasp quick start](https://wasp.sh/docs/quick-start) — installation, WSL2 requirement.
- Open questions: the Node.js minimum differs between the sources read (template `.nvmrc` vs the Wasp quick start page) and the template pins Wasp `^0.27.0` while the Wasp `llms.txt` page names 0.26 as latest; check `wasp version`, `.nvmrc` and the docs at the time of use.

## segredos-config
- [The Twelve-Factor App: Config](https://12factor.net/config) — config in environment variables, open-source test, no named env groups.
- [OWASP Secrets Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html) — centralization, rotation, least privilege, CI/CD, leak response, auditing.
- [GitHub Docs: About secret scanning](https://docs.github.com/en/code-security/secret-scanning/introduction/about-secret-scanning) — history scanning, availability, rotate-first guidance.
- [GitHub Docs: About push protection](https://docs.github.com/en/code-security/secret-scanning/introduction/about-push-protection) — blocking pushes, bypass logging, availability.
- [GitHub Docs: OpenID Connect](https://docs.github.com/en/actions/security-for-github-actions/security-hardening-your-deployments/about-security-hardening-with-openid-connect) — short-lived tokens instead of stored credentials.
- [GitHub Docs: OIDC in AWS](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws) — `id-token: write`, `sub`/`aud` conditions, role assumption action.
- [GitHub Docs: Managing environments](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments) — environment secrets released after protection rules.
- [Gitleaks README](https://github.com/gitleaks/gitleaks) — pre-commit hook, `git`/`dir`/`stdin` commands, deprecation of `detect`/`protect`.
- [envalid README](https://github.com/af/envalid) — `cleanEnv`, validators, exit on invalid env.
- [Zod](https://zod.dev/) — schema validation for TypeScript.
- [HashiCorp Vault: Lease, renew, revoke](https://developer.hashicorp.com/vault/docs/concepts/lease) — dynamic secrets, TTL, revocation.
- [AWS Well-Architected SEC02-BP05](https://docs.aws.amazon.com/wellarchitected/latest/framework/sec_identities_audit.html) — temporary credentials, 90-day rotation for unavoidable long-term keys.
- [Docker Compose: environment variable best practices](https://docs.docker.com/compose/how-tos/environment-variables/best-practices/) — secrets feature over env vars.

## seguranca
- [OWASP Top 10:2025](https://top10.owasp.org/2025/) — current category list (A01 Broken Access Control through A10 Mishandling of Exceptional Conditions) used to organize the rules.
- [OWASP ASVS 5.0.0](https://asvs.owasp.org/) — requirement style and chapter structure; cite requirements with the version.
- [CWE Top 25 (2025)](https://cwe.mitre.org/top25/) — weakness identifiers for findings.
- [OWASP Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) — cookie attributes, `__Host-` prefix, renewal after privilege change.
- [OWASP Secure Headers Project](https://owasp.org/www-project-secure-headers/) — header guidance (values chosen by me; the page itself lists no values, so confirm against the project repository).
- [cloudflare/security-audit-skill](https://github.com/cloudflare/security-audit-skill) — MIT licence, Copyright (c) 2025-2026 Cloudflare, Inc. Evidence rules, severity anchors, audit phases and the 14 reference topics are paraphrased and condensed in my own wording; no file is copied.
- Addy Osmani, `security-and-hardening` (agent-skills, MIT) and ECC `security-review` (MIT): general hardening checklist ideas, merged and reworded.

## seo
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

## sessao
- [Manage sessions (Claude Code docs)](https://code.claude.com/docs/en/sessions) — `--continue`, `--resume`, `/resume`, `/rename`, `/clear`, `/compact [instructions]`, `/context`, `--fork-session`.
- [Run parallel sessions with worktrees (Claude Code docs)](https://code.claude.com/docs/en/worktrees) — `--worktree`, location and branch naming, cleanup prompt, `.worktreeinclude`.
- [save-session and resume-session commands (affaan-m/ECC, MIT)](https://github.com/affaan-m/ECC) — the idea of recording what worked with evidence, what failed and why, untried ideas, file states, and verifying before resuming; and the strategic-compact skill (compact at task boundaries, not arbitrarily).
- [handoff skill (mattpocock/skills, MIT)](https://github.com/mattpocock/skills/tree/main/skills/productivity/handoff) — do not duplicate other artifacts, reference them; redact sensitive data; suggested skills section.
- [using-git-worktrees (obra/superpowers, MIT)](https://github.com/obra/superpowers/tree/main/skills/using-git-worktrees) — detect existing isolation first, ignore the worktree folder, set up the project per worktree.

## shadcn
- [shadcn/ui CLI docs](https://ui.shadcn.com/docs/cli) — command list and flags (init, add, apply, preset, search, view, docs, info, build, migrate, eject); fetched.
- [components.json docs](https://ui.shadcn.com/docs/components-json) — fields, immutable options, Tailwind v4 blank config, registries; fetched.
- [Theming docs](https://ui.shadcn.com/docs/theming) — CSS variable convention, OKLCH, `@theme inline`, dark mode, base colours; fetched.
- [Registry getting started](https://ui.shadcn.com/docs/registry/getting-started) and [registry-item.json](https://ui.shadcn.com/docs/registry/registry-item-json) — `registry.json`, item types, `build`, targets, `cssVars`, dependencies; fetched.
- [Next.js installation](https://ui.shadcn.com/docs/installation/next) — `init -t next`, adding components; fetched.
- [Field component docs](https://ui.shadcn.com/docs/components/radix/field) — Field family and `data-invalid`/`aria-invalid`; fetched.
- [shadcn-ui/ui skills/shadcn](https://github.com/shadcn-ui/ui/tree/main/skills/shadcn) (MIT, local clone `/home/claude/repos/shadcn-ui_ui`) — the styling, forms, composition and icon rules, adapted. Open question: the local skill mentions a `ui-sdk` base and `--only` preset parts; `ui-sdk` is not in the public CLI docs page that was fetched (bases listed there: base, radix, aria), so it is not recommended here.

## tdd
- [mattpocock/skills: tdd](https://github.com/mattpocock/skills) (MIT; local clone novos/mattpocock_skills, including tests.md and mocking.md) — seams, vertical slices, tautological and implementation-coupled tests, boundary mocking, injection; paraphrased.
- [Superpowers: test-driven-development](https://github.com/obra/superpowers) (MIT; local clone) — watch it fail, minimal code, delete code written before the test; paraphrased.
- [addyosmani/agent-skills: test-driven-development](https://github.com/addyosmani/agent-skills) (MIT; local clone) — stack discovery and test sizing ideas.
- [Martin Fowler: Test Pyramid](https://martinfowler.com/bliki/TestPyramid.html) — many fast unit tests, fewer service and UI tests, avoid the inverted pyramid, write a unit test for a bug found by a broad test.
- [Vitest guide](https://vitest.dev/guide/) — runner referenced in the plan (page not fetched this session; open question: confirm fake-timer API names `vi.useFakeTimers` against the docs).

## testar-webapp
- [Playwright: Best practices](https://playwright.dev/docs/best-practices) — user-visible behavior, isolation, locators, web-first assertions, mocking third parties, trace on first retry, lint for floating promises, sharding.
- [Playwright: Authentication](https://playwright.dev/docs/auth) — `storageState`, setup project and `dependencies`, per-worker accounts, multiple roles, session storage and IndexedDB notes, git-ignoring `playwright/.auth`.
- [Playwright: Locators](https://playwright.dev/docs/locators) — locator priority, strictness, filtering, avoiding CSS and XPath.
- [Playwright: webServer](https://playwright.dev/docs/test-webserver) — `command`, `url`, `reuseExistingServer`, `timeout`, multiple servers.
- [Playwright: Continuous Integration](https://playwright.dev/docs/ci) — workers in CI, global timeout, browser install, official Docker image, artifact upload.
- [Playwright: Sharding](https://playwright.dev/docs/test-sharding) and [Retries](https://playwright.dev/docs/test-retries) — `--shard`, blob reporter and `merge-reports`, `fullyParallel`, flaky classification, `testInfo.retry`.
- [Playwright: Visual comparisons](https://playwright.dev/docs/test-snapshots) — `toHaveScreenshot`, `--update-snapshots`, `threshold` and `maxDiffPixels`, platform-specific baselines.
- Anthropic `webapp-testing` skill (anthropics/skills, Apache-2.0, read from the local clone): explore-first workflow, wait for the page to settle, server lifecycle helper idea, screenshots and console capture; reimplemented in my own words for Playwright Test in TypeScript, no files copied.
- Addy Osmani `browser-testing-with-devtools` and `test-driven-development` (agent-skills, MIT): treating browser content as untrusted data, isolating the browser profile, the test pyramid and flaky-test guidance, merged and reworded.
- ECC `e2e-testing` (MIT): test layout and fixtures ideas, reworded.

## testes-carga
- [Grafana k6, Test types](https://grafana.com/docs/k6/latest/testing-guides/test-types/) — smoke, average-load, stress, soak, spike, breakpoint; simple shapes.
- [Grafana k6, Thresholds](https://grafana.com/docs/k6/latest/using-k6/thresholds/) — pass/fail syntax, `abortOnFail`, per-tag thresholds, exit code.
- [Grafana k6, Open and closed models](https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/) — arrival-rate executors and coordinated omission.
- [Grafana k6, Automated performance testing](https://grafana.com/docs/k6/latest/testing-guides/automated-performance-testing/) — smoke tests in CI, scheduling, avoiding flakiness, careful production testing.
- [Grafana k6, Running large tests](https://grafana.com/docs/k6/latest/testing-guides/running-large-tests/) — generator sizing, OS limits, generator vs system errors.
- [Artillery, ensure plugin](https://www.artillery.io/docs/reference/extensions/ensure) — p95/p99 thresholds, non-zero exit on failure.
- [Locust, Running without the web UI](https://docs.locust.io/en/stable/running-without-web-ui.html) — headless flags, exit codes, failing on stats, CI example.
- [Brendan Gregg, The USE Method](https://www.brendangregg.com/usemethod.html) — finding resource bottlenecks.
- [Google SRE Book, Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/) — latency, saturation and percentile thinking.

## testes-integracao
- [Testcontainers](https://testcontainers.com/) and [Testcontainers for Java](https://java.testcontainers.org/) — containers per language, reuse, modules.
- [Spring Boot: Testcontainers support](https://docs.spring.io/spring-boot/reference/testing/testcontainers.html) — `@ServiceConnection`.
- [WireMock documentation](https://wiremock.org/docs/) — stubbing, fault simulation, request verification.
- [Mock Service Worker](https://mswjs.io/docs/) — network-level mocking in Node.
- [Pact documentation](https://docs.pact.io/) — consumer-driven contracts, provider verification, can-i-deploy.
- [ASP.NET Core integration tests](https://learn.microsoft.com/en-us/aspnet/core/test/integration-tests) — `WebApplicationFactory`.
- [Martin Fowler: The Practical Test Pyramid](https://martinfowler.com/articles/practical-test-pyramid.html) — integration and contract layers.
- [ECC: springboot-tdd, python-testing, golang-testing, csharp-testing, contract-first](https://github.com/affaan-m/ECC) (MIT) — per-stack practices; paraphrased.

## trilha-auditoria
- [Lei 13.787/2018](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/L13787.htm) — art. 2 integrity/authenticity/confidentiality, art. 4 protection against unauthorised access and alteration, art. 6 retention of at least 20 years and recording of final disposal.
- [Lei 12.965/2014 (Marco Civil da Internet)](https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2014/lei/l12965.htm) — arts. 10, 13, 15 on log retention (1 year connection logs, 6 months application access logs).
- [Lei 13.709/2018 (LGPD)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm) — art. 6, X accountability, art. 37 processing records, art. 40 log standards, art. 46 security.
- [Resolução CFM 1.821/2007](https://sistemas.cfm.org.br/normas/arquivos/resolucoes/BR/2007/1821_2007.pdf) — arts. 2-5 and 7-8 on digitised records, NGS2, digital signature, retention; amended by Res. CFM 2.218/2018.
- [Parecer CFM 19/2026](https://portal.cfm.org.br/wp-content/uploads/2026/06/19_2026.pdf) — CFM reading of 20-year retention, disposal record and NGS2 reference (an opinion, not a resolution).

## upload-arquivos
- [OWASP File Upload Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html) — allowlists, content-type and signature checks, renaming, size limits, storage separation, malware scanning, CDR, authorization.
- [OWASP: Unrestricted File Upload](https://community.owasp.org/vulnerabilities/Unrestricted_File_Upload) — risks (web shells, XSS, parser exploits, overwrite, DoS) and mitigations including attachment disposition and nosniff.
- [AWS S3: Sharing objects with presigned URLs](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html) — bearer-token nature, expiry limits by credential type, checksums, signature-age policy, audit and log caution.
- [AWS S3: Uploading objects with presigned URLs](https://docs.aws.amazon.com/AmazonS3/latest/userguide/PresignedUrlUploadObject.html) — PUT upload, signed content type, overwrite behaviour.
- [AWS S3 API: Browser-based POST (SigV4) policy conditions](https://docs.aws.amazon.com/AmazonS3/latest/API/sigv4-HTTPPOST.html) — `content-length-range`, `starts-with`, expiration; the fetched page was a landing page, so the exact condition syntax should be confirmed against the current POST policy page.
- [Lei 13.787/2018](https://planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13787.htm) — digitization of prontuários (Arts. 2-3), 20-year minimum retention (Art. 6), evidentiary value (Art. 5).
- [Lei 13.709/2018 (LGPD)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) — health data as sensitive data (Art. 5 II), Art. 11, security measures (Art. 46), deletion (Art. 16).

## verificar
- [Superpowers: verification-before-completion](https://github.com/obra/superpowers) (MIT; local clone novos/obra_superpowers) — iron law, gate function, common-failures table; paraphrased.
- [ECC: verification-loop](https://github.com/affaan-m/ECC) (MIT; local clone repos/affaan-m_ECC) — phase list and PASS/FAIL report idea.
- [Git: git-diff documentation](https://git-scm.com/docs/git-diff) — reviewing the working tree diff.
- [OpenSpec: openspec-verify-change](https://github.com/Fission-AI/OpenSpec/blob/main/skills/openspec-verify-change/SKILL.md) (MIT, Fission AI; read) — the three dimensions (completeness, correctness, coherence), CRITICAL/WARNING/SUGGESTION severities, REMOVED/RENAMED handling, advisory stance; the Impact and Docs coverage checks are forja additions.
- [GitHub Actions: workflow syntax](https://docs.github.com/en/actions/writing-workflows/workflow-syntax-for-github-actions) — where the project's CI commands live (page not fetched this session; open question).

## video-lancamento
- [latent-spaces/brag (MIT)](https://github.com/latent-spaces/brag) — the `brag` and `brag-slim` skills read in full: creative laws, tones, option table, rubric, delivery steps, voice opt-in rule, vertical safe zone.
- [brag music licence note](https://github.com/latent-spaces/brag/blob/main/skills/brag/assets/music/README.md) — bundled music is CC BY 4.0 and separate from the MIT code.
- [HyperFrames (HeyGen, Apache-2.0)](https://github.com/heygen-com/hyperframes) — requirements (Node 22.19+, FFmpeg) and `init`, `preview`, `render` commands.
- [brag docs: other agents](https://github.com/latent-spaces/brag/blob/main/docs/other-agents.md) — how the skills are installed outside Claude Code.
- Open question: `npx hyperframes check` and `npx hyperframes tts` are used by the brag skill but the Hyperframes README did not document them; confirm with `--help`.

## virar-issues
- [OpenSpec: opsx.md and concepts.md](https://github.com/Fission-AI/OpenSpec/blob/main/docs/opsx.md) (MIT, Fission AI; read) — tasks.md as the tracked work list of a change; the group-to-issue step is forja's own.
- [mattpocock/skills: to-tickets, triage](https://github.com/mattpocock/skills) (MIT) — tracer-bullet slices with blocking edges, quiz the user on granularity before publishing, dependency-order creation, local-files fallback.
- [github/spec-kit](https://github.com/github/spec-kit) (MIT) — the taskstoissues idea (tasks to issues on GitHub); the command text itself was not read, only the idea is used.
- [GitHub CLI manual: gh issue create](https://cli.github.com/manual/gh_issue_create) — flags `--title`, `--body-file`, `--label`, `--milestone`, `--template`, `--parent`, `--blocked-by`, `--blocking` (fetched and read).
- [GitHub Docs: adding sub-issues](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/adding-sub-issues) — up to 100 sub-issues per parent and 8 levels of nesting.

## whatsapp
- [Pricing on the WhatsApp Business Platform](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing) — per-message billing from 1 July 2025, categories, rate-change dates, free entry-point window.
- [Send messages](https://developers.facebook.com/documentation/business-messaging/whatsapp/messages/send-messages) — customer service window, free-form vs template, opt-in.
- [Templates overview](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/overview) — statuses, quality, limits.
- [Template categorization](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/template-categorization) — category definitions and recategorization.
- [Webhooks overview](https://developers.facebook.com/documentation/business-messaging/whatsapp/webhooks/overview) — retries up to 7 days, payload fields, BSUID.
- [Create a webhook endpoint](https://developers.facebook.com/documentation/business-messaging/whatsapp/webhooks/create-webhook-endpoint) — verification handshake and X-Hub-Signature-256.
- [Message status webhook reference](https://developers.facebook.com/documentation/business-messaging/whatsapp/webhooks/reference/messages/status) — status values and errors.
- [Messaging limits](https://developers.facebook.com/documentation/business-messaging/whatsapp/messaging-limits) — tiers, scaling, verification path.
- [Get opt-in](https://developers.facebook.com/documentation/business-messaging/whatsapp/getting-opt-in) — opt-in requirements and opt-out.
- [Get started](https://developers.facebook.com/documentation/business-messaging/whatsapp/get-started) — system user token permissions, test number.
- [WhatsApp Business Messaging Policy](https://whatsappbusiness.com/policy/) — opt-in, prohibited content, automation and escalation, enforcement.
- [Lei 13.709/2018 (LGPD)](https://www.planalto.gov.br/ccivil_03/leis/l13709.htm) — cited for the consent and sensitive-data framework; text could not be opened in this research.
- Whether Meta classifies appointment reminders as utility in practice: confirm on template approval.
- Quality rating thresholds, throughput limits and business-verification document requirements: not confirmed in the pages opened.
- Whether unofficial clients are named in the terms: the policy page opened did not name them; the ban rule is a conservative choice.
- LGPD article-level requirements for WhatsApp messaging: validate with a lawyer or ANPD guidance.
- Details of BSP programs and Tech Provider onboarding: read the partner pages before choosing.
