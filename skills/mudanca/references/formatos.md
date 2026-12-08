# Artifact templates (copy, fill, delete the hints)

All artifact text is written in the language of `forja/config.yaml` (default `pt-BR`). Identifiers, paths and delta keywords stay in English. A file that still contains `<!-- TODO` counts as not done.

## .forja.yaml (metadata, one per change)

```yaml
created: 2026-12-08
rigor: padrao            # leve | padrao | completo
skip_specs: false        # true only when no observable behavior changes (pure refactor, tooling, docs)
retire_capabilities: false   # true only when a REMOVED delta may delete a whole capability at archive
departments: [seguranca, modelar-banco]   # summoned in the impact step (empty for leve)
owner_skill_hint: true   # tasks carry (skill: <name>) hints
state_notes: ""          # one line, free text ("waiting for the clinic's answer on cancellation window")
```

## proposal.md

```markdown
# Proposta: <título>

## Por quê
<1-2 frases: problema ou oportunidade, e por que agora.>

## O que muda
- <mudança concreta>
- **BREAKING** <só quando quebrar compatibilidade>

## Capacidades
### Novas
- `<capability>`: <o que cobre>          <!-- cada uma vira specs/<capability>/spec.md -->
### Modificadas
- `<capability existente>`: <qual requisito muda>   <!-- caminho exato em forja/specs/ -->

## Fora do escopo
- <item curto>

## Suposições
- <o que foi assumido sem perguntar; o usuário pode corrigir>
```

Limits: 1-2 pages. Why and what, never how. Capabilities are named for durable behavior (`agendamento-consulta`), never for the work (`add-endpoint`). Leve rigor: 5-10 lines in total (Por quê, O que muda, Impacto in one line).

## specs/<capability>/spec.md (delta)

See `delta-specs.md` for the full format and merge rules. Skeleton:

```markdown
# Delta: <capability>

## Purpose
<new capabilities only, 50+ characters>

## ADDED Requirements
### Requirement: <nome>
O sistema SHALL/SHALL <um comportamento observável, até 500 caracteres>.

#### Scenario: <nome>
- **WHEN** <gatilho>
- **THEN** <resultado observável>

## MODIFIED Requirements
<bloco inteiro do requisito, copiado de forja/specs e editado>

## REMOVED Requirements
### Requirement: <nome>
**Reason**: <por quê>
**Migration**: <o que fazer com quem usava>

## RENAMED Requirements
- FROM: `### Requirement: <nome antigo>`
- TO: `### Requirement: <nome novo>`
```

## impact.md

```markdown
# Impacto: <título>
> rigor: padrao · departamentos consultados: <lista> · data: <AAAA-MM-DD>

## 1. Onde vai mexer
| Área / arquivo | O que muda | Evidência (arquivo:linha ou comando) |
| --- | --- | --- |

## 2. O que é impactado
| Quem/o quê | Como é afetado | Severidade (crítico/alto/médio/baixo) | Mitigação |
| --- | --- | --- | --- |

## 3. Contribuição por setor
### <skill> — status OK | ATENÇÃO | CRÍTICO | NÃO SE APLICA
- Pontos de contato: ...
- Riscos: ...
- Decisões que dependem do usuário: ...
- Tarefas a incluir (com skill dona): ...

## 4. Dados e migração
<esquema, backfill, ordem de deploy, rollback; "nenhuma" se não houver>

## 5. Segurança, privacidade e conformidade
<LGPD, prontuário, auditoria, tenant, quando aplicável>

## 6. Testes necessários
<unidade, integração, e2e, carga; quais cenários dos specs>

## 7. Documentação afetada
| Destino | Seção / arquivo | O que atualizar | Fonte (artefato da mudança) |
| --- | --- | --- | --- |

## 8. Implantação e reversão
<ordem, feature flag, janela, plano de volta; chama `lancar`>

## 9. Decisões em aberto
- <pergunta> — recomendação: <...>
```

Valid destinos in section 7: `forja/specs`, `docs/arquitetura`, `docs/decisoes`, `docs/api`, `docs/runbooks`, `docs/guias`, `docs/glossario`, `README`, `changelog/notas-cliente`.

## Impact Note (returned by each department, 40 lines max)

```markdown
## <skill> — status: OK | ATENÇÃO | CRÍTICO | NÃO SE APLICA
- Pontos de contato: <arquivo/área — evidência>
- Riscos: <risco — severidade — mitigação>
- Decisões do usuário: <pergunta — recomendação>
- Tarefas: <tarefa com verificação> (skill: <name>)
- Docs afetados: <destino — o que atualizar>
```

## design.md

```markdown
# Design: <título>

## Contexto
<estado atual e restrições; motivação fica na proposta>

## Objetivos / Não-objetivos
- Objetivos: ...
- Não-objetivos: ...

## Decisões
### D1. <decisão>
- Escolha: ...
- Por quê: ...
- Alternativas consideradas: ...

## Riscos / Trade-offs
- [risco] → mitigação

## Plano de migração
<deploy, rollback>

## Perguntas em aberto
<só o que pode esperar; o que muda specs, abordagem ou tarefas se resolve agora, perguntando>
```

Each decision in D1..Dn becomes an ADR (MADR) at archive: write them so they stand alone.

## tasks.md

```markdown
# Tarefas

## 1. <grupo>
- [ ] 1.1 <tarefa pequena, cabe em uma sessão> — verificação: <teste, comando ou comportamento observável> (skill: <nome-da-skill-dona>)
- [ ] 1.2 ... ⚠ confirmar

## 2. <grupo>
- [ ] 2.1 ...

## Depois de aplicar
- Arquivar a mudança (`arquivar`): specs, documentação e decisões
- Notas de versão para clientes (`notas-cliente`)
```

Rules: only `- [ ]` / `- [x]` lines count as tracked work; ordered by dependency; every task says how to verify; each group lands its own tests and docs (no final "tests and docs" group); `(skill: x)` names the forja skill whose rules govern the task, so `aplicar` loads it before editing; production, money, legal and data-deletion tasks carry `⚠ confirmar` and need a yes. The "Depois de aplicar" section holds plain bullets, never checkboxes.
