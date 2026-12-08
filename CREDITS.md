# Créditos

A forja só existe por causa de projetos abertos e de documentação pública. Este arquivo diz de onde veio cada ideia, sob qual licença, e em quais skills ela aparece. O texto das skills é reescrito com palavras próprias; os textos completos das licenças estão em `LICENSES/` e o aviso jurídico em `THIRD_PARTY_NOTICES.md`.

Se você é autor de um desses projetos e quer mudar um crédito ou retirar um trecho, abra uma issue neste repositório.

## Projetos que serviram de base

| Projeto | Autor · licença | O que a forja aproveitou | Skills que citam |
| --- | --- | --- | --- |
| OpenSpec | Fission AI · MIT | O fluxo de mudanças inteiro: propor, aplicar, arquivar; specs delta (ADDED/MODIFIED/REMOVED/RENAMED); artefatos com dependências; rigor progressivo; regra de atualizar ou começar de novo; verificação em três dimensões. A forja reescreveu tudo sem usar o CLI e acrescentou o artefato de impacto e a sincronização com o manual do sistema. | `aplicar`, `arquivar`, `documentar`, `especificar`, `explorar`, `github`, `impacto`, `mudanca`, `notas-cliente`, `planejar`, `progresso-marcos`, `propor`, `verificar`, `virar-issues` |
| Spec Kit | GitHub, Inc. · MIT | Desenvolvimento guiado por especificação: constituição do projeto, esclarecer, planejar, tarefas, análise de consistência. | `aplicar`, `decidir`, `especificar`, `github`, `planejar`, `virar-issues` |
| Superpowers | Jesse Vincent · MIT | Brainstorming, planos, TDD, depuração sistemática, verificação antes de concluir, revisão de código, finalizar branch. | `aplicar`, `desembaracar`, `diagnosticar`, `escrever-skill`, `git-seguro`, `interrogar`, `planejar`, `resolver-feedback-pr`, `revisar`, `sessao`, `tdd`, `verificar` |
| Skills de Matt Pocock | Matt Pocock · MIT | Entrevista de ideias (grill-me), TDD, diagnóstico, guardas de git, issues a partir de planos. | `auditar-repo`, `compacto`, `decidir`, `diagnosticar`, `documentar`, `git-seguro`, `github`, `interrogar`, `planejar`, `sessao`, `tdd`, `virar-issues` |
| Agent Skills | Addy Osmani · MIT | Ciclo de engenharia: especificar, planejar, implementar em fatias, testar, revisar, lançar; fluxo de git e entrega. | `aplicar`, `decidir`, `diagnosticar`, `documentar`, `especificar`, `git-seguro`, `github`, `interrogar`, `lancar`, `performance`, `pesquisar-antes`, `planejar`, `revisar`, `seguranca`, `tdd`, `testar-webapp` |
| Everything Claude Code (ECC) | Affaan Mustafa · MIT | Pesquisar antes de codar, contexto e compactação, segurança, guardas, padrões de código, aprendizado contínuo. Na 0.2.0: regras em camadas com `paths:` (common + linguagens), agentes revisores por linguagem e de banco, resolvedor de build, caçador de falhas silenciosas, analista de testes de PR, executor e2e, simplificador, arquiteto, otimizador de performance; hooks de proteção de config, qualidade de commit, aviso de depuração, estado antes de compactar, lembrete de compactar, perfis e ids de hook em arquivo lateral; loop de verificação; schemas e validadores de CI. Tudo reescrito e ligado ao diretor; comparativo em `docs/comparativo-ecc.md`. | `aprender`, `auditar-repo`, `cobertura-testes`, `compacto`, `corrigir-build`, `decidir`, `documentar`, `dotnet`, `enxuto`, `escrever-skill`, `git-seguro`, `github`, `go-backend`, `java-spring`, `angular`, `lancar`, `modelos`, `node-typescript`, `performance`, `pesquisar-antes`, `python-backend`, `regras`, `seguranca`, `sessao`, `testar-webapp`, `testes-integracao`, `verificar`; regras em `rules/`; agentes `revisor-*`, `resolvedor-build`, `analista-testes`, `cacador-falhas-silenciosas`, `executor-e2e`, `simplificador`, `arquiteto`, `otimizador-performance`; hooks `bash-guard`, `edit-guard`, `post-edit`, `pre-compact`, `suggest-compact`, `stop-check`, `session-start` |
| ponytail | Dietrich Gebert · MIT | A ideia de entregar a menor mudança que resolve (base do enxuto) e o formato de relatório de revisão. | `auditar-repo`, `enxuto`, `revisar` |
| codebase-untangler | Mrsavage92 · MIT | Refatoração segura de código emaranhado e relatório de auditoria de repositório. | `auditar-repo`, `desembaracar` |
| Hallmark | Hallmark contributors · MIT | Piso de qualidade de interface. | `design-ui` |
| Impeccable | Paul Bakaus · Apache-2.0 | Subcomandos de design de interface e modos de superfície. | `design-ui` |
| UI/UX Pro Max | Next Level Builder · MIT | Banco de estilos e regras de design. | `design-ui` |
| Skills da Anthropic (frontend-design, webapp-testing, mcp-builder, skill-creator) | Anthropic · Apache-2.0 | Diretrizes de design de interface, testes de aplicações web, construção de servidores MCP e criação de skills. | `criar-mcp`, `design-ui`, `escrever-skill`, `testar-webapp` |
| Cloudflare security-audit-skill | Cloudflare, Inc. · MIT | Os 14 tópicos de referência de auditoria de segurança. | `seguranca` |
| better-auth | Bereket Engida · MIT | Como usar a biblioteca de autenticação (e-mail/senha, OAuth, 2FA, passkeys, organizações). | `auth`, `github` |
| Polar e agent-toolkit | Polar Software Inc. · Apache-2.0 / MIT | Pagamentos como comerciante de registro: produtos, checkout, assinaturas, webhooks. | `lancar`, `pagamentos-polar` |
| React Email | Plus Five Five, Inc. · MIT | Modelos de e-mail transacional em React. | `emails` |
| Apprise | Chris Caron · BSD-2-Clause | Notificações em vários canais. | `notificacoes` |
| shadcn/ui | shadcn · MIT | Uso da CLI, components.json, temas e registros. | `shadcn` |
| Open SaaS | wasp-lang · MIT | Estrutura e checklist de um SaaS inicial. | `saas-boilerplate` |
| brag | Shunit Haviv Hakimi · MIT | Vídeo curto de lançamento a partir do código. | `video-lancamento` |
| rea | morluto · MIT | Análise de binários e aplicações sem código-fonte. | `engenharia-reversa`, `github` |
| logo-design-skill | kaankiziltug · MIT | A skill de design de logos, com scripts, referências e modelos. | `logo` |
| Compound Engineering | Every · MIT | Registro do que foi aprendido para reaproveitar depois. | `aprender`, `resolver-feedback-pr` |

## Usados só como ideia (nada foi copiado)

| Projeto | Motivo | Skills que citam |
| --- | --- | --- |
| andrej-karpathy-skills | repositório sem arquivo de licença | `enxuto` |
| vercel-labs/agent-skills | repositório sem arquivo de licença | `performance`, `react-boas-praticas` |
| trailofbits/skills | licença CC BY-SA 4.0 (compartilhamento pela mesma licença); instale à parte se quiser | — |
| Caveman (JuliusBrussee) e SuperClaude (modo token-efficiency) | só a ideia de respostas compactas; a forja usa uma regra curta em `rules/common` e a skill `compacto` | `compacto`, `nivel` |
| Documentação oficial do Claude Code (custos, skills, subagentes) | base das medidas de economia da 0.3.0 (descrições, `disable-model-invocation`, modelo/effort/maxTurns por agente, troca do Explore, hooks que filtram saída) | `nivel`, `modelos`, `diretor` |
| arc42 | texto sob CC BY-SA; só a estrutura de 12 seções foi usada, com palavras próprias | `documentar` |

## Fontes oficiais e referências

Cada skill termina com uma seção `Sources` que lista as páginas oficiais, leis e padrões em que as regras se apoiam (OWASP, W3C, GitHub Docs, Anthropic, Planalto, ANPD e outras). O índice completo, skill por skill, está em [`docs/SOURCES.md`](docs/SOURCES.md).

## Licença da forja

A forja é MIT (veja `LICENSE`). As licenças dos projetos acima continuam valendo para o que veio deles.
