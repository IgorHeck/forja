# Histórico de versões

> 🇧🇷 Português · [🇺🇸 English](CHANGELOG.en.md)

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/); versões seguem [SemVer](https://semver.org/lang/pt-BR/).

## 0.2.0 — 2026-12-08

Revisão completa com base numa leitura inteira do Everything Claude Code (ECC): a forja passa de "skills + 2 hooks" para um plugin com regras, agentes por stack, hooks com perfis, scripts, schemas, testes e CI — tudo ligado ao diretor. Comparativo em [docs/comparativo-ecc.md](docs/comparativo-ecc.md).

### Novo
- **Regras de código** (`rules/`, 13 conjuntos, 47 arquivos): `common` sempre carregada; `java`, `kotlin`, `typescript`, `angular`, `react`, `vue`, `python`, `golang`, `csharp`, `php`, `sql`, `web` com escopo `paths:`. Leitura em português em `pt-br/regras/`.
- **Instalador de regras** `scripts/forja-regras.mjs` (detectar, listar, instalar, atualizar, remover, status) com detecção de monorepo e manifesto de hashes que preserva edições; skill `regras`.
- **6 skills de stack**: `java-spring`, `angular`, `node-typescript`, `python-backend`, `go-backend`, `dotnet` (novo departamento `stacks`).
- **3 skills de qualidade**: `testes-integracao` (Testcontainers, WireMock/MSW, contratos), `cobertura-testes` (cobertura por stack, gates, mutação), `corrigir-build` (build vermelho com diff mínimo).
- **16 agentes**: `revisor-java`, `revisor-typescript`, `revisor-angular`, `revisor-react`, `revisor-vue`, `revisor-python`, `revisor-go`, `revisor-csharp`, `revisor-banco`, `analista-testes`, `cacador-falhas-silenciosas`, `executor-e2e`, `resolvedor-build`, `simplificador`, `arquiteto` (Opus), `otimizador-performance`.
- **7 hooks**: `session-start`, `bash-guard`, `edit-guard`, `post-edit`, `suggest-compact`, `pre-compact`, `stop-check`; runtime compartilhado com perfis `minimal/standard/strict`, `FORJA_DISABLED_HOOKS` e `FORJA_HOOKS=off`; `hooks.metadata.json` com ids estáveis.
- **Scripts**: `forja-check.mjs` (loop de verificação por módulo), `forja-status.mjs`, `forja-doctor.mjs`; bibliotecas compartilhadas em `scripts/lib/`.
- **Schemas JSON** para skills, agentes, regras, metadados de hooks, `forja/config.yaml` e o manifesto de regras.
- **Validador** `scripts/ci/validate.mjs`, **testes** `tests/` (node:test, sem dependências) e **CI** no GitHub Actions (Ubuntu e Windows).
- **Documentação** nova em português (principal) e inglês: guia, arquitetura com diagramas, catálogo, hooks, regras, testes, comparativo com o ECC, autoria; `README.en.md`.
- `skills/tdd/references/stacks.md`: comandos de TDD por stack.

### Alterado
- `diretor`: seção "Quando usar", mapa das peças, revisão com revisores por stack no fluxo de mudança, sugestão de instalar regras na triagem, `corrigir-build` para builds vermelhos, Fontes.
- Registro: departamento Stacks, novos setores de qualidade, tabela de agentes, roteamento por stack, novas linhas de roteamento; cópia em português corrigida (estava marcando skills prontas como `planned`).
- `revisar` distribui a revisão para os agentes por stack; `verificar` usa o `forja-check`; `tdd`, `sessao`, `compacto`, `git-seguro`, `mudanca`, `ajuda`, `escrever-skill` conectados às novas peças.
- `forja-router` e `git-guard` usam o runtime compartilhado; `git-guard` também cobre PowerShell e liga no perfil `strict`.
- `docs/AUTHORING.md` cobre regras, agentes e hooks; versão em português em `docs/autoria.md`.
- Todas as skills em `forja-version: 0.2.0`.

## 0.1.0

- Primeira versão: 87 skills como setores coordenados pelo `diretor`, fluxo de mudança inspirado no OpenSpec, 10 agentes, hooks `forja-router` e `git-guard`, leitura em português em `pt-br/`.
