# scripts/ — as partes que precisam ser exatas

> 🇧🇷 Português · English below · [← README](../README.md)

Programas em Node (≥ 18), **sem dependências**, para o que não pode depender de interpretação do modelo. As skills chamam com `node "${CLAUDE_PLUGIN_ROOT}/scripts/<script>.mjs"`; você pode rodar direto também. Não gastam tokens: só o relatório volta para a conversa.

| Script | Faz | Exemplos |
| --- | --- | --- |
| `forja-check.mjs` | loop de verificação por módulo: build → tipos → lint → testes → segredos → depuração → diff, com relatório PASSOU/FALHOU/NÃO VERIFICADO | `--simular`, `--fases build,testes`, `--cobertura`, `--json` |
| `forja-regras.mjs` | detecta a stack e instala/atualiza/remove as regras, preservando o que você editou | `detectar`, `instalar java angular`, `atualizar`, `status` |
| `forja-nivel.mjs` | mostra e grava o nível de gasto (projeto, pessoal, sessão) | `definir baixo`, `definir alto --sessao`, `limpar --sessao` |
| `forja-custo.mjs` | estima o custo de contexto da forja (fixo e sob demanda) | `--json`, `--top 15` |
| `forja-status.mjs` | progresso das mudanças em `forja/changes/` | `--json` |
| `forja-doctor.mjs` | confere Node, git, hooks, nível, regras, Explore, `.gitignore` | `--instalar-explore` |
| `ci/validate.mjs` | valida o repositório da forja (schemas, pares pt-br, registro, catálogo, hooks, links, orçamentos de tokens) | `--strict` |

```text
scripts/lib/
  frontmatter.mjs   leitor de front matter YAML
  schema.mjs        validador de JSON Schema (subconjunto)
  patterns.mjs      o que é segredo, resto de depuração, config protegida, Conventional Commits
  stack.mjs         detecção de stack (também em monorepos)
  changes.mjs       leitura das mudanças da forja
  nivel.mjs         nível de gasto e precedência
```

Hooks e scripts usam as **mesmas** bibliotecas, então nunca discordam sobre o que é um segredo ou qual é a stack. Testes em [`../tests/`](../tests/).

---

**English.** Dependency-free Node scripts for what must be exact: `forja-check` (verification loop), `forja-regras` (rules installer), `forja-nivel` (spending level), `forja-custo` (context cost), `forja-status` (changes progress), `forja-doctor` (setup check, `--instalar-explore`) and `ci/validate.mjs` (repository validator with token budgets). `lib/` is shared with the hooks. They cost no tokens; only their report returns to the conversation.
