# forja registry: departments and their members

The director reads this file to decide which skills to summon. Each row is one skill.

- **Role** — `department`: can run `review` and `plan` and is summoned by the director. `tool`: used during build or by other skills, never summoned as a department.
- **Applies when** — signals in the Project Profile or the repository that make the department relevant. If none is present, the department is dismissed with that reason.
- **Look at (review)** — where the department starts reading in an existing repository.
- **Model** — model for the department's subagent. `haiku` for checklist-style work, `sonnet` by default, `sonnet+` = Sonnet, Opus only at level `alto` (expensive-to-get-wrong areas: data model, tenants, auth, LGPD, money), `opus` only for `seguranca`. At level `baixo` departments run one by one in the main conversation instead of subagents.
- **Status** — `ready` (file exists) or `planned` (in the catalog, not built yet). The director never summons a `planned` skill; it lists it as "department not staffed yet" in the roster. Today every skill is `ready`.

## Product (produto)

| Skill | Role | Applies when | Look at (review) | Model | Status |
| --- | --- | --- | --- | --- | --- |
| pesquisar-mercado | department | plan mode for a new product or a pivot; profile stage is idea/prototype | docs/, README, pricing pages | sonnet | ready |
| definir-mvp | department | plan mode; or review when there is no written scope/roadmap | docs/, specs/, issues | sonnet | ready |
| priorizar | department | a backlog or issue list exists, or plan mode with more than one milestone | issues, docs/progresso.md, specs/ | sonnet | ready |
| estimar | department | plan mode with deadlines or budget constraints | specs/*/tarefas.md, issues | haiku | ready |
| jornadas-usuario | department | the system has end users with UI flows | routes, pages, docs/ | sonnet | ready |
| especificar | department | plan mode; or review when features have no spec | specs/, docs/ | sonnet | ready |

## Architecture and data (arquitetura-dados)

| Skill | Role | Applies when | Look at (review) | Model | Status |
| --- | --- | --- | --- | --- | --- |
| modelar-banco | department | the system persists data | schema files (prisma/schema.prisma, migrations/, models/) | sonnet+ | ready |
| migracoes-banco | department | a database exists or is planned | migrations/, CI workflows, package scripts | sonnet | ready |
| multi-tenant | department | tenancy is SaaS / many customers, or tenant/org/clinic entities exist in the schema | schema, auth middleware, queries, cache keys, storage keys | sonnet+ | ready |
| busca | department | users search or filter lists of records | search endpoints, LIKE/ILIKE queries, indexes | sonnet | ready |
| cache | department | there is a cache layer, a CDN, or performance complaints | Redis usage, HTTP headers, CDN config | haiku | ready |

## Backend and integrations (backend-integracoes)

| Skill | Role | Applies when | Look at (review) | Model | Status |
| --- | --- | --- | --- | --- | --- |
| api-design | department | the system exposes an HTTP API (internal or public) | routes/controllers, OpenAPI files, error handlers | sonnet | ready |
| jobs-filas | department | there are background, scheduled or long-running tasks (e-mails, reminders, imports) | queue setup, cron, workers | sonnet | ready |
| upload-arquivos | department | users upload or download files | upload routes, storage SDK usage, bucket config | sonnet | ready |
| integracoes-webhooks | department | the system calls external APIs or receives webhooks | HTTP clients, webhook routes, secrets | sonnet | ready |
| auth | department | the system has user accounts | auth config, session handling, middleware | sonnet+ | ready |
| emails | department | the system sends e-mail | e-mail templates, provider SDK | haiku | ready |
| notificacoes | department | the system sends notifications to staff or customers | notification code, Apprise config | haiku | ready |

## Front-end and design (frontend-design)

| Skill | Role | Applies when | Look at (review) | Model | Status |
| --- | --- | --- | --- | --- | --- |
| design-ui | department | the system has a user interface | pages, components, styles, DESIGN.md | sonnet | ready |
| react-boas-praticas | department | React or Next.js is in the stack | components, data fetching, bundle config | sonnet | ready |
| shadcn | tool | shadcn/ui is installed | components.json | — | ready |
| mobile-pwa | department | users need the system on their phones, or a manifest/app exists | manifest, service worker, mobile app folder | sonnet | ready |
| seo | department | there are public pages meant to be found on search engines | public routes, metadata, sitemap, robots | haiku | ready |

## Stacks (stacks) — languages and frameworks

Each stack department reviews and plans the code of its stack; its rule set (`rules/<set>/`, installed by the `regras` tool) holds the day-to-day standards, and its reviewer agent does line-level reviews of diffs.

| Skill | Role | Applies when | Look at (review) | Model | Status |
| --- | --- | --- | --- | --- | --- |
| java-spring | department | `pom.xml` or `build.gradle*` exists (Java/Kotlin, Spring Boot, Quarkus) | `src/main/java`, `application*.yml`, build file, `src/test` | sonnet | ready |
| angular | department | `@angular/core` in a `package.json` | `src/app`, `angular.json`, specs | sonnet | ready |
| node-typescript | department | a Node.js backend or shared TS package exists (express, nestjs, fastify, prisma...) | `src/`, `package.json`, `tsconfig.json` | sonnet | ready |
| python-backend | department | `pyproject.toml`/`requirements.txt` with a web framework or workers | app package, settings, tests | sonnet | ready |
| go-backend | department | `go.mod` exists | `cmd/`, `internal/`, tests | sonnet | ready |
| dotnet | department | `*.csproj`/`*.sln` exists | projects, `Program.cs`, test projects | sonnet | ready |

## Quality (qualidade)

| Skill | Role | Applies when | Look at (review) | Model | Status |
| --- | --- | --- | --- | --- | --- |
| tdd | department | always for code projects (test strategy) | test folders, coverage config, CI | sonnet | ready |
| testes-integracao | department | the system has a database, a broker or calls partners | integration test folders, Testcontainers/WireMock/MSW setup, CI | sonnet | ready |
| cobertura-testes | department | there is a test suite (always for code projects in review mode) | coverage config, reports, CI gates | haiku | ready |
| testar-webapp | department | the system has a web UI with critical flows | e2e folders, Playwright config | sonnet | ready |
| dados-teste | department | there are tests or demo/staging environments | factories, fixtures, seed scripts | haiku | ready |
| homologacao | department | there is a customer who accepts releases, or a staging environment | release process docs, staging config | haiku | ready |
| testes-carga | department | expected load is above a few dozen concurrent users, or performance matters contractually | load test folder, perf budgets | sonnet | ready |
| atualizar-dependencias | department | always for code projects | lockfiles, Dependabot/Renovate config, runtime versions | haiku | ready |
| performance | department | there are latency complaints or heavy pages/queries | slow endpoints, bundle, queries | sonnet | ready |
| auditar-repo | department | review mode on an existing codebase | whole repository | sonnet | ready |

## Security and compliance (seguranca-conformidade)

| Skill | Role | Applies when | Look at (review) | Model | Status |
| --- | --- | --- | --- | --- | --- |
| seguranca | department | always for systems exposed to users or networks | auth, input handling, dependencies, secrets | opus | ready |
| lgpd | department | the system processes personal data of people in Brazil | schema, forms, privacy docs, retention jobs | sonnet+ | ready |
| trilha-auditoria | department | sensitive or regulated records exist (health, finance, public sector) | audit tables, logging of reads/writes | sonnet+ | ready |
| documentos-legais | department | the product is offered to external users or customers | terms, privacy policy, acceptance records | sonnet | ready |

## Infrastructure and operations (infra-operacao)

| Skill | Role | Applies when | Look at (review) | Model | Status |
| --- | --- | --- | --- | --- | --- |
| containers-ambientes | department | the system runs as a service | Dockerfile, compose files, environment docs | haiku | ready |
| infra-como-codigo | department | the system runs on cloud resources beyond a single PaaS app | terraform/, pulumi/, cloud config | sonnet | ready |
| segredos-config | department | always for deployed systems | .env.example, config loading, CI secrets, git history | sonnet | ready |
| observabilidade | department | the system is (or will be) in production | logging setup, metrics, error tracking, alerts | sonnet | ready |
| backup-recuperacao | department | the system stores data that cannot be recreated | backup config, restore runbooks | sonnet+ | ready |
| incidentes | department | the system is in production with real users | runbooks, status page, on-call docs | sonnet | ready |
| custos-cloud | department | the system runs on paid cloud or paid APIs | cloud bills, tags, usage of paid APIs | haiku | ready |
| lancar | department | the system is being deployed | deploy config, release checklist | sonnet | ready |
| github | department | the code is on GitHub | .github/, branch rules, releases | haiku | ready |

## Brazil (brasil)

| Skill | Role | Applies when | Look at (review) | Model | Status |
| --- | --- | --- | --- | --- | --- |
| pagamentos-brasil | department | the system charges customers in Brazil | payment code, webhooks, provider SDK | sonnet+ | ready |
| nota-fiscal | department | the business must issue service invoices for what it charges | invoice code, provider SDK, certificate handling | sonnet | ready |
| whatsapp | department | customers or patients are contacted by WhatsApp | WhatsApp integration code, templates | sonnet | ready |
| migracao-dados | department | customers come from a legacy system whose data must be imported | import scripts, mapping docs | sonnet | ready |
| pagamentos-polar | department | the product sells to an international audience via Polar | Polar SDK usage | sonnet | ready |

## Growth and production (crescimento-producao)

| Skill | Role | Applies when | Look at (review) | Model | Status |
| --- | --- | --- | --- | --- | --- |
| analytics-produto | department | the product is (or will be) used by customers and decisions depend on usage | tracking code, analytics config | haiku | ready |
| feature-flags | department | releases go to many customers, or risky features need gradual rollout | flag config, conditionals on flags | haiku | ready |
| feedback-clientes | department | there are customers giving feedback | support channels, feedback tags | haiku | ready |
| notas-cliente | department | releases are communicated to users | changelog, in-app news | haiku | ready |

## Process and documentation (processo)

| Skill | Role | Applies when | Look at (review) | Model | Status |
| --- | --- | --- | --- | --- | --- |
| documentar | department | always | docs/, README, ADRs | haiku | ready |
| progresso-marcos | department | the project has more than one milestone or spans many sessions | docs/progresso.md, issues, milestones | haiku | ready |
| retrospectiva | tool | after a milestone or incident | — | — | ready |
| aprender | tool | after solving a non-trivial problem | docs/solucoes/ | — | ready |
| resolver-feedback-pr | tool | a PR has review comments | — | — | ready |
| ia-no-produto | department | the product uses or plans AI features | LLM calls, prompts, eval sets | sonnet+ | ready |

## Tools (never summoned as departments)

`enxuto`, `compacto`, `pesquisar-antes`, `interrogar`, `mudanca`, `explorar`, `propor`, `impacto`, `planejar`, `aplicar`, `arquivar`, `decidir`, `virar-issues`, `diagnosticar`, `revisar`, `verificar`, `desembaracar`, `git-seguro`, `logo`, `video-lancamento`, `engenharia-reversa`, `sessao`, `escrever-skill`, `criar-mcp`, `modelos`, `ajuda`, `saas-boilerplate`, `regras`, `corrigir-build`, `nivel`. Tools marked command-only in their description are read from `${CLAUDE_PLUGIN_ROOT}/skills/<name>/SKILL.md` when a route needs them. The director uses `interrogar` to fill the profile, `decidir` (via the `mentor` agent) to settle conflicts between departments, and `aplicar` / `verificar` when executing an approved plan.

## Agents (subagents the skills and the director send)

| Agent | Model | Sent when | Writes code? |
| --- | --- | --- | --- |
| `mentor` | opus · medium | consolidating department reports at rigor `completo` (level `medio`/`alto`) | no |
| `arquiteto` | opus · high | expensive, hard-to-reverse structural decisions | design docs only |
| `auditor-seguranca` | opus · high | the safety floor: auth, money, personal/health data, tenants, production migrations | no |
| `planejador` | sonnet · medium | drafting `design.md`/`tasks.md` of a change | change folder only |
| `revisor` | sonnet · medium | general review of a diff | no |
| `revisor-java` · `revisor-typescript` · `revisor-angular` · `revisor-react` · `revisor-vue` · `revisor-python` · `revisor-go` · `revisor-csharp` | sonnet · medium | review of a diff in that stack (pick by the changed files; run in parallel with `revisor-banco` and `auditor-seguranca` when relevant) | no |
| `revisor-banco` | sonnet · medium | schema, migration or heavy query in the diff | no |
| `analista-testes` | sonnet · medium | do the PR's tests prove the change? | no |
| `cacador-falhas-silenciosas` | sonnet · medium | swallowed errors, integrations, jobs, "fails without error" | no |
| `verificador` | haiku · low | before saying done (runs `scripts/forja-check.mjs`) | no |
| `testador` | sonnet · medium | writing failing tests first, filling coverage gaps | tests only |
| `executor-e2e` | sonnet | running or writing browser journeys | e2e tests only |
| `resolvedor-build` | sonnet · medium | build/typecheck red | minimal fixes |
| `simplificador` | sonnet · medium | behaviour-preserving cleanup after green | refactors |
| `otimizador-performance` | sonnet · medium | something is slow; measure first | no |
| `cacador-falhas` | sonnet · medium | a bug resists the first fix | no |
| `explorador` | haiku · low | reading a large repository, drafting the profile | no |
| `documentador` | haiku · low | docs updates | docs only |
| `pesquisador-docs` | haiku · low | library and API facts for the version in use | no |

Every agent has `effort` and `maxTurns` in its front matter. Escalate a model only when the cheaper attempt failed or the safety floor applies.

## Stack routing (which stack department and reviewer)

| Files in the change | Stack department | Reviewer agent | Rule set |
| --- | --- | --- | --- |
| `*.java`, `*.kt`, `pom.xml`, `build.gradle*` | `java-spring` | `revisor-java` | `java`, `kotlin` |
| Angular files (`*.component.ts`, `angular.json`) | `angular` | `revisor-angular` | `angular`, `typescript`, `web` |
| `*.tsx`/`*.jsx` (React, Next.js) | `react-boas-praticas` | `revisor-react` | `react`, `typescript`, `web` |
| `*.vue` | — (no Vue department yet; `revisar` + the `vue` rules) | `revisor-vue` | `vue`, `typescript`, `web` |
| Node/TS backend files | `node-typescript` | `revisor-typescript` | `typescript` |
| `*.py` | `python-backend` | `revisor-python` | `python` |
| `*.go` | `go-backend` | `revisor-go` | `golang` |
| `*.cs` | `dotnet` | `revisor-csharp` | `csharp` |
| `*.sql`, migrations, schema files | `modelar-banco`, `migracoes-banco` | `revisor-banco` | `sql` |

## Change workflow (tools the director runs, never summons as departments)

| Skill | What it does | Used when |
| --- | --- | --- |
| `mudanca` | the hub: `forja/` folder, config, status, update of a change | any change; first run of a project (`iniciar`) |
| `explorar` | read-only thinking partner | the idea is not concrete yet |
| `propor` | all planning artifacts of a change, then stops | types S, M, L in the triage |
| `especificar` | `proposal.md` and delta specs (a department too) | inside `propor`, or alone |
| `impacto` | `impact.md`; dispatches the departments scoped to the change | rigor `padrao` and `completo` |
| `planejar` | `design.md` (when required) and `tasks.md` | inside `propor`, or alone |
| `aplicar` | implements the tasks, each under its owner skill | after the user says to apply |
| `verificar` | completion check; change mode checks completeness, correctness, coherence, impact | after apply, before archive |
| `arquivar` | syncs the delta specs, pushes docs to the manual, archives | when the change is done |

## Routing table for single requests (`encaminhar`)

When the user asks for one thing, the director picks the owner without running the full roster. Requests that change behavior of an existing system (types S, M, L in the triage) go through the change workflow above first; the rows below then say which departments contribute.

| The user talks about | Owner skill | Often also |
| --- | --- | --- |
| Java, Spring Boot, Quarkus, JPA, MyBatis, Maven/Gradle | java-spring | modelar-banco, tdd |
| Angular component, service, form, signals, RxJS, ng build | angular | design-ui, testar-webapp |
| Node/TypeScript API, NestJS, Express, Prisma | node-typescript | api-design |
| Python, FastAPI, Django | python-backend | api-design |
| Go service | go-backend | api-design |
| C#, .NET, ASP.NET Core, EF Core | dotnet | api-design |
| build broken, does not compile, type errors | corrigir-build | diagnosticar |
| coding standards, install rules, `.claude/rules` | regras | — |
| spend fewer/more tokens, spending level, economy mode | nivel | modelos |
| integration tests, Testcontainers, WireMock, contract tests | testes-integracao | dados-teste |
| coverage, mutation testing, weak tests | cobertura-testes | tdd |
| tables, schema, relationships, indexes | modelar-banco | migracoes-banco |
| migration, alter table, backfill | migracoes-banco | modelar-banco |
| clinics/customers sharing the system, tenant, isolation | multi-tenant | modelar-banco, seguranca |
| endpoint, REST, API contract, OpenAPI | api-design | auth |
| background job, queue, cron, reminder sending | jobs-filas | integracoes-webhooks |
| upload, attachment, exam file, storage | upload-arquivos | lgpd |
| webhook, external API, integration | integracoes-webhooks | segredos-config |
| Docker, docker-compose, environments, staging | containers-ambientes | segredos-config |
| Terraform, cloud resources | infra-como-codigo | custos-cloud |
| .env, secret, key leaked | segredos-config | incidentes |
| logs, metrics, alerts, monitoring | observabilidade | incidentes |
| backup, restore, disaster | backup-recuperacao | — |
| outage, incident, postmortem | incidentes | observabilidade |
| cost, bill, too expensive | custos-cloud | — |
| load test, how many users it handles | testes-carga | performance |
| fake data, seed, fixtures | dados-teste | lgpd |
| acceptance test, customer sign-off, homologação | homologacao | — |
| update libraries, vulnerable dependency | atualizar-dependencias | — |
| LGPD, personal data, consent, privacy | lgpd | trilha-auditoria |
| who accessed, audit log, prontuário access | trilha-auditoria | lgpd |
| terms of use, privacy policy, contract | documentos-legais | lgpd |
| Pix, boleto, charge customers, subscription in Brazil | pagamentos-brasil | nota-fiscal |
| nota fiscal, NFS-e, invoice | nota-fiscal | pagamentos-brasil |
| WhatsApp messages, reminders, confirmations | whatsapp | jobs-filas |
| import data from old system, legacy, implantação | migracao-dados | dados-teste |
| competitors, market, pricing | pesquisar-mercado | definir-mvp |
| MVP, first version, scope | definir-mvp | priorizar |
| what to do first, backlog order | priorizar | estimar |
| how long, estimate, deadline | estimar | — |
| user flow, journey, persona | jornadas-usuario | design-ui |
| events, funnel, usage metrics | analytics-produto | lgpd |
| feature flag, gradual rollout, kill switch | feature-flags | — |
| customer feedback, requests | feedback-clientes | priorizar |
| release notes for users, what's new | notas-cliente | github |
| SEO, Google, landing page ranking | seo | design-ui |
| record what we learned | aprender | — |
| retrospective, what went wrong | retrospectiva | — |
| progress, milestones, where are we | progresso-marcos | — |
| PR review comments | resolver-feedback-pr | — |
| AI feature, LLM, RAG, chatbot in the product | ia-no-produto | lgpd |
| app, mobile, PWA, install on phone | mobile-pwa | — |
| new feature, change a behavior, "what will this change touch" | propor | especificar, impacto, planejar |
| think it through, compare options, not sure yet | explorar | interrogar |
| apply the plan, implement the tasks | aplicar | tdd, verificar |
| finished the change, update the docs and specs | arquivar | documentar, notas-cliente |
| what is in flight, status of the changes | mudanca | progresso-marcos |
| update a proposal, design or tasks | mudanca | planejar |
