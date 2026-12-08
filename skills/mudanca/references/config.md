# forja/config.yaml reference

Created by `mudanca iniciar` from a draft written after reading the repository, shown to the user before writing. Never created as a side effect of another action.

```yaml
language: pt-BR            # language of artifact text; paths, ids and delta keywords stay in English
nivel: medio               # token spending level: baixo | medio | alto (skill nivel)
context: |                 # project facts injected into every artifact; max ~50 KB (aim for under 2 KB)
  Stack: ...
rules:                     # per artifact id: proposal | specs | impact | design | tasks
  proposal: [ ... ]
rigor:
  default: padrao          # leve | padrao | completo
  always_completo: [auth, pagamentos, multi-tenant, dados-de-saude, api-publica]
departments:
  always: []               # skills always summoned in the impact step (except at leve)
  never: []                # skills never summoned
```

## Fields

| Field | Meaning | Rules |
| --- | --- | --- |
| `language` | language of the text inside artifacts and reports | default `pt-BR`; do not translate identifiers or delta keywords |
| `nivel` | the project's token spending level | `baixo`, `medio` (default) or `alto`; set with `/forja:nivel`; `iniciar` keeps an existing value |
| `context` | background every artifact must respect | facts the code cannot show: stack with versions, conventions, constraints, legal context. Max ~50 KB; if a fact is in `package.json` or the schema, do not repeat it. Treated as constraints, never copied into artifacts |
| `rules.<artifact>` | extra rules for one artifact | list of short imperative strings; apply only when that artifact is written; never override the planning boundary |
| `rigor.default` | rigor when triage gives none | `padrao` unless the team is tiny and changes are small |
| `rigor.always_completo` | signals that force `completo` | matched against the proposal text, the capability names and the touched paths |
| `departments.always` | summoned in every non-leve impact step | keep to 1-3 (usually `seguranca`, `documentar`) |
| `departments.never` | never summoned | e.g. `[whatsapp]` for a project that will not use it |

## Draft procedure for `iniciar`

1. Send the `explorador` agent for the stack and folders (package files, Dockerfile, CI, schema, docs/, tests, existing `specs/` or `openspec/`).
2. Read README, CONTRIBUTING, lint and test config for conventions.
3. Draft `context` (stack, conventions, constraints), `rules` only from rules the project already follows (commit style, test location, naming), `rigor.always_completo` from the domain (health data, money, tenants).
4. Show the whole file, say what was inferred from which file, ask yes / edit / cancel.
5. Write `forja/config.yaml`, `forja/specs/` and `forja/changes/` with `.gitkeep`. Nothing else.

## Example: Brazilian clinic SaaS

```yaml
language: pt-BR
context: |
  Produto: SaaS de gestão para clínicas (agenda, prontuário, financeiro). Multi-tenant: cada clínica é um tenant.
  Stack: TypeScript 5, Node 22, Next.js 15 (App Router), PostgreSQL 16 com Prisma, GitHub Actions, Docker.
  Dados de saúde são dados pessoais sensíveis (LGPD, Lei 13.709/2018); prontuário eletrônico segue a Lei 13.787/2018.
  Toda query de negócio filtra por clinicId; nunca confiar em clinicId vindo do cliente.
  Testes: Vitest em src/**/*.test.ts; e2e com Playwright em e2e/. Commits em Conventional Commits.
  Horários em UTC no banco; exibição em America/Sao_Paulo.
rules:
  proposal:
    - Escrever em português; citar o problema da clínica, não a solução técnica
  specs:
    - Cada requisito de dado de saúde deve ter um cenário de acesso negado a outro tenant
  impact:
    - Sempre listar efeito em prontuário, trilha de auditoria e LGPD quando houver dado de paciente
  design:
    - Registrar alternativa descartada para toda decisão de modelo de dados
  tasks:
    - Tarefa que altera migração de produção leva ⚠ confirmar
rigor:
  default: padrao
  always_completo: [auth, pagamentos, multi-tenant, dados-de-saude, api-publica, migracao-de-producao]
departments:
  always: [seguranca, documentar]
  never: [seo, video-lancamento]
```

Notes: the `context` above is 12 lines; keep it that short. Do not put secrets in config.yaml (it is committed).
