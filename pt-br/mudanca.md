> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/mudanca/SKILL.md` (com `references/`); este texto nunca é carregado pelo Claude.

# Hub de mudanças (mudanca)

**Descrição:** o hub do fluxo de mudanças do forja: cria a pasta forja/ e o config.yaml (iniciar), lista as mudanças com estado dos artefatos, progresso das tarefas, rigor e última modificação calculados a partir do sistema de arquivos (status), revisa os artefatos de uma mudança de forma coerente em qualquer direção sem tocar no código (atualizar) e renomeia ou abandona mudanças. Guarda os modelos de artefato, o formato de delta spec, a referência do config e as regras de rigor. Argumento: iniciar | status | atualizar <name> [pedido] | renomear <antigo> <novo> | abandonar <name>. Gatilhos: mudança, nova mudança, iniciar forja, status das mudanças, o que está em andamento, atualizar a mudança, o plano mudou, renomear mudança, abandonar mudança. Não serve para: escrever os artefatos (propor, especificar, impacto, planejar), implementar (aplicar), arquivar (arquivar).

O hub do fluxo de mudanças do forja (propor, aplicar, arquivar). É dono da estrutura da pasta `forja/`, dos modelos de artefato e de três ações de manutenção: preparar o projeto (`iniciar`), ver o que está em andamento (`status`) e manter coerentes os artefatos de uma mudança quando o plano se move (`atualizar`). Nunca edita código do projeto e não precisa de CLI: tudo é lido e escrito em arquivos.

## Quando usar
- O projeto ainda não tem a pasta `forja/` e uma mudança é desejada (`iniciar`).
- "O que está em andamento?", "como estão as mudanças?" (`status`).
- O plano se moveu: uma decisão, uma nova restrição, um feedback, algo descoberto ao aplicar (`atualizar`).
- Outra skill precisa de um modelo, do formato de delta, da referência do config ou das regras de rigor: eles vivem em `references/`.

**Não serve para:** escrever a proposta e as delta specs (`especificar`), o mapa de impacto (`impacto`), design e tarefas (`planejar`), ou tudo de uma vez (`propor`); implementar (`aplicar`); mesclar em specs e docs (`arquivar`); pensar antes de uma mudança (`explorar`); trabalho com Betha BFC/Groovy (plugin `betha`, separado).

## Princípios
1. **Uma mudança, uma pasta, uma intenção**: `forja/changes/<name>/`. Várias mudanças em andamento é normal.
2. **O sistema de arquivos é a verdade**: o status é calculado lendo arquivos, nunca lembrado nem inventado.
3. **Dependências habilitam, não travam**: qualquer artefato pode ser revisado a qualquer momento, em qualquer direção (o design pode mudar a proposta).
4. **Fronteira de planejamento**: esta skill grava só dentro de `forja/changes/<name>/` e, no `iniciar`, em `forja/config.yaml` mais pastas vazias. Nunca código, branches, issues ou PRs.
5. **Confirme antes de gravar**: mostre o rascunho ou o diff, espere o sim, grave um artefato por vez.

## Estrutura

```text
forja/
  config.yaml                  # idioma, contexto, regras por artefato, rigor padrão, departamentos
  specs/<capability>/spec.md   # comportamento ATUAL; só o arquivar grava aqui
  changes/<change-name>/       # kebab-case, verbo primeiro: add-lista-espera, fix-agenda-timezone
    .forja.yaml  proposal.md  impact.md  design.md  tasks.md
    specs/<capability>/spec.md # delta specs
  changes/arquivo/<AAAA-MM-DD>-<change-name>/   # mudanças arquivadas, pasta inteira movida
docs/                          # manual do sistema (dono: documentar); o arquivar empurra partes para cá
```

`forja/specs/` é o que o sistema FAZ (contratos testáveis); `docs/` é como ele é construído e operado; `forja/changes/` é o trabalho em andamento com seus motivos. Modelos: `references/formatos.md`.

## Fluxo

### iniciar
1. Se `forja/` existe, diga, mostre o `status` e pare.
2. Envie o agente `explorador` pelo repositório (stack, pastas, CI, schema, testes, docs, qualquer `openspec/` ou `specs/` existente). Leia README e arquivos de contribuição.
3. Redija o `config.yaml` seguindo `references/config.md`; marque cada fato inferido com o arquivo de origem.
4. Mostre o rascunho completo e as pastas a criar. Pergunte: "Criar assim? (sim / editar / cancelar)". Espere.
5. Grave `forja/config.yaml`, `forja/specs/.gitkeep`, `forja/changes/.gitkeep`. Se existir uma pasta `openspec/`, ofereça reaproveitá-la em vez de criar `forja/` (uma linha, o usuário decide).
6. Informe os arquivos e sugira `propor`.

### status
Calculado só a partir de arquivos. Procedimento:
1. Liste os diretórios em `forja/changes/` exceto `arquivo/`. Nenhum: diga isso e sugira `propor`.
2. Para cada mudança leia `.forja.yaml` (rigor, skip_specs, state_notes; arquivo ausente: trate como `padrao` e avise).
3. Estado por artefato:
   - `done`: arquivo(s) existem, não estão vazios e não têm `<!-- TODO`. Para `specs`: pelo menos um `specs/*/spec.md`, todos prontos.
   - `ready`: não pronto e todas as dependências prontas. `blocked`: caso contrário.
   - `skipped`: specs quando `skip_specs: true`; impact e design quando o rigor é `leve`; design quando o impact.md registra "design dispensado".
   - Dependências: proposal nenhuma; specs e impact precisam de proposal; design precisa de proposal (+ impact); tasks precisa de specs, impact, design (quando não dispensados).
4. Progresso das tarefas: conte as linhas que casam `^\s*- \[[xX]\]` sobre as que casam `^\s*- \[.\]`; qualquer outro marcador conta como não feito. Sem `tasks.md`: "sem tarefas".
5. Última modificação: o mtime mais recente de arquivo na mudança (`find forja/changes/<name> -type f -printf '%TY-%Tm-%Td %TH:%TM\n' | sort | tail -1`; no Windows use `Get-ChildItem -Recurse -File | Sort LastWriteTime | Select -Last 1`).
6. Ordene pela última modificação, mais recente primeiro. Mostre a tabela e um próximo passo recomendado por mudança (próximo artefato pronto; ou "pronta para aplicar" quando todo artefato de planejamento não dispensado está pronto e há tarefas abertas; ou "pronta para arquivar" quando todas as tarefas estão feitas).

### atualizar `<name>` `[pedido]`
1. **Selecione a mudança** (regra 8 abaixo) e anuncie "Usando a mudança: <name>".
2. **Entenda o pedido.** Com pedido: ele é a primeira edição. Sem pedido ("atualiza", "deixa coerente"): uma revisão de coerência dos artefatos entre si.
3. **Atualizar ou nova?** Aplique a tabela de decisão (Regras, 9). Se a resposta é uma nova mudança, pare e proponha; não misture intenções.
4. **Leia todos os artefatos existentes** da mudança. Redija a edição só na conversa, depois confira cada outro artefato contra ela, em qualquer direção: uma descoberta do design pode mudar a proposta; um cenário novo pode gerar uma tarefa; uma tarefa já marcada cujo comportamento mudou deve ser listada.
5. **Mostre as revisões**, um bloco por artefato: o que muda e por quê, com o diff ou o texto novo. Confirme cada uma separadamente; a rejeitada fica intocada.
6. Grave só os arquivos confirmados, no lugar. Mantenha o formato do modelo. Artefatos ausentes não são criados aqui: nomeie-os e aponte `propor` / `especificar` / `impacto` / `planejar`.
7. Se tarefas já foram aplicadas, liste quais tarefas de código podem precisar ser refeitas; não edite código.
8. Informe: artefatos revisados, rejeitados, ainda ausentes, em que pé está a mudança, próxima skill recomendada.

### renomear / abandonar
- `renomear <antigo> <novo>`: o novo nome deve estar livre e em kebab-case, verbo primeiro; mostre a movimentação (`forja/changes/<antigo>` para `<novo>`), espere o sim, renomeie a pasta, corrija referências nos artefatos (não em código nem em branches do git; mencione a branch `mudanca/<antigo>` se existir e deixe com o `github`).
- `abandonar <name>`: mostra o que seria perdido (artefatos, tarefas abertas, tarefas aplicadas). O código aplicado não é tocado. O padrão é mover a pasta para `forja/changes/arquivo/<AAAA-MM-DD>-abandonada-<name>/` depois do sim, sem sincronizar specs. Apagar a pasta é uma confirmação separada e explícita.

## Regras
1. Toda ação recebe um nome de mudança; quando omitido, infira pela conversa; se só uma mudança está ativa, use-a; senão liste as ativas (nome, rigor, progresso das tarefas, última modificação) e pergunte. Sempre anuncie "Usando a mudança: <name>".
2. Nomes de mudança são kebab-case, verbo primeiro, no máximo 40 caracteres: `add-lista-espera`, `fix-agenda-timezone`. Nunca reuse um nome que exista em `changes/` ou `changes/arquivo/`.
3. Nunca crie `forja/` como efeito colateral de outra ação. Só o `iniciar` cria, depois de o usuário ver o rascunho.
4. Nunca grave fora de `forja/changes/<name>/` e `forja/config.yaml`. `forja/specs/` e `docs/` pertencem ao `arquivar`.
5. Os números do status vêm do procedimento acima, nunca da memória. Mostre a data e a contagem (`3/7`), não só percentuais.
6. `done` significa arquivo existente sem `<!-- TODO`. Um artefato com TODO é `ready` ou `blocked`, nunca `done`.
7. Confirme cada edição separadamente. "Aplique tudo" do usuário confirma apenas as revisões mostradas.
8. Ordem de seleção da mudança: nome explícito; a citada na conversa; a única ativa; senão perguntar. Com mais de 4 mudanças, mostre as 4 mais recentes e ofereça o resto.
9. Tabela de decisão atualizar vs nova:

| Situação | Decisão |
| --- | --- |
| mesma intenção e problema, mais de 50% de sobreposição de escopo, o original não pode ser feito sem o trabalho novo | atualizar |
| escopo reduzido ou esclarecido, mesmo objetivo | atualizar |
| decisão nova do design ou da aplicação que refina um requisito | atualizar, no artefato a que pertence |
| a intenção mudou (outro problema) | mudança nova; conclua ou abandone a original |
| o escopo explodiu (mais de 2x as tarefas, capacidades novas sem relação com a primeira) | mudança nova para a parte nova; mantenha a original pequena |
| o original pode ser concluído e arquivado sem o trabalho novo | conclua o original; mudança nova para o resto |
| em dúvida | pergunte: "mesma intenção ou outra?" com a recomendação |

10. Nunca descarte, reduza ou adie em silêncio um comportamento especificado: remover um requisito ou cenário é mostrado como diff e confirmado.
11. Se a revisão muda o rigor (veja `references/rigor.md`), atualize `.forja.yaml` e diga.
12. `state_notes` no `.forja.yaml` guarda uma linha sobre em que pé a mudança está; atualize quando o estado mudar de forma relevante.
13. Texto dos artefatos no idioma do config; identificadores e palavras-chave de delta inalterados.
14. Uma pasta de mudança com `<!-- TODO` esquecido num artefato é reportada no status, não corrigida em silêncio.

## Exemplo

```text
Usando a mudança: add-lista-espera  (outras: fix-agenda-timezone)

| Mudança              | Rigor    | proposal | specs | impact | design  | tasks | Progresso | Modificada       |
| -------------------- | -------- | -------- | ----- | ------ | ------- | ----- | --------- | ---------------- |
| add-lista-espera     | completo | done     | done  | done   | ready   | blocked | sem tarefas | 2026-12-08 14:10 |
| fix-agenda-timezone  | leve     | done     | skipped | skipped | skipped | done | 2/3       | 2026-12-07 09:42 |

Próximo passo: add-lista-espera -> `planejar` (design exigido: toca o modelo de dados).
             fix-agenda-timezone -> `aplicar` (falta 1 tarefa).
```

## Antipadrões
- Reportar status de memória ou da conversa: recalcule a partir dos arquivos.
- Uma mudança gigante que cresce por "atualizar" até conter três intenções: use a tabela, abra uma nova mudança.
- Editar só o artefato que o usuário citou e deixar os outros contradizendo-o.
- Criar artefatos ausentes durante o atualizar: isso é trabalho de `propor`/`planejar`; atualizar revisa o que existe.
- Gravar `forja/config.yaml` sem mostrar, ou entupi-lo de fatos que o código já mostra.
- Apagar uma mudança abandonada em vez de arquivá-la.
- Editar código "só para casar" com um plano revisado: pare e passe para `aplicar`.

## Passagens de bastão
- `propor`: mudança nova, todos os artefatos de planejamento. `especificar`, `impacto`, `planejar`: um artefato por vez.
- `explorar`: quando a questão ainda é um pensamento, não uma mudança.
- `aplicar`: implementar; planos revisados voltam para ele. `arquivar`: concluir uma mudança e sincronizar specs e docs.
- `verificar`: checagem de coerência de uma mudança após uma grande atualização. `documentar`: dono de `docs/`. `diretor`: triagem e proposta de rigor.
- `github`: renomear ou apagar a branch `mudanca/<name>`, sempre após confirmação.
- `node "${CLAUDE_PLUGIN_ROOT}/scripts/forja-status.mjs"` calcula a tabela de `status` a partir dos arquivos (o mesmo leitor do hook `session-start`); `schemas/forja-config.schema.json` valida o `forja/config.yaml` nos editores.

## Fontes
- [OpenSpec concepts](https://github.com/Fission-AI/OpenSpec/blob/main/docs/concepts.md) — modelo de pastas, specs vs changes, ideia de delta (MIT, Fission AI)
- [OpenSpec update-change skill](https://github.com/Fission-AI/OpenSpec/blob/main/skills/openspec-update-change/SKILL.md) — revisão coerente em qualquer direção, confirmar cada edição, regra do nome novo (MIT, Fission AI)
- [OpenSpec spec-driven schema](https://github.com/Fission-AI/OpenSpec/blob/main/schemas/spec-driven/schema.yaml) — dependências dos artefatos, formato de delta, skip_specs (MIT, Fission AI)
- Local: /home/claude/novos/Fission-AI_OpenSpec/docs/opsx.md, docs/concepts.md, skills/openspec-update-change/SKILL.md, schemas/spec-driven/

---

# references/formatos.md — Modelos de artefato (copie, preencha, apague as dicas)

Todo texto de artefato é escrito no idioma de `forja/config.yaml` (padrão `pt-BR`). Identificadores, caminhos e palavras-chave de delta ficam em inglês. Um arquivo que ainda contém `<!-- TODO` conta como não pronto.

## .forja.yaml (metadados, um por mudança)

```yaml
created: 2026-12-08
rigor: padrao            # leve | padrao | completo
skip_specs: false        # true só quando nenhum comportamento observável muda (refatoração pura, ferramental, docs)
retire_capabilities: false   # true só quando um delta REMOVED pode apagar uma capacidade inteira no arquivamento
departments: [seguranca, modelar-banco]   # convocados na etapa de impacto (vazio para leve)
owner_skill_hint: true   # as tarefas carregam dicas (skill: <name>)
state_notes: ""          # uma linha, texto livre ("aguardando resposta da clínica sobre a janela de cancelamento")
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

Limites: 1 a 2 páginas. Por quê e o quê, nunca como. Capacidades são nomeadas pelo comportamento durável (`agendamento-consulta`), nunca pelo trabalho (`add-endpoint`). Rigor leve: 5 a 10 linhas no total (Por quê, O que muda, Impacto em uma linha).

## specs/<capability>/spec.md (delta)

Veja `delta-specs.md` para o formato completo e as regras de mesclagem. Esqueleto:

```markdown
# Delta: <capability>

## Purpose
<só para capacidades novas, 50+ caracteres>

## ADDED Requirements
### Requirement: <nome>
O sistema SHALL/MUST <um comportamento observável, até 500 caracteres>.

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

Destinos válidos na seção 7: `forja/specs`, `docs/arquitetura`, `docs/decisoes`, `docs/api`, `docs/runbooks`, `docs/guias`, `docs/glossario`, `README`, `changelog/notas-cliente`.

## Nota de Impacto (devolvida por cada departamento, no máximo 40 linhas)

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

Cada decisão D1..Dn vira um ADR (MADR) no arquivamento: escreva-as de modo que se sustentem sozinhas.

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

Regras: só linhas `- [ ]` / `- [x]` contam como trabalho rastreado; ordenadas por dependência; toda tarefa diz como verificar; cada grupo entrega seus próprios testes e sua própria documentação (sem grupo final "testes e docs"); `(skill: x)` nomeia a skill do forja cujas regras governam a tarefa, para o `aplicar` carregá-la antes de editar; tarefas de produção, dinheiro, jurídico e exclusão de dados levam `⚠ confirmar` e exigem um sim. A seção "Depois de aplicar" tem marcadores simples, nunca checkboxes.

---

# references/delta-specs.md — Delta specs: formato e regras de mesclagem

Adaptado do OpenSpec (MIT, Fission AI). As palavras-chave ficam em inglês para que `forja/` possa ser renomeada para `openspec/`.

## Onde as coisas ficam
- `forja/specs/<capability>/spec.md`: o comportamento ATUAL (a verdade). Gravado só pelo `arquivar` (sync).
- `forja/changes/<name>/specs/<capability>/spec.md`: um DELTA, a diferença que esta mudança faz. Um arquivo por capacidade listada na proposta. Use o caminho exato da capacidade existente ao modificar.

## Formato da spec principal (o que o sync produz)

```markdown
# <capability> Specification

## Purpose
<para que serve a capacidade, 50+ caracteres>

## Requirements

### Requirement: <nome>
O sistema SHALL <um comportamento observável>.

#### Scenario: <nome>
- **WHEN** ...
- **THEN** ...
```

Nenhum cabeçalho de delta (`## ADDED Requirements` etc.) permanece numa spec principal.

## Formato do delta

Primeira seção opcional `## Purpose` (só capacidades novas; uma capacidade existente já tem uma, e a do delta é ignorada). Depois, qualquer uma de quatro seções:

| Seção | Conteúdo | Efeito na mesclagem |
| --- | --- | --- |
| `## ADDED Requirements` | blocos de requisito novos | acrescentados; se já existe requisito com esse nome exato ele é atualizado (MODIFIED implícito) |
| `## MODIFIED Requirements` | o bloco INTEIRO atualizado: cabeçalho, texto e TODOS os cenários | o bloco correspondente é substituído por completo |
| `## REMOVED Requirements` | cabeçalho + `**Reason**` + `**Migration**` | o bloco é apagado |
| `## RENAMED Requirements` | `- FROM: ### Requirement: Old` e `- TO: ### Requirement: New` | o cabeçalho é renomeado, o corpo fica intacto |

Regras de requisito:
1. Cabeçalho `### Requirement: <nome>` (três #); cenários `#### Scenario: <nome>` (exatamente quatro #; três # ou marcadores falham em silêncio).
2. O texto usa a palavra-chave em inglês SHALL ou MUST mesmo dentro de frases em português ("O sistema SHALL permitir ..."), para a validação do OpenSpec continuar funcionando; um comportamento; no máximo 500 caracteres antes do primeiro cenário.
3. Pelo menos um cenário por requisito; cada cenário tem um `WHEN` (ou `GIVEN`) e um `THEN`; `AND` é permitido.
4. Os nomes são comparados ignorando espaços: o cabeçalho em MODIFIED/REMOVED/RENAMED deve ser igual ao da spec principal.
5. MODIFIED com conteúdo parcial perde detalhe no arquivamento. Procedimento: abra a spec principal, copie o bloco inteiro de `### Requirement:` até o último cenário, cole sob MODIFIED, edite. Se você só acrescenta uma preocupação nova, use ADDED.
6. Specs descrevem comportamento observável, nunca nomes de classe, bibliotecas, tabelas ou passos. Teste: se a implementação pode mudar sem mudar o que um usuário ou chamador vê, não pertence.
7. Cada requisito aparece em apenas uma seção de um arquivo de delta.

## Regras de mesclagem (executadas pelo `arquivar`, ordem por capacidade)

Ordem de aplicação: RENAMED, depois REMOVED, depois MODIFIED, depois ADDED.

1. A spec principal não existe (capacidade nova): só ADDED é permitido. Crie `forja/specs/<capability>/spec.md` com `# <capability> Specification`, o `## Purpose` do delta, `## Requirements`, depois os blocos ADDED. MODIFIED ou RENAMED aqui é erro: pare nessa capacidade e reporte, nunca invente o requisito ausente. REMOVED não tem o que remover: ignore com aviso.
2. ADDED: acrescente sob `## Requirements`; um nome existente vira atualização.
3. MODIFIED: substitua o bloco inteiro; cenários e texto que o delta omitiu NÃO são preservados, por isso o delta deve carregar o bloco inteiro. O conteúdo dos outros requisitos fica intacto.
4. REMOVED: apague apenas aquele bloco. Aposente a capacidade (apague o arquivo) só quando `.forja.yaml` tem `retire_capabilities: true`, a remoção deixou zero requisitos e o resto do arquivo é só título e Purpose. Caso contrário, deixe a spec com seu Purpose e reporte "capacidade vazia".
5. RENAMED: troque só o cabeçalho. Se um MODIFIED no mesmo delta mira o requisito renomeado, o cabeçalho dele usa o NOVO nome.
6. Tudo na spec principal que o delta não menciona permanece exatamente como está.
7. Cabeçalho não encontrado: pare nessa capacidade, mostre o cabeçalho mais próximo, pergunte. Nunca crie duplicata.
8. Depois da mesclagem: nenhum cabeçalho de palavra-chave de delta permanece, todo requisito ainda tem cenário, não há nomes de requisito duplicados. Mostre o diff antes de gravar; o sync só grava após a confirmação combinada do arquivamento.

## Exemplos (agenda de clínica)

Spec principal `forja/specs/agendamento-consulta/spec.md` antes:

```markdown
# agendamento-consulta Specification

## Purpose
Permite que a recepção e o paciente marquem, remarquem e cancelem consultas.

## Requirements

### Requirement: Cancelamento de consulta
O sistema SHALL permitir cancelar uma consulta agendada.

#### Scenario: Cancelamento pelo paciente
- **WHEN** o paciente cancela uma consulta futura
- **THEN** o horário volta a ficar disponível

### Requirement: Lembrete de consulta
O sistema SHALL enviar um lembrete 24 horas antes da consulta.

#### Scenario: Lembrete enviado
- **WHEN** faltam 24 horas para a consulta
- **THEN** o paciente recebe o lembrete
```

Delta `forja/changes/add-lista-espera/specs/agendamento-consulta/spec.md`:

```markdown
# Delta: agendamento-consulta

## ADDED Requirements

### Requirement: Lista de espera
O sistema SHALL oferecer o horário liberado ao primeiro paciente da lista de espera da mesma especialidade.

#### Scenario: Horário oferecido
- **WHEN** uma consulta é cancelada e há paciente na lista de espera
- **THEN** o primeiro paciente da lista recebe a oferta do horário por 30 minutos

## MODIFIED Requirements

### Requirement: Cancelamento de consulta
O sistema SHALL permitir cancelar uma consulta agendada até 2 horas antes do início.

#### Scenario: Cancelamento pelo paciente
- **WHEN** o paciente cancela uma consulta futura com mais de 2 horas de antecedência
- **THEN** o horário volta a ficar disponível ou é oferecido à lista de espera

#### Scenario: Cancelamento tardio
- **WHEN** o paciente tenta cancelar com menos de 2 horas de antecedência
- **THEN** o sistema recusa e orienta a ligar para a clínica

## RENAMED Requirements
- FROM: `### Requirement: Lembrete de consulta`
- TO: `### Requirement: Lembrete 24h antes da consulta`
```

Resultado após o sync: Cancelamento carrega os dois cenários (o cenário único antigo foi substituído porque o delta trouxe o bloco inteiro); Lembrete é renomeado com seu cenário intacto; Lista de espera é acrescentada; o Purpose não muda.

MODIFIED errado (perde detalhe): um bloco só com o novo cenário "Cancelamento tardio" apagaria "Cancelamento pelo paciente" no arquivamento. Use ADDED para uma preocupação nova, ou copie o bloco inteiro.

Exemplo de REMOVED:

```markdown
## REMOVED Requirements
### Requirement: Lembrete 24h antes da consulta
**Reason**: substituído por lembretes configuráveis por clínica
**Migration**: clínicas existentes recebem o padrão de 24h na configuração nova
```

---

# references/config.md — Referência do forja/config.yaml

Criado por `mudanca iniciar` a partir de um rascunho escrito depois de ler o repositório, mostrado ao usuário antes de gravar. Nunca criado como efeito colateral de outra ação.

```yaml
language: pt-BR            # idioma do texto dos artefatos; caminhos, ids e palavras-chave de delta ficam em inglês
nivel: medio               # nível de gasto de tokens: baixo | medio | alto (skill nivel)
context: |                 # fatos do projeto injetados em todo artefato; máx ~50 KB (mire em menos de 2 KB)
  Stack: ...
rules:                     # por id de artefato: proposal | specs | impact | design | tasks
  proposal: [ ... ]
rigor:
  default: padrao          # leve | padrao | completo
  always_completo: [auth, pagamentos, multi-tenant, dados-de-saude, api-publica]
departments:
  always: []               # skills sempre convocadas na etapa de impacto (exceto em leve)
  never: []                # skills nunca convocadas
```

## Campos

| Campo | Significado | Regras |
| --- | --- | --- |
| `language` | idioma do texto dentro dos artefatos e relatórios | padrão `pt-BR`; não traduza identificadores nem palavras-chave de delta |
| `nivel` | o nível de gasto de tokens do projeto | `baixo`, `medio` (padrão) ou `alto`; definido com `/forja:nivel`; o `iniciar` mantém um valor existente |
| `context` | contexto que todo artefato deve respeitar | fatos que o código não mostra: stack com versões, convenções, restrições, contexto legal. Máx ~50 KB; se o fato está no `package.json` ou no schema, não repita. Tratado como restrição, nunca copiado nos artefatos |
| `rules.<artifact>` | regras extras para um artefato | lista de strings imperativas curtas; valem só quando aquele artefato é escrito; nunca anulam a fronteira de planejamento |
| `rigor.default` | rigor quando a triagem não dá nenhum | `padrao`, a menos que o time seja minúsculo e as mudanças pequenas |
| `rigor.always_completo` | sinais que forçam `completo` | comparados com o texto da proposta, os nomes das capacidades e os caminhos tocados |
| `departments.always` | convocados em toda etapa de impacto não leve | mantenha entre 1 e 3 (geralmente `seguranca`, `documentar`) |
| `departments.never` | nunca convocados | ex.: `[whatsapp]` para um projeto que não vai usá-lo |

## Procedimento de rascunho do `iniciar`

1. Envie o agente `explorador` pela stack e pastas (arquivos de pacote, Dockerfile, CI, schema, docs/, testes, `specs/` ou `openspec/` existentes).
2. Leia README, CONTRIBUTING, configuração de lint e de testes para as convenções.
3. Redija `context` (stack, convenções, restrições), `rules` só com regras que o projeto já segue (estilo de commit, local dos testes, nomenclatura), `rigor.always_completo` a partir do domínio (dados de saúde, dinheiro, tenants).
4. Mostre o arquivo inteiro, diga o que foi inferido de qual arquivo, pergunte sim / editar / cancelar.
5. Grave `forja/config.yaml`, `forja/specs/` e `forja/changes/` com `.gitkeep`. Nada além disso.

## Exemplo: SaaS brasileiro de clínicas

```yaml
language: pt-BR
context: |
  Produto: SaaS de gestão para clínicas (agenda, prontuário, financeiro). Multi-tenant: cada clínica é um tenant.
  Stack: TypeScript 5, Node 22, Next.js 15 (App Router), PostgreSQL 16 com Prisma, GitHub Actions, Docker.
  Dados de saúde são dados pessoais sensíveis (LGPD, Lei 13.709/2018); prontuário eletrônico segue a Lei 13.787/2018.
  Toda query de negócio filtra por clinicId; nunca confiar em clinicId vindo do cliente.
  Testes: Vitest em src/**/*.test.ts; e2e com Playwright em e2e/. Commits em Conventional Commits.
  Horários em UTC no banco; exibição em America/Sao_Paulo.
rules:
  proposal:
    - Escrever em português; citar o problema da clínica, não a solução técnica
  specs:
    - Cada requisito de dado de saúde deve ter um cenário de acesso negado a outro tenant
  impact:
    - Sempre listar efeito em prontuário, trilha de auditoria e LGPD quando houver dado de paciente
  design:
    - Registrar alternativa descartada para toda decisão de modelo de dados
  tasks:
    - Tarefa que altera migração de produção leva ⚠ confirmar
rigor:
  default: padrao
  always_completo: [auth, pagamentos, multi-tenant, dados-de-saude, api-publica, migracao-de-producao]
departments:
  always: [seguranca, documentar]
  never: [seo, video-lancamento]
```

Notas: o `context` acima tem 12 linhas; mantenha curto assim. Não coloque segredos no config.yaml (ele é versionado).

---

# references/rigor.md — Níveis de rigor e regras de design exigido

O rigor é proposto pela triagem (`diretor`) ou pelo `propor`; o usuário pode trocar em uma palavra ("leve", "padrao", "completo"). Guardado em `.forja.yaml`.

| Rigor | Quando | Artefatos | Departamentos |
| --- | --- | --- | --- |
| `leve` | pequeno, local, sem mudança de contrato de comportamento: ajuste de texto, bug pequeno, ajuste de config, até ~3 arquivos | `proposal.md` (5-10 linhas) + `tasks.md`. Sem arquivos de specs, impact ou design | nenhum |
| `padrao` | uma feature ou mudança de comportamento em uma área | proposal, specs (delta), impact, design só quando exigido (abaixo), tasks | só aqueles cujos sinais aparecem, no máximo 6 |
| `completo` | toca auth, dinheiro, dados pessoais ou de saúde, tenants, API pública, migrações de dados em produção, ou mais de 3 áreas | tudo; design obrigatório; decisões vão ao usuário antes das tarefas | modo plano, no máximo 15; `mentor` consolida |

## Escolhendo o nível

1. Comece pelo resultado da triagem; senão pelo tamanho: uma frase de "o que muda" e até 3 arquivos é `leve`.
2. Qualquer sinal de `rigor.always_completo` no config, ou qualquer gatilho da linha `completo`, força `completo`. Diga qual sinal fez isso.
3. Quando dois níveis servem, fique com o maior se a mudança é difícil de desfazer (dados, dinheiro, jurídico), com o menor caso contrário.
4. O rigor pode subir durante o trabalho (uma mudança `leve` que passa a tocar migrações vira `padrao` ou `completo`): atualize `.forja.yaml`, crie os artefatos que faltam, avise o usuário. Baixar exige o sim do usuário e mantém os artefatos já escritos.

## Artefatos dispensados no status

- `leve`: impact e design ficam `skipped`; specs também, a menos que a proposta liste capacidades.
- `skip_specs: true`: specs `skipped`. Permitido só quando nenhum comportamento observável muda (refatoração pura, ferramental, docs). Nunca para fugir de escrever uma spec difícil.

## Quando o design.md é exigido

Exigido em `completo`. Em `padrao`, exigido quando QUALQUER um destes vale:
1. mudança transversal (toca 3 ou mais módulos/camadas, ou uma biblioteca compartilhada usada por muitos);
2. uma nova dependência externa (biblioteca, serviço, provedor, fila);
3. mudança no modelo de dados (tabela ou coluna nova, índice em tabela grande, mudança de constraint);
4. complexidade de segurança, desempenho ou migração (fluxo de auth, isolamento de tenant, locks, backfill, implantação em etapas);
5. ambiguidade em que escolher a abordagem antes de codar evita retrabalho.

Caso contrário, dispense e escreva uma linha no impact.md seção 8 ou 9: "design dispensado: <motivo>". Nunca deixe uma lacuna silenciosa.

## Custo de cada nível (oriente o usuário)

| Nível | Custo típico de planejamento | Arquivos típicos |
| --- | --- | --- |
| leve | 1 mensagem curta | 2 |
| padrao | 5-6 artefatos, até 6 notas de departamento | 4-7 |
| completo | até 15 notas de departamento + mentor + decisões do usuário | 5-10+ |

Diga o custo antes de despachar os departamentos; o usuário pode cortar a lista.
