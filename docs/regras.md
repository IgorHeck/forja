# Regras de código

> 🇧🇷 Português · [🇺🇸 English](regras.en.md) · [← README](../README.md)

As regras são os **padrões que o Claude segue enquanto escreve código** no seu projeto: estilo, padrões de arquitetura, testes e segurança, por linguagem. Elas complementam as skills: a skill `java-spring` explica *como* construir um serviço; a regra `java/patterns.md` garante que *todo* código Java escrito siga injeção por construtor, `open-in-view=false`, DTOs em record e assim por diante — mesmo quando ninguém chamou a skill.

## Por que um instalador

O Claude Code carrega regras de `.claude/rules/` (no projeto) e de `~/.claude/rules/` (no usuário). Plugins **não** conseguem distribuir regras, então a forja guarda as regras em `rules/` e o script `scripts/forja-regras.mjs` copia os conjuntos certos para o seu projeto, com um manifesto de hashes para nunca sobrescrever o que você editou.

```mermaid
flowchart LR
    P[forja/rules/<conjunto>/*.md] -->|forja-regras instalar| T[.claude/rules/forja/<conjunto>/*.md]
    T --> M[(.forja-regras.json<br/>versão + hash por arquivo)]
    T -->|common: sempre| C[Contexto do Claude]
    T -->|linguagem: só quando casa com paths| C
    U[.claude/rules/projeto/*.md<br/>suas regras] -->|vencem as da forja| C
```

## Camadas e escopo

- `common/` não tem front matter: carrega **em toda sessão**. Por isso é curta (7 arquivos, ~16 KB).
- Cada linguagem tem front matter `paths:` e carrega **só quando o Claude mexe em arquivos que casam** — trabalhar num `.java` traz as regras Java, não as de Python.
- O específico vence o geral: `golang/` pode contrariar `common/`; as suas regras em `.claude/rules/projeto/` vencem as da forja.

```yaml
---
paths:
  - "**/*.java"
  - "**/pom.xml"
---
# Java coding style
> Extends `../common/coding-style.md`. Skill: `java-spring`. Reviewer agent: `revisor-java`.
```

Cada regra de linguagem começa dizendo qual regra comum estende, qual skill aprofunda e qual agente revisa — assim regra, skill e agente formam um conjunto só.

## Comandos

| Comando | Faz |
| --- | --- |
| `/forja:regras instalar` | detecta, confirma com você e instala (equivale a `node scripts/forja-regras.mjs instalar`) |
| `... detectar` | mostra módulos e conjuntos sugeridos (monorepos: `backend/`, `frontend/`...) |
| `... listar` | conjuntos disponíveis |
| `... instalar java angular` | conjuntos escolhidos (`common` sempre entra) |
| `... instalar --usuario` | instala em `~/.claude/rules/forja/` (vale para todos os projetos desta máquina) |
| `... instalar --simular` | mostra o plano sem gravar |
| `... atualizar` | reinstala os conjuntos do manifesto, preservando arquivos editados |
| `... atualizar --forcar` | sobrescreve também os editados |
| `... status` | versão, conjuntos, arquivos editados, conjuntos faltando |
| `... remover [conjuntos]` | remove (preserva editados sem `--forcar`) |

## Conjuntos

| Conjunto | Carrega para | Destaques |
| --- | --- | --- |
| `common` | sempre | simples primeiro, erros nunca engolidos, validação na borda, testes por comportamento, segurança antes do commit, Conventional Commits, quem revisa o quê, fluxo da forja, medir antes de otimizar |
| `java` | `*.java`, build | records, `Optional` só em retorno, `java.time` + `Clock`, `BigDecimal`, camadas, JPA sem N+1, MyBatis `#{}`, Problem Details, fatias de teste, Testcontainers, JaCoCo, Spring Security por tenant |
| `kotlin` | `*.kt` | `val`, sem `!!`, sealed + `when`, coroutines estruturadas, MockK |
| `typescript` | `*.ts`, `*.js` | `strict`, nada de `any`, schemas (Zod) na borda, promises sempre tratadas, Prisma sem N+1, Vitest/MSW/Testcontainers, Playwright |
| `angular` | arquivos Angular | versão primeiro, standalone + OnPush, signals × RxJS, `takeUntilDestroyed`, rotas lazy, interceptors funcionais, TestBed + HttpTestingController, sanitização |
| `react` | `*.tsx`, `*.jsx` | sem `useEffect` para derivar estado, TanStack Query, Server Components, Testing Library por papel, Server Actions como endpoints públicos |
| `vue` | `*.vue` | `<script setup>`, reatividade sem perdas, Pinia, Nuxt `runtimeConfig` |
| `python` | `*.py` | tipos, Ruff, Pydantic, FastAPI/Django sem N+1, async sem bloqueio, pytest + Testcontainers |
| `golang` | `*.go` | erros com `%w`, contexto, goroutines com dono, timeouts, table tests, `-race`, `govulncheck` |
| `csharp` | `*.cs` | nullable, async sem `.Result`, DI lifetimes, EF Core `AsNoTracking`, WebApplicationFactory |
| `php` | `*.php` | `strict_types`, PHPStan, Laravel sem N+1, `$fillable`, PHPUnit |
| `sql` | `*.sql`, migrações | nomes, FKs indexadas, dinheiro `numeric`, keyset pagination, migrações expandir-contrair, `CONCURRENTLY`, RLS |
| `web` | HTML/CSS/componentes | HTML semântico, tokens, WCAG 2.2 AA, eMAG, Core Web Vitals, formatos brasileiros |

O texto completo em português de cada conjunto está em [`pt-br/regras/`](../pt-br/regras/).

## Personalizando para o seu projeto

1. **Não edite** `.claude/rules/forja/` (dá para editar — a atualização preserva —, mas você perde as melhorias futuras daquele arquivo).
2. Crie `.claude/rules/projeto/<tema>.md`. Exemplo:

```markdown
---
paths:
  - "backend/**/*.java"
---
# Regras do projeto (vencem as da forja)
- Este sistema usa MyBatis, não JPA: ignore as regras de JPA.
- Pacotes seguem `br.gov.<municipio>.<modulo>` por exigência do contrato.
- Toda tabela tem `entidade_id` (multi-entidade) e as consultas filtram por ele.
```

3. Mantenha curto e concreto. Procedimentos longos viram skill (`escrever-skill`); conhecimento do produto vai para o `CLAUDE.md` (`documentar`).

## Quando uma regra da forja estiver errada

Registre a escolha do projeto em `.claude/rules/projeto/` e abra uma issue no repositório da forja. Regras novas ou corrigidas seguem [autoria.md](autoria.md) e precisam passar no validador (`npm run validate`), que confere o front matter contra `schemas/rule.schema.json`, a linha "Extends", as skills e agentes citados e o par em `pt-br/regras/`.
