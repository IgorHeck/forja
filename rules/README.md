# rules/ — os padrões de código por linguagem

> 🇧🇷 Português · English below · [← README](../README.md)

Regras são os **padrões que o Claude segue enquanto escreve código**. Plugins não conseguem instalar regras sozinhos, então elas ficam aqui e o script [`../scripts/forja-regras.mjs`](../scripts/forja-regras.mjs) (ou `/forja:regras instalar`) copia os conjuntos certos para `.claude/rules/forja/` do seu projeto. Este README não é copiado.

| Conjunto | Carrega | Arquivos |
| --- | --- | --- |
| `common` | sempre (~8 KB, por isso é curto) | estilo, testes, segurança, git, revisão, fluxo, performance |
| `java`, `kotlin` | em `.java`, `.kt`, arquivos de build | estilo, padrões (Spring/Quarkus/JPA/MyBatis), testes, segurança |
| `typescript` | em `.ts`, `.js` | estilo, padrões Node, testes, segurança |
| `angular`, `react`, `vue` | nos arquivos de cada framework | estilo, padrões, testes, segurança |
| `python`, `golang`, `csharp`, `php` | nos arquivos de cada linguagem | estilo, padrões, testes, segurança |
| `sql` | em `.sql`, migrações, schemas | schema, consultas, migrações sem parada, segurança |
| `web` | HTML, CSS, componentes | HTML semântico, acessibilidade (WCAG 2.2), performance |

- Conjuntos de linguagem têm `paths:` no front matter: só entram no contexto quando o Claude mexe naquele tipo de arquivo.
- O específico vence o geral; suas regras em `.claude/rules/projeto/` vencem as da forja.
- Cada regra de linguagem começa dizendo qual regra comum estende, qual skill aprofunda e qual agente revisa.
- Texto completo em português: [`../pt-br/regras/`](../pt-br/regras/). Guia: [docs/regras.md](../docs/regras.md).

---

**English.** Rules are the coding standards Claude follows while writing code. Plugins cannot install rules, so `scripts/forja-regras.mjs` (or `/forja:regras instalar`) copies the right sets into the project's `.claude/rules/forja/`. `common` always loads (kept to ~8 KB); language sets are path-scoped and load only for matching files. Project rules in `.claude/rules/projeto/` override forja's. Guide: [docs/regras.en.md](../docs/regras.en.md).
