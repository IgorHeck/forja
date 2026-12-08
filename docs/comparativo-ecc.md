# forja × Everything Claude Code (ECC)

> 🇧🇷 Português · [🇺🇸 English](comparativo-ecc.en.md) · [← README](../README.md)

A versão 0.2.0 da forja foi construída depois de uma leitura completa do [ECC](https://github.com/affaan-m/ECC) (MIT, versão 2.2.3: 72 agentes, 328 skills, 99 comandos, regras para 21 linguagens, ~50 scripts de hook, 17 schemas). Este documento registra o que o ECC faz bem, o que não serve para a forja, o que foi trazido e como foi encaixado.

## O que o ECC faz bem (e a forja adotou)

| Ponto forte do ECC | Na forja |
| --- | --- |
| **Regras em camadas** — `common/` + uma pasta por linguagem, com `paths:` para carregar só quando preciso; "o específico vence o geral" | `rules/` com 13 conjuntos; mesma ideia de camadas, mais curtas, ligadas às skills e aos agentes da forja |
| **Revisores por linguagem** (java-reviewer, typescript-reviewer, ...) com prioridades CRITICAL → MEDIUM e comandos de diagnóstico | 8 agentes `revisor-*` + `revisor-banco`, no formato de relatório da skill `revisar` (grupos numerados, caso concreto, veredito) |
| **Resolvedores de build** com política de diff mínimo | 1 agente `resolvedor-build` multi-stack + skill `corrigir-build` com tabela por stack |
| **Hooks de qualidade e segurança**: proteção de configs de lint, checagem de commit, aviso de `console.log`, estado antes de compactar, lembrete de compactar | `edit-guard`, `bash-guard`, `post-edit`, `stop-check`, `pre-compact`, `suggest-compact`, `session-start` |
| **Perfis de hook** (`minimal/standard/strict`) e desligamento por id | `FORJA_HOOK_PROFILE` e `FORJA_DISABLED_HOOKS` |
| **IDs de hook num arquivo lateral** (`hooks.metadata.json`) porque o Claude Code rejeita chaves extras | mesmo desenho, conferido pelo validador |
| **Loop de verificação** (build → tipos → lint → testes → segurança → diff) | `scripts/forja-check.mjs`, executável, por módulo, com NÃO VERIFICADO honesto |
| **Schemas + validadores de CI** para skills, agentes, hooks | `schemas/` + `scripts/ci/validate.mjs` + `tests/` + workflow |
| **Agentes especializados**: silent-failure-hunter, pr-test-analyzer, e2e-runner, refactor-cleaner, architect, performance-optimizer, database-reviewer | `cacador-falhas-silenciosas`, `analista-testes`, `executor-e2e`, `simplificador`, `arquiteto`, `otimizador-performance`, `revisor-banco` |
| **Skills de stack** (springboot-*, jpa, angular-developer, typescript-patterns, python/golang/csharp-testing) | 6 skills de stack consolidadas (`java-spring`, `angular`, `node-typescript`, `python-backend`, `go-backend`, `dotnet`) + 2 de testes (`testes-integracao`, `cobertura-testes`) |

## Onde o ECC não serve como modelo (e a forja evitou)

| Ponto fraco | Por que é problema | O que a forja fez |
| --- | --- | --- |
| **Tamanho**: 328 skills e 72 agentes, muitos fora de engenharia de software (homelab, trading, logística, cripto, marketing, vídeo) | difícil achar a skill certa; descrições concorrem entre si e gastam contexto | só o que serve a sistemas web/SaaS/setor público; tudo registrado no `registry.md` com "quando se aplica" |
| **Duplicação**: várias skills por tema (springboot-patterns + springboot-tdd + springboot-verification + springboot-security; 6 skills de Django) | o mesmo conselho em lugares diferentes, que divergem | uma skill por stack; testes, segurança e verificação têm skill própria transversal |
| **Adaptadores para ~15 ferramentas** (Cursor, Codex, Gemini, Kiro, OpenCode...) na mesma árvore | metade do repositório não é para o Claude Code | só Claude Code |
| **Hooks enormes** (um de 1.500 linhas; `hooks.json` com `node -e` de bootstrap ilegível) | difícil de ler, auditar e manter | hooks de 50–150 linhas, uma biblioteca compartilhada, comandos legíveis |
| **Regras dogmáticas** ("ALWAYS immutability", "80% coverage MANDATORY", "TDD MANDATORY") | atrito com Java/Go idiomáticos e com legado; incentiva teste sem asserção | regras com motivo, exceções explícitas por linguagem, cobertura como sinal com gate no código alterado |
| **Boilerplate repetido** em todo agente ("Prompt Defense Baseline") | tokens gastos em cada chamada | regras de segurança uma vez, nas regras comuns |
| **Comandos legados** (99 shims) | duplicam as skills | skills já são comandos (`/forja:<nome>`) |
| **Instalação manual de regras** (copiar pastas, cuidado para não achatar) | erro fácil, sobrescreve edições, desatualiza | `forja-regras.mjs` com detecção de stack, manifesto de hashes e preservação de edições |

## O que ficou de fora de propósito

- **Aprendizado contínuo com "instincts"** e memória persistente própria: o Claude Code já tem memória automática; a forja tem `aprender` e `sessao`.
- **Orquestração multi-modelo, tmux, worktrees automatizados, dashboards**: fora do escopo e dependentes de ambiente.
- **GateGuard** (negar a primeira edição de cada arquivo até haver busca): muito atrito para o uso diário; a forja prefere `pesquisar-antes` + revisão.
- **Hookify** (regras de hook por arquivo markdown no projeto): boa ideia, mas exige confiança em arquivos versionados; fica como possibilidade futura.
- **Skills de domínios alheios** (finanças, logística, saúde dos EUA/HIPAA, redes): a forja já cobre o Brasil (LGPD, NFS-e, Pix) e saúde de forma geral.

## Como tudo foi mesclado sem bagunça

```mermaid
flowchart LR
    subgraph ECC
        R1[rules/common + linguagens]
        A1[reviewers e resolvers]
        H1[hooks de qualidade]
        S1[skills de stack e testes]
        V1[verification-loop]
        C1[schemas + CI]
    end
    subgraph forja 0.2.0
        R2[rules/ + forja-regras.mjs]
        A2[revisor-* · resolvedor-build · analista-testes...]
        H2[bash-guard · edit-guard · post-edit · stop-check · pre-compact...]
        S2[java-spring · angular · node-typescript · testes-integracao · cobertura-testes...]
        V2[verificar + forja-check.mjs]
        C2[schemas/ + validate.mjs + tests/]
        D[diretor + registry]
    end
    R1 --> R2
    A1 --> A2
    H1 --> H2
    S1 --> S2
    V1 --> V2
    C1 --> C2
    R2 & A2 & S2 & V2 --> D
```

1. **Tudo passa pelo diretor.** Skills de stack são setores no registro; os revisores estão na tabela de agentes e no roteamento por stack; `regras` e `corrigir-build` são ferramentas.
2. **Regra ↔ skill ↔ agente apontam um para o outro.** Cada regra de linguagem cita a skill que aprofunda e o agente que revisa; o validador confere que eles existem.
3. **Hooks e scripts compartilham código.** Um único `patterns.mjs` define segredo e depuração para os hooks e para o `forja-check`.
4. **Skills existentes foram conectadas, não duplicadas.** `verificar` usa o `forja-check`; `revisar` distribui para os revisores; `tdd` ganhou a tabela por stack; `sessao` e `compacto` conhecem os hooks; `ajuda` conhece perfis e regras.
5. **Texto reescrito.** Nada foi copiado; as ideias foram parafraseadas e creditadas (ECC é MIT; veja [CREDITS.md](../CREDITS.md)).
