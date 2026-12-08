# tests/ — os testes da própria forja

> 🇧🇷 Português · English below · [← README](../README.md)

Testes automáticos do **plugin** (não do seu projeto), com `node:test` e `node:assert`, sem dependências. Rodam com `npm test` e no CI em Linux e Windows.

| Arquivo | Prova que |
| --- | --- |
| `hooks.test.mjs` | cada hook responde certo em cada perfil: nega segredo, pergunta antes de `rm -rf /`, avisa depuração, não entra em laço no Stop... (com repositórios git temporários) |
| `lib.test.mjs` | front matter, validador de schema, padrões de segredo e depuração, detecção de stack (monorepo Java + Angular), leitura de mudanças |
| `scripts.test.mjs` | instalador de regras (instala, preserva edição, remove), `forja-check` (plano por módulo, NÃO VERIFICADO honesto), status, doctor, validador do repositório |
| `nivel.test.mjs` | precedência do nível de gasto, `forja-nivel`, anúncio no início da sessão e no roteador, `output-trim` por nível mantendo o código de saída, custo fixo abaixo do orçamento |
| `helpers.mjs` | `runHook()`, `runScript()`, `project()` (pasta temporária com arquivos), `initRepo()` |

```text
npm test                 todos
npm run validate         validador do repositório
npm run check            os dois
```

Hook ou script novo? Escreva o teste aqui com `runHook()`/`runScript()`. Estratégia de testes para os seus projetos: [docs/testes.md](../docs/testes.md).

---

**English.** The plugin's own tests (`node:test`, no dependencies): hooks per profile, shared libraries, scripts and the spending level, run with `npm test` and in CI on Linux and Windows. `helpers.mjs` provides `runHook()`, `runScript()`, `project()` and `initRepo()`.
