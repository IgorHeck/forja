# Catálogo

> 🇧🇷 Português · [🇺🇸 English](catalogo.en.md) · [← README](../README.md)

Tudo o que a forja tem, agrupado por área. ✨ = novo na 0.2.0. 🆕 = novo na 0.3.0. 🔒 = só por comando: a descrição não ocupa contexto; chame com `/forja:<nome>` (o diretor também as usa quando a rota pede). Chame qualquer skill com `/forja:<nome>` ou deixe o `diretor` escolher. A fonte da verdade sobre quando cada setor se aplica e qual modelo usa é `skills/diretor/references/registry.md`; o validador garante que este catálogo cita todas as peças.

## Skills (98)

### Coordenação
| Skill | Faz |
| --- | --- |
| `diretor` | porta de entrada: triagem de cada pedido, revisão do sistema inteiro, plano de sistema novo, continuar plano |
| `ajuda` | índice da forja: qual comando serve para a sua situação, configurações, o que está pronto |

### Fluxo de mudança
| Skill | Faz |
| --- | --- |
| `mudanca` | o hub: cria `forja/`, status das mudanças, atualiza artefatos, renomeia e abandona |
| `explorar` | parceiro de raciocínio antes de existir uma mudança concreta (só leitura) |
| `propor` | caminho rápido: todos os artefatos de planejamento de uma mudança, depois para |
| `especificar` | `proposal.md` e specs delta (ADDED/MODIFIED/REMOVED/RENAMED) |
| `impacto` | `impact.md`: onde mexe, quem é afetado, notas de cada setor |
| `planejar` | `design.md` (quando precisa) e `tasks.md` com verificação e dono por tarefa |
| `aplicar` | implementa as tarefas uma a uma, cada uma com as regras da sua skill dona |
| `verificar` | prova antes de dizer pronto: build, tipos, lint, testes, segredos, diff (script `forja-check`) |
| `arquivar` | consolida specs, leva decisões e guias para `docs/`, notas de versão, arquiva |

### Produto
| Skill | Faz |
| --- | --- |
| `pesquisar-mercado` 🔒 | concorrentes, preços, posicionamento |
| `definir-mvp` | escopo da primeira versão e o que fica de fora |
| `priorizar` | ordem do backlog com critério explícito |
| `estimar` 🔒 | estimativas com faixas e premissas |
| `jornadas-usuario` | personas, jornadas e fluxos de tela |

### Arquitetura e dados
| Skill | Faz |
| --- | --- |
| `modelar-banco` | tabelas, relações, índices, constraints, tipos |
| `migracoes-banco` | migrações sem parada, backfill, rollback |
| `multi-tenant` | isolamento por clínica/cliente/entidade em banco, cache, storage e consultas |
| `busca` | filtros, busca textual, trigram, motores de busca |
| `cache` | o que cachear, onde, invalidação, cache por tenant |

### Backend e integrações
| Skill | Faz |
| --- | --- |
| `api-design` | contrato HTTP: recursos, status, erros RFC 9457, paginação, idempotência, versionamento |
| `auth` | login, sessões, senhas, OAuth, 2FA, passkeys, papéis |
| `emails` | e-mail transacional, entregabilidade, SPF/DKIM/DMARC |
| `integracoes-webhooks` | clientes de APIs externas e recebimento de webhooks com segurança |
| `jobs-filas` | trabalho em segundo plano, filas, agendamentos, retries |
| `notificacoes` | roteamento multicanal com preferências e consentimento |
| `upload-arquivos` | upload/download seguro, storage, links assinados |

### Stacks (linguagens e frameworks) ✨
| Skill | Faz |
| --- | --- |
| `java-spring` ✨ | Java/Kotlin com Spring Boot, Quarkus, JPA, MyBatis, Flyway, testes com JUnit 5 + Testcontainers + JaCoCo |
| `angular` ✨ | Angular por versão: componentes, signals, RxJS, formulários, rotas, testes, migração |
| `node-typescript` ✨ | backends Node/TS: NestJS, Express, Fastify, Prisma, schemas na borda, Vitest/Jest |
| `python-backend` ✨ | FastAPI, Django/DRF, SQLAlchemy, workers, pytest |
| `go-backend` ✨ | serviços Go: net/http, contexto, concorrência, sqlc, testes em tabela |
| `dotnet` ✨ | C#/.NET: ASP.NET Core, EF Core, DI, resiliência, xUnit + WebApplicationFactory |

### Front-end e design
| Skill | Faz |
| --- | --- |
| `design-ui` | direção visual, tokens, acessibilidade, revisão de interface |
| `react-boas-praticas` | catálogo de regras de React/Next.js com impacto de performance |
| `shadcn` | CLI, `components.json`, temas e registros do shadcn/ui |
| `mobile-pwa` | PWA e app no celular |
| `seo` | páginas públicas encontráveis: metadados, sitemap, Core Web Vitals |

### Qualidade e testes
| Skill | Faz |
| --- | --- |
| `tdd` | teste primeiro em fatias verticais; comandos por stack em `references/stacks.md` |
| `testes-integracao` ✨ | banco real com Testcontainers, simulação de parceiros (WireMock, MSW), testes de API e de contrato |
| `cobertura-testes` ✨ | cobertura por stack, gates no código alterado, teste de mutação (PIT, Stryker, mutmut) |
| `testar-webapp` | Playwright: exploração e testes e2e duráveis |
| `testes-carga` | k6: quantos usuários aguenta, metas de latência |
| `dados-teste` | factories, fixtures, seeds e anonimização |
| `homologacao` | aceite do cliente, roteiros de homologação |
| `performance` | medir primeiro, achar o gargalo, corrigir |
| `atualizar-dependencias` | atualizações seguras, bots, versões de runtime |
| `auditar-repo` | auditoria do repositório inteiro |

### Revisão e correção
| Skill | Faz |
| --- | --- |
| `revisar` | revisão de uma mudança, com revisores por stack em paralelo |
| `diagnosticar` | causa raiz de bugs com reprodução e hipóteses |
| `corrigir-build` ✨ | build/compilação/tipos vermelhos de volta ao verde com diff mínimo, sem silenciar erros |
| `desembaracar` | refatoração segura de código emaranhado |

### Segurança e conformidade
| Skill | Faz |
| --- | --- |
| `seguranca` | regras seguras por padrão, revisão e auditoria (OWASP, ASVS, CWE) |
| `lgpd` | dados pessoais no Brasil: base legal, inventário, direitos do titular |
| `trilha-auditoria` | quem acessou e alterou o quê, com integridade |
| `documentos-legais` | termos de uso, política de privacidade, registro de aceite |
| `segredos-config` | variáveis de ambiente, cofres, rotação, vazamentos |

### Infraestrutura e operação
| Skill | Faz |
| --- | --- |
| `containers-ambientes` | Docker, compose, ambientes dev/homologação/produção |
| `infra-como-codigo` | Terraform/Pulumi e recursos de nuvem |
| `observabilidade` | logs, métricas, rastreamento, alertas |
| `backup-recuperacao` | backups, restauração testada, runbooks |
| `incidentes` | resposta a incidentes, postmortem |
| `custos-cloud` | conta de nuvem e de APIs pagas |
| `lancar` | deploy, checklist de produção, rollback |
| `github` | Actions, PRs, issues, releases, proteção de branch |
| `git-seguro` | fluxo git seguro, Conventional Commits, recuperação |

### Brasil
| Skill | Faz |
| --- | --- |
| `pagamentos-brasil` | Pix, boleto, cartão, assinaturas com provedores brasileiros |
| `nota-fiscal` | NFS-e e emissão fiscal |
| `whatsapp` | WhatsApp Business: templates, consentimento, lembretes |
| `migracao-dados` | importar dados de sistemas legados (implantação) |
| `pagamentos-polar` 🔒 | vender para fora pela Polar (merchant of record) |

### Crescimento
| Skill | Faz |
| --- | --- |
| `analytics-produto` | eventos, funil, métricas de uso |
| `feature-flags` | rollout gradual, kill switch |
| `feedback-clientes` 🔒 | coletar e organizar feedback |
| `notas-cliente` 🔒 | "o que há de novo" para usuários |

### Processo e memória
| Skill | Faz |
| --- | --- |
| `documentar` | manual do sistema: arc42, ADRs, API, runbooks, guias |
| `progresso-marcos` | marcos, estado e próximos passos |
| `retrospectiva` 🔒 | o que funcionou e o que não |
| `aprender` | registrar a solução de um problema para buscar depois |
| `resolver-feedback-pr` | tratar comentários de revisão de PR |
| `sessao` | salvar e retomar sessões, quando compactar |
| `compacto` | respostas curtas e higiene de contexto |
| `enxuto` | a menor mudança que resolve |
| `pesquisar-antes` | procurar o que já existe antes de escrever código |
| `interrogar` | afiar uma ideia vaga com perguntas |
| `decidir` | decisões com opções, critérios e ADR |
| `virar-issues` | transformar plano em issues |
| `regras` ✨ 🔒 | instalar, atualizar e remover as regras de código por linguagem |
| `nivel` 🆕 🔒 | mostra e define o nível de gasto de tokens (baixo, medio, alto) do projeto, pessoal ou da sessão |
| `modelos` 🔒 | qual modelo usar para cada tarefa |
| `escrever-skill` 🔒 | criar skills novas no padrão |
| `criar-mcp` 🔒 | construir servidores MCP |

### Opcionais
| Skill | Faz |
| --- | --- |
| `ia-no-produto` | funcionalidades com LLM: RAG, avaliação, custos, privacidade |
| `logo` 🔒 | design de logo com scripts e biblioteca |
| `video-lancamento` 🔒 | vídeo curto de lançamento a partir do código |
| `engenharia-reversa` 🔒 | analisar binários e apps sem código-fonte |
| `saas-boilerplate` 🔒 | estrutura e checklist de um SaaS inicial |

## Agentes (26)

Todo agente fixa `model`, `effort` e `maxTurns` no front matter. Haiku para ler e rodar scripts, Sonnet para código e revisão, Opus só para decisões caras ([custos.md](custos.md)).

| Agente | Modelo | Papel | Escreve? |
| --- | --- | --- | --- |
| `mentor` | Opus | consolida relatórios dos setores e resolve conflitos | não |
| `arquiteto` ✨ | Opus | decisões estruturais, opções com trade-offs, rascunho de ADR | só design |
| `auditor-seguranca` | Opus | auditoria de segurança | não |
| `planejador` | Sonnet | `design.md` e `tasks.md` de uma mudança | só a pasta da mudança |
| `revisor` | Sonnet | revisão geral de um diff | não |
| `revisor-java` ✨ | Sonnet | Java/Kotlin, Spring, Quarkus, JPA, MyBatis | não |
| `revisor-typescript` ✨ | Sonnet | TS/JS, Node, NestJS, Express, Prisma | não |
| `revisor-angular` ✨ | Sonnet | Angular: signals, RxJS, OnPush, formulários, testes | não |
| `revisor-react` ✨ | Sonnet | React/Next.js: hooks, Server Components, dados | não |
| `revisor-vue` ✨ | Sonnet | Vue 3/Nuxt: reatividade, Pinia | não |
| `revisor-python` ✨ | Sonnet | FastAPI, Django, SQLAlchemy | não |
| `revisor-go` ✨ | Sonnet | erros, contexto, goroutines, `-race` | não |
| `revisor-csharp` ✨ | Sonnet | ASP.NET Core, EF Core, async, DI | não |
| `revisor-banco` ✨ | Sonnet | schema, migrações sem parada, índices, N+1 | não |
| `analista-testes` ✨ | Sonnet | os testes do PR provam a mudança? | não |
| `cacador-falhas-silenciosas` ✨ | Sonnet | erros engolidos, fallbacks que mentem | não |
| `cacador-falhas` | Sonnet | causa raiz de bugs teimosos | não |
| `verificador` | Haiku | roda os comandos reais antes de "pronto" | não |
| `testador` | Sonnet | escreve testes que falham primeiro | só testes |
| `executor-e2e` ✨ | Sonnet | roda e escreve jornadas Playwright/Cypress, classifica falhas | só e2e |
| `resolvedor-build` ✨ | Sonnet | build vermelho → verde com diff mínimo | correções mínimas |
| `simplificador` ✨ | Sonnet | limpeza que preserva comportamento, código morto | refatoração |
| `otimizador-performance` ✨ | Sonnet | mede, acha o gargalo, propõe a menor correção | não |
| `explorador` | Haiku | lê repositórios grandes, rascunha o perfil | não |
| `documentador` | Haiku | atualiza documentação | só docs |
| `pesquisador-docs` | Haiku | fatos de bibliotecas na versão em uso | não |

## Conjuntos de regras (13) ✨

Instalados com `/forja:regras instalar`. Texto em português em `pt-br/regras/`. Detalhes em [regras.md](regras.md).

| Conjunto | Carrega para | Arquivos |
| --- | --- | --- |
| `common` | sempre | coding-style, testing, security, git-workflow, code-review, development-workflow, performance |
| `java` | `*.java`, arquivos de build | coding-style, patterns, testing, security |
| `kotlin` | `*.kt`, `*.kts` | coding-style, testing |
| `typescript` | `*.ts`, `*.js`, configs | coding-style, patterns, testing, security |
| `angular` | arquivos Angular | coding-style, patterns, testing, security |
| `react` | `*.tsx`, `*.jsx` | coding-style, patterns, testing, security |
| `vue` | `*.vue`, stores, composables | coding-style, testing |
| `python` | `*.py` | coding-style, patterns, testing, security |
| `golang` | `*.go` | coding-style, patterns, testing, security |
| `csharp` | `*.cs`, projetos | coding-style, testing, security |
| `php` | `*.php` | coding-style, testing, security |
| `sql` | `*.sql`, migrações, schemas | coding-style, security |
| `web` | HTML, CSS, componentes | coding-style, accessibility, performance |

## Hooks (10)

Detalhes em [hooks.md](hooks.md).

| Hook | Evento | Perfil mínimo | Efeito |
| --- | --- | --- | --- |
| `session-start` ✨ | SessionStart | minimal | nota: nível de gasto, mudanças ativas, sessão salva, regras faltando |
| `router` | UserPromptSubmit | minimal | faz o diretor entrar sozinho |
| `bash-guard` ✨ | PreToolUse (Bash) | minimal | comandos destrutivos perguntam; commit com segredo é negado; avisos de commit |
| `edit-guard` ✨ | PreToolUse (Edit/Write) | minimal | nega segredos; pergunta antes de `.env` e de configs de lint |
| `output-trim` 🆕 | PreToolUse (Bash) | standard | testes e builds devolvem só as últimas 40/80/200 linhas (conforme o nível), com o código de saída real |
| `git-guard` | PreToolUse (Bash) | strict (ou `FORJA_GIT_GUARD=on`) | pergunta antes de reescrever histórico |
| `post-edit` ✨ | PostToolUse (Edit/Write) | standard | avisa depuração; formatador e `tsc` opcionais |
| `suggest-compact` ✨ | PostToolUse | standard | lembra de compactar na próxima fronteira |
| `pre-compact` ✨ | PreCompact | standard | grava `.forja/compactacao.md` e instrui o resumo |
| `stop-check` ✨ | Stop | standard | depuração/segredos no diff: avisa (ou faz limpar, no strict) |

## Scripts ✨

| Script | Faz | Usado por |
| --- | --- | --- |
| `scripts/forja-check.mjs` | loop de verificação por módulo: build, tipos, lint, testes, segredos, depuração, diff | `verificar`, agente `verificador` |
| `scripts/forja-regras.mjs` | detectar, listar, instalar, atualizar, remover e status das regras | `regras`, hook `session-start` |
| `scripts/forja-status.mjs` | tabela de progresso das mudanças | `mudanca status` |
| `scripts/forja-doctor.mjs` | diagnóstico da instalação e do projeto (nível, regras, Explore); `--instalar-explore` instala o Explore em Haiku | `ajuda`, `regras` |
| `scripts/forja-nivel.mjs` 🆕 | mostra e grava o nível de gasto (projeto, pessoal, sessão) | `nivel`, hooks |
| `scripts/forja-custo.mjs` 🆕 | estima o custo fixo de contexto da forja e as peças mais pesadas | `nivel`, você |
| `scripts/ci/validate.mjs` | valida o repositório da forja | CI, `escrever-skill` |

## Modelos (templates) 🆕

| Arquivo | Para quê |
| --- | --- |
| `templates/agents/Explore.md` | agente Explore em Haiku, instalado em `~/.claude/agents/` pelo `forja-doctor --instalar-explore` |

## Schemas ✨

| Schema | Valida |
| --- | --- |
| `schemas/skill.schema.json` | front matter das skills |
| `schemas/agent.schema.json` | front matter dos agentes |
| `schemas/rule.schema.json` | front matter `paths:` das regras de linguagem |
| `schemas/hooks-metadata.schema.json` | `hooks/hooks.metadata.json` |
| `schemas/forja-config.schema.json` | `forja/config.yaml` do projeto (no editor) |
| `schemas/regras-manifest.schema.json` | `.claude/rules/forja/.forja-regras.json` |
