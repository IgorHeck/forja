# Catalog

> [🇧🇷 Português](catalogo.md) · 🇺🇸 English · [← README](../README.en.md)

Everything forja has, grouped by area. ✨ = new in 0.2.0. 🆕 = new in 0.3.0. 🔒 = command-only: its description takes no context; call it with `/forja:<name>` (the director also uses them when a route needs one). Call any skill with `/forja:<name>` or let the `diretor` choose. The source of truth for when each department applies and which model it uses is `skills/diretor/references/registry.md`; the validator makes sure this catalog names every piece.

## Skills (98)

### Coordination
| Skill | Does |
| --- | --- |
| `diretor` | front door: triage of each request, whole-system review, new-system plan, resume a plan |
| `ajuda` | forja index: which command fits your situation, settings, what is ready |

### Change workflow
| Skill | Does |
| --- | --- |
| `mudanca` | the hub: creates `forja/`, change status, updates artifacts, renames and abandons |
| `explorar` | thinking partner before a concrete change exists (read-only) |
| `propor` | fast path: all planning artifacts of a change, then stops |
| `especificar` | `proposal.md` and delta specs (ADDED/MODIFIED/REMOVED/RENAMED) |
| `impacto` | `impact.md`: where it touches, who is affected, each department's notes |
| `planejar` | `design.md` (when needed) and `tasks.md` with a verification and owner per task |
| `aplicar` | implements the tasks one by one, each under its owner skill's rules |
| `verificar` | proof before "done": build, types, lint, tests, secrets, diff (`forja-check` script) |
| `arquivar` | consolidates specs, pushes decisions and guides into `docs/`, release notes, archives |

### Product
| Skill | Does |
| --- | --- |
| `pesquisar-mercado` 🔒 | competitors, pricing, positioning |
| `definir-mvp` | first-version scope and what stays out |
| `priorizar` | backlog order with explicit criteria |
| `estimar` 🔒 | estimates with ranges and assumptions |
| `jornadas-usuario` | personas, journeys and screen flows |

### Architecture and data
| Skill | Does |
| --- | --- |
| `modelar-banco` | tables, relations, indexes, constraints, types |
| `migracoes-banco` | zero-downtime migrations, backfill, rollback |
| `multi-tenant` | isolation per clinic/customer/entity in database, cache, storage and queries |
| `busca` | filters, full-text search, trigram, search engines |
| `cache` | what to cache, where, invalidation, per-tenant cache |

### Backend and integrations
| Skill | Does |
| --- | --- |
| `api-design` | HTTP contract: resources, status codes, RFC 9457 errors, pagination, idempotency, versioning |
| `auth` | login, sessions, passwords, OAuth, 2FA, passkeys, roles |
| `emails` | transactional e-mail, deliverability, SPF/DKIM/DMARC |
| `integracoes-webhooks` | external API clients and secure webhook reception |
| `jobs-filas` | background work, queues, schedules, retries |
| `notificacoes` | multi-channel routing with preferences and consent |
| `upload-arquivos` | secure upload/download, storage, signed links |

### Stacks (languages and frameworks) ✨
| Skill | Does |
| --- | --- |
| `java-spring` ✨ | Java/Kotlin with Spring Boot, Quarkus, JPA, MyBatis, Flyway, testing with JUnit 5 + Testcontainers + JaCoCo |
| `angular` ✨ | version-aware Angular: components, signals, RxJS, forms, routing, testing, migration |
| `node-typescript` ✨ | Node/TS backends: NestJS, Express, Fastify, Prisma, schemas at the edge, Vitest/Jest |
| `python-backend` ✨ | FastAPI, Django/DRF, SQLAlchemy, workers, pytest |
| `go-backend` ✨ | Go services: net/http, context, concurrency, sqlc, table tests |
| `dotnet` ✨ | C#/.NET: ASP.NET Core, EF Core, DI, resilience, xUnit + WebApplicationFactory |

### Front end and design
| Skill | Does |
| --- | --- |
| `design-ui` | visual direction, tokens, accessibility, UI review |
| `react-boas-praticas` | React/Next.js rules catalog with performance impact |
| `shadcn` | shadcn/ui CLI, `components.json`, themes and registries |
| `mobile-pwa` | PWA and the app on phones |
| `seo` | findable public pages: metadata, sitemap, Core Web Vitals |

### Quality and testing
| Skill | Does |
| --- | --- |
| `tdd` | test-first in vertical slices; per-stack commands in `references/stacks.md` |
| `testes-integracao` ✨ | real database with Testcontainers, partner fakes (WireMock, MSW), API and contract tests |
| `cobertura-testes` ✨ | coverage per stack, gates on changed code, mutation testing (PIT, Stryker, mutmut) |
| `testar-webapp` | Playwright: exploration and durable e2e tests |
| `testes-carga` | k6: how many users it handles, latency targets |
| `dados-teste` | factories, fixtures, seeds and anonymisation |
| `homologacao` | customer acceptance, UAT scripts |
| `performance` | measure first, find the bottleneck, fix |
| `atualizar-dependencias` | safe upgrades, bots, runtime versions |
| `auditar-repo` | whole-repository audit |

### Review and repair
| Skill | Does |
| --- | --- |
| `revisar` | review of one change, with per-stack reviewers in parallel |
| `diagnosticar` | root cause of bugs with reproduction and hypotheses |
| `corrigir-build` ✨ | red build/compile/typecheck back to green with a minimal diff, never silencing errors |
| `desembaracar` | safe refactoring of tangled code |

### Security and compliance
| Skill | Does |
| --- | --- |
| `seguranca` | secure-by-default rules, review and audit (OWASP, ASVS, CWE) |
| `lgpd` | personal data in Brazil: legal basis, inventory, data-subject rights |
| `trilha-auditoria` | who accessed and changed what, with integrity |
| `documentos-legais` | terms of use, privacy policy, acceptance records |
| `segredos-config` | environment variables, vaults, rotation, leaks |

### Infrastructure and operations
| Skill | Does |
| --- | --- |
| `containers-ambientes` | Docker, compose, dev/staging/production environments |
| `infra-como-codigo` | Terraform/Pulumi and cloud resources |
| `observabilidade` | logs, metrics, tracing, alerts |
| `backup-recuperacao` | backups, tested restore, runbooks |
| `incidentes` | incident response, postmortem |
| `custos-cloud` | cloud and paid-API bills |
| `lancar` | deploy, production checklist, rollback |
| `github` | Actions, PRs, issues, releases, branch protection |
| `git-seguro` | safe git flow, Conventional Commits, recovery |

### Brazil
| Skill | Does |
| --- | --- |
| `pagamentos-brasil` | Pix, boleto, cards, subscriptions with Brazilian providers |
| `nota-fiscal` | NFS-e and fiscal invoicing |
| `whatsapp` | WhatsApp Business: templates, consent, reminders |
| `migracao-dados` | importing data from legacy systems (onboarding) |
| `pagamentos-polar` 🔒 | selling abroad through Polar (merchant of record) |

### Growth
| Skill | Does |
| --- | --- |
| `analytics-produto` | events, funnel, usage metrics |
| `feature-flags` | gradual rollout, kill switch |
| `feedback-clientes` 🔒 | collecting and organising feedback |
| `notas-cliente` 🔒 | "what's new" for users |

### Process and memory
| Skill | Does |
| --- | --- |
| `documentar` | system manual: arc42, ADRs, API, runbooks, guides |
| `progresso-marcos` | milestones, status and next steps |
| `retrospectiva` 🔒 | what worked and what did not |
| `aprender` | record a solved problem for later search |
| `resolver-feedback-pr` | handle PR review comments |
| `sessao` | save and resume sessions, when to compact |
| `compacto` | short answers and context hygiene |
| `enxuto` | the smallest change that solves it |
| `pesquisar-antes` | look for what exists before writing code |
| `interrogar` | sharpen a vague idea with questions |
| `decidir` | decisions with options, criteria and an ADR |
| `virar-issues` | turn a plan into issues |
| `regras` ✨ 🔒 | install, update and remove the per-language coding rules |
| `nivel` 🆕 🔒 | shows and sets the token spending level (baixo, medio, alto) for the project, personally or for the session |
| `modelos` 🔒 | which model for which task |
| `escrever-skill` 🔒 | create new skills to the standard |
| `criar-mcp` 🔒 | build MCP servers |

### Optional
| Skill | Does |
| --- | --- |
| `ia-no-produto` | LLM features: RAG, evaluation, cost, privacy |
| `logo` 🔒 | logo design with scripts and a library |
| `video-lancamento` 🔒 | short launch video from the code |
| `engenharia-reversa` 🔒 | analyse binaries and apps without source |
| `saas-boilerplate` 🔒 | structure and checklist for a starter SaaS |

## Agents (26)

Every agent fixes `model`, `effort` and `maxTurns` in its front matter. Haiku for reading and running scripts, Sonnet for code and review, Opus only for expensive decisions ([custos.en.md](custos.en.md)).

| Agent | Model | Role | Writes? |
| --- | --- | --- | --- |
| `mentor` | Opus | consolidates department reports, settles conflicts | no |
| `arquiteto` ✨ | Opus | structural decisions, options with trade-offs, ADR draft | design only |
| `auditor-seguranca` | Opus | security audit | no |
| `planejador` | Sonnet | `design.md` and `tasks.md` of a change | change folder only |
| `revisor` | Sonnet | general review of a diff | no |
| `revisor-java` ✨ | Sonnet | Java/Kotlin, Spring, Quarkus, JPA, MyBatis | no |
| `revisor-typescript` ✨ | Sonnet | TS/JS, Node, NestJS, Express, Prisma | no |
| `revisor-angular` ✨ | Sonnet | Angular: signals, RxJS, OnPush, forms, tests | no |
| `revisor-react` ✨ | Sonnet | React/Next.js: hooks, Server Components, data | no |
| `revisor-vue` ✨ | Sonnet | Vue 3/Nuxt: reactivity, Pinia | no |
| `revisor-python` ✨ | Sonnet | FastAPI, Django, SQLAlchemy | no |
| `revisor-go` ✨ | Sonnet | errors, context, goroutines, `-race` | no |
| `revisor-csharp` ✨ | Sonnet | ASP.NET Core, EF Core, async, DI | no |
| `revisor-banco` ✨ | Sonnet | schema, zero-downtime migrations, indexes, N+1 | no |
| `analista-testes` ✨ | Sonnet | do the PR's tests prove the change? | no |
| `cacador-falhas-silenciosas` ✨ | Sonnet | swallowed errors, lying fallbacks | no |
| `cacador-falhas` | Sonnet | root cause of stubborn bugs | no |
| `verificador` | Haiku | runs the real commands before "done" | no |
| `testador` | Sonnet | writes failing tests first | tests only |
| `executor-e2e` ✨ | Sonnet | runs and writes Playwright/Cypress journeys, classifies failures | e2e only |
| `resolvedor-build` ✨ | Sonnet | red build → green with a minimal diff | minimal fixes |
| `simplificador` ✨ | Sonnet | behaviour-preserving cleanup, dead code | refactoring |
| `otimizador-performance` ✨ | Sonnet | measures, finds the bottleneck, proposes the smallest fix | no |
| `explorador` | Haiku | reads large repositories, drafts the profile | no |
| `documentador` | Haiku | updates documentation | docs only |
| `pesquisador-docs` | Haiku | library facts for the version in use | no |

## Rule sets (13) ✨

Installed with `/forja:regras instalar`. Portuguese text in `pt-br/regras/`. Details in [regras.en.md](regras.en.md).

| Set | Loads for | Files |
| --- | --- | --- |
| `common` | always | coding-style, testing, security, git-workflow, code-review, development-workflow, performance |
| `java` | `*.java`, build files | coding-style, patterns, testing, security |
| `kotlin` | `*.kt`, `*.kts` | coding-style, testing |
| `typescript` | `*.ts`, `*.js`, configs | coding-style, patterns, testing, security |
| `angular` | Angular files | coding-style, patterns, testing, security |
| `react` | `*.tsx`, `*.jsx` | coding-style, patterns, testing, security |
| `vue` | `*.vue`, stores, composables | coding-style, testing |
| `python` | `*.py` | coding-style, patterns, testing, security |
| `golang` | `*.go` | coding-style, patterns, testing, security |
| `csharp` | `*.cs`, projects | coding-style, testing, security |
| `php` | `*.php` | coding-style, testing, security |
| `sql` | `*.sql`, migrations, schemas | coding-style, security |
| `web` | HTML, CSS, components | coding-style, accessibility, performance |

## Hooks (10)

Details in [hooks.en.md](hooks.en.md).

| Hook | Event | Minimum profile | Effect |
| --- | --- | --- | --- |
| `session-start` ✨ | SessionStart | minimal | note: spending level, active changes, saved session, missing rules |
| `router` | UserPromptSubmit | minimal | makes the diretor start by itself |
| `bash-guard` ✨ | PreToolUse (Bash) | minimal | destructive commands ask; commit with a secret is denied; commit warnings |
| `edit-guard` ✨ | PreToolUse (Edit/Write) | minimal | denies secrets; asks before `.env` and lint configs |
| `output-trim` 🆕 | PreToolUse (Bash) | standard | tests and builds return only the last 40/80/200 lines (by level), with the real exit code |
| `git-guard` | PreToolUse (Bash) | strict (or `FORJA_GIT_GUARD=on`) | asks before rewriting history |
| `post-edit` ✨ | PostToolUse (Edit/Write) | standard | flags debug code; optional formatter and `tsc` |
| `suggest-compact` ✨ | PostToolUse | standard | reminds to compact at the next boundary |
| `pre-compact` ✨ | PreCompact | standard | writes `.forja/compactacao.md` and instructs the summary |
| `stop-check` ✨ | Stop | standard | debug/secrets in the diff: tells you (or makes Claude clean up, in strict) |

## Scripts ✨

| Script | Does | Used by |
| --- | --- | --- |
| `scripts/forja-check.mjs` | per-module verification loop: build, types, lint, tests, secrets, debug, diff | `verificar`, `verificador` agent |
| `scripts/forja-regras.mjs` | detect, list, install, update, remove and status of rules | `regras`, `session-start` hook |
| `scripts/forja-status.mjs` | progress table of changes | `mudanca status` |
| `scripts/forja-doctor.mjs` | diagnosis of the setup and the project (level, rules, Explore); `--instalar-explore` installs the Haiku Explore | `ajuda`, `regras` |
| `scripts/forja-nivel.mjs` 🆕 | shows and writes the spending level (project, personal, session) | `nivel`, hooks |
| `scripts/forja-custo.mjs` 🆕 | estimates forja's fixed context cost and the heaviest pieces | `nivel`, you |
| `scripts/ci/validate.mjs` | validates the forja repository | CI, `escrever-skill` |

## Templates 🆕

| File | For |
| --- | --- |
| `templates/agents/Explore.md` | Haiku Explore agent, installed into `~/.claude/agents/` by `forja-doctor --instalar-explore` |

## Schemas ✨

| Schema | Validates |
| --- | --- |
| `schemas/skill.schema.json` | skill front matter |
| `schemas/agent.schema.json` | agent front matter |
| `schemas/rule.schema.json` | `paths:` front matter of language rules |
| `schemas/hooks-metadata.schema.json` | `hooks/hooks.metadata.json` |
| `schemas/forja-config.schema.json` | the project's `forja/config.yaml` (in the editor) |
| `schemas/regras-manifest.schema.json` | `.claude/rules/forja/.forja-regras.json` |
