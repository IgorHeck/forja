# agents/ — os especialistas

> 🇧🇷 Português · English below · [← README](../README.md)

Cada arquivo é um **agente** (subagente do Claude Code): um especialista que trabalha num contexto separado, faz uma tarefa focada e devolve só um relatório. Assim a conversa principal não enche com tudo que ele leu, e uma revisão feita por "outra pessoa" pega mais problemas.

Este arquivo usa a extensão `.markdown` de propósito: o Claude Code trata todo `.md` desta pasta como agente.

## Modelo certo para cada coisa

Todo agente fixa no front matter `model`, `effort` (quanto raciocina) e `maxTurns` (teto de passos).

| Modelo | Para | Agentes |
| --- | --- | --- |
| **Haiku** · low | ler, explorar, documentar, rodar scripts | `explorador`, `pesquisador-docs`, `documentador`, `verificador` |
| **Sonnet** · medium | código, testes, revisões, planejamento, build | `revisor`, `revisor-java`, `revisor-typescript`, `revisor-angular`, `revisor-react`, `revisor-vue`, `revisor-python`, `revisor-go`, `revisor-csharp`, `revisor-banco`, `analista-testes`, `cacador-falhas-silenciosas`, `cacador-falhas`, `testador`, `executor-e2e`, `resolvedor-build`, `simplificador`, `otimizador-performance`, `planejador` |
| **Opus** · medium/high | decisões caras de errar | `arquiteto`, `auditor-seguranca`, `mentor` |

## Quem chama

- O **diretor** e as skills delegam (por exemplo, `revisar` chama o revisor da stack; `verificar` chama o `verificador`).
- O **nível de gasto** limita quantos rodam: `baixo` 1, `medio` 3, `alto` 6 sem perguntar ([docs/custos.md](../docs/custos.md)).
- Você também pode pedir direto: "usa o revisor-java nesse diff".

## O que podem fazer

| Só leitura | Escrevem |
| --- | --- |
| revisores, analistas, caçadores, verificador, explorador, pesquisador, mentor, auditor, otimizador | `testador` (só testes), `executor-e2e` (só e2e), `resolvedor-build` (correções mínimas), `simplificador` (refatoração), `planejador` (pasta da mudança), `documentador` (docs), `arquiteto` (design) |

Para economizar mais: `node scripts/forja-doctor.mjs --instalar-explore` instala um agente **Explore em Haiku** no seu usuário (o embutido roda em Opus na assinatura). O modelo está em [`../templates/agents/Explore.md`](../templates/agents/Explore.md).

---

**English.** Each file is a subagent: a specialist that works in its own context and returns a report. Every agent fixes `model`, `effort` and `maxTurns`: Haiku for reading, docs and running scripts; Sonnet for code, tests and reviews; Opus only for `arquiteto`, `auditor-seguranca` and `mentor`. The director and skills delegate to them, capped by the spending level. This file uses the `.markdown` extension on purpose: Claude Code treats every `.md` in this folder as an agent. Optional Haiku Explore: `forja-doctor --instalar-explore`.
