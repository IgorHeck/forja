# Template: design.md

Written to `forja/changes/<name>/design.md`, in the language of `forja/config.yaml`. Only when a design trigger applies (see the Design rules in `SKILL.md`) or the rigor is `completo`. How, never why or what: point to `proposal.md` and the specs instead of restating them. Delete unused sections; no `<!-- TODO` left.

````markdown
# Design: <título>

## Contexto
<Só o estado atual e as restrições necessárias para explicar a abordagem. Motivação: ver proposal.md - Por quê.>

## Objetivos / Não-objetivos
**Objetivos**: <o que este design alcança>
**Não-objetivos**: <limites de design; não repita o escopo da proposta>

## Decisões
### D1. <decisão>
- **Escolha**: <o que foi decidido>
- **Por quê**: <razão>
- **Alternativas consideradas**: <opção> — descartada porque <motivo>
- **Registro**: <link para a análise do `decidir`, se houve> (vira registro MADR em docs/decisoes/ no arquivamento)

## Riscos / Trade-offs
- [<risco>] → <mitigação>

## Plano de migração
<Ordem de implantação, preenchimento de dados, reversão; ou "não se aplica".>

## Perguntas em aberto
- <só o que pode ser respondido depois sem mudar specs, abordagem ou tarefas; omita se não houver>
````

Rules:
- Decisions made while the change is in flight (also during `aplicar`) are appended under "Decisões" with the date; `arquivar` turns each into a MADR 4.0.0 record (`docs/decisoes/NNNN-titulo.md`).
- A question that would change the specs, the approach or the tasks is not an open question: ask the user now.
- Check each decision against `rules.design` in `forja/config.yaml`.

Example (clinic):

````markdown
# Design: Agendamento online pelo paciente

## Contexto
Hoje a agenda guarda consultas sem restrição de horário duplicado. Motivação: ver proposal.md - Por quê.

## Objetivos / Não-objetivos
**Objetivos**: garantir um único paciente por horário mesmo com pedidos simultâneos.
**Não-objetivos**: filas de espera.

## Decisões
### D1. Unicidade de horário no banco
- **Escolha**: restrição única em (profissional, início) na tabela de consultas.
- **Por quê**: o banco garante a regra mesmo com várias instâncias da aplicação.
- **Alternativas consideradas**: trava em memória — descartada, não funciona com mais de uma instância.

## Riscos / Trade-offs
- [Consultas duplicadas já existentes impedem a restrição] → limpar duplicatas antes da migração.

## Plano de migração
Limpar duplicatas, criar a restrição, publicar a tela. Reversão: remover a restrição.
````
