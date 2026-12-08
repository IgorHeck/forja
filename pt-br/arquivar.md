> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/arquivar/SKILL.md` (com `references/sync-merge.md` e `references/docs-sync-map.md`); este texto nunca é carregado pelo Claude.

# Arquivar uma mudança (arquivar)

**Descrição:** encerra uma mudança pronta de `forja/changes/<nome>/`: confere artefatos e tarefas, avalia o estado da sincronização das specs delta por capacidade (bloqueada, precisa sincronizar, já sincronizada), lê a tabela "Documentação afetada" do `impact.md`, mostra UM resumo combinado (specs a sincronizar, docs a atualizar com diffs, ADRs, rascunho das notas de versão) e espera a escolha; depois mescla os deltas em `forja/specs/`, sincroniza os docs do sistema por meio de `documentar`, grava decisões MADR, rascunha `notas-cliente` e move a pasta para `forja/changes/arquivo/<data>-<nome>/`. Ações: padrão (avaliar, sincronizar, docs, arquivar), `so-sync` (só specs, sem arquivar) e `bulk`. Não serve para aplicar (aplicar), checar (verificar) nem editar docs sem mudança por trás (documentar).

Único escritor de `forja/specs/` e, a partir de uma mudança, do manual do sistema em `docs/`. Transforma uma mudança concluída em verdade atual: contratos de comportamento mesclados, docs atualizados, decisões registradas, texto de versão rascunhado, pasta movida para o arquivo. Tudo é mostrado uma vez e confirmado antes de qualquer escrita.

## Quando usar
- Todas as tarefas de uma mudança estão prontas e `verificar` (modo mudança) já rodou; o usuário diz "arquiva", "fecha a mudança", "atualiza a documentação".
- `so-sync`: o usuário quer `forja/specs/` atualizado agora, mas a mudança continua (sem docs, sem mover).
- `bulk`: várias mudanças concluídas para fechar juntas.

**Não serve para:** implementar (`aplicar`); checar prontidão (`verificar`); trabalho de docs sem mudança por trás (`documentar`); escrever o plano (`planejar`); o PR e o merge (`github`).

## Princípios
1. Sincronizar é mesclar com inteligência, nunca sobrescrever: o que o delta não menciona fica intocado.
2. Um resumo combinado, uma decisão: nada é escrito antes de o usuário escolher.
3. Texto escrito à mão nunca é sobrescrito: edite a seção certa e mostre o diff.
4. O arquivo é um registro: a pasta inteira é movida, nada é apagado.
5. Avise, não bloqueie: artefatos ou tarefas incompletos são relatados e o usuário decide.

## Fluxo (ação padrão)
1. **Selecionar a mudança.** Nome dado, ou inferido, ou a única ativa, ou liste as ativas (nome, rigor, progresso, modificação) e pergunte. Anuncie `Usando a mudança: <nome>`. Leia do disco `.forja.yaml`, `proposal.md`, specs delta, `impact.md`, `design.md`, `tasks.md`.
2. **Checagem de artefatos.** Liste os artefatos que não estão `done` (arquivo ausente, vazio ou com `<!-- TODO`); os `skipped` (`skip_specs`, rigor `leve`) estão ok. Incompleto: avise e pergunte se continua.
3. **Checagem de tarefas.** Conte `- [x]`/`- [X]` sobre todas as linhas com caixa; outras marcas não contam como feitas. Incompleto: mostre a contagem e as tarefas abertas, avise, pergunte. Zero tarefas: sem aviso.
4. **Destino do arquivo.** `<destino>` = `<AAAA-MM-DD>-<nome>`, sem empilhar uma segunda data se o nome já começa com uma. Se `forja/changes/arquivo/<destino>/` já existe, pare antes de escrever qualquer coisa, relate e sugira renomear. Confira de novo logo antes de mover.
5. **Avaliar a sincronização por capacidade** (regras em `references/sync-merge.md`): para cada `specs/<capacidade>/spec.md` compare com `forja/specs/<capacidade>/spec.md` e classifique como bloqueada, precisa sincronizar ou já sincronizada, dizendo adições, modificações, remoções e renomeações.
6. **Montar o plano de docs.** Leia a seção 7 "Documentação afetada" do `impact.md` e os "Docs afetados" das Impact Notes; mapeie cada artefato ao destino com `references/docs-sync-map.md`; liste candidatas a ADR a partir das decisões do `design.md`; rascunhe a nota de versão a partir da proposta.
7. **Mostrar UM resumo combinado** (formato no Exemplo) e perguntar: 1) sincronizar specs + docs + arquivar (recomendado, salvo bloqueio), 2) arquivar sem docs, 3) cancelar. Capacidade bloqueada: ofereça só "arquivar sem sincronizar" e "cancelar" até corrigir. Qualquer outra resposta: pergunte de novo.
8. **Executar, nesta ordem, parando na primeira falha:**
   1. Specs: mescla inteligente em `forja/specs/` e verificação estrutural (`references/sync-merge.md`).
   2. Docs: por meio de `documentar` (subcomando `atualizar` no modo sincronizar-a-partir-de-mudança) e do agente `documentador` para as edições mecânicas; seções editadas, diffs mostrados.
   3. ADRs: um registro MADR por decisão do design em `docs/decisoes/`, próximo número livre, índice atualizado.
   4. Nota de versão: rascunho por `notas-cliente`, mostrado, não publicado.
   5. Reconferir o destino, criar `forja/changes/arquivo/` se preciso, mover a pasta inteira da mudança (`.forja.yaml` junto).
9. **Resumo final:** mudança, caminho do arquivo, specs sincronizadas (por capacidade), arquivos de docs editados, números dos ADRs, local ou texto do rascunho da nota, avisos aceitos, próximo passo (PR via `github`, lançamento via `lancar`).

## Ação `so-sync`
Passos 1 e 5, o resumo combinado limitado às specs e só o passo de execução 8.1. Não toque nos docs, não mova a pasta, diga que a mudança continua ativa. Seguro de repetir: uma segunda execução encontra tudo já sincronizado.

## Ação `bulk`
1. Liste as mudanças ativas com a conclusão; o usuário escolhe o conjunto (ou "todas as concluídas").
2. Para cada uma: checagem de artefatos e tarefas, checagem do destino do arquivo (destino que já existe, ou duas mudanças que resolvem para o mesmo nome de destino, marca essa mudança como Bloqueada).
3. Detecte conflitos: duas ou mais mudanças selecionadas com delta para a mesma capacidade. Em cada conflito leia os dois deltas, procure no código o comportamento que cada um declara e decida: ambos implementados, aplique em ordem cronológica (data da pasta mais antiga primeiro, a mais nova sobrescreve); só um implementado, sincronize só esse; nenhum, pergunte ao usuário. Registre a resolução.
4. Mostre uma tabela (mudança, artefatos, tarefas, capacidades, conflitos, status Pronta/Pronta*/Bloqueada) mais o plano de docs unificado por arquivo de destino, e pergunte uma vez.
5. Execute cada mudança na ordem resolvida com os mesmos passos da ação padrão (uma mudança cuja sincronização falha fica onde está, o lote continua com as que não dependem dela) e mostre o resumo do lote: arquivadas, puladas, falhas com motivo.

## Regras
1. Nunca escreva em `forja/specs/`, `docs/` nem no arquivo antes de o resumo combinado ter sido mostrado e respondido com uma escolha nesta conversa. Cancelar não escreve nada.
2. Nunca invente um requisito para uma capacidade sem spec principal: uma capacidade nova aceita só ADDED. MODIFIED ou RENAMED sem spec principal significa sincronização bloqueada.
3. Um requisito MODIFIED substitui o bloco inteiro na spec principal; ele deve ter sido copiado inteiro de `forja/specs/`. Um delta que parece parcial (menos cenários que a spec principal sem dizer) é mostrado ao usuário como aviso antes da mescla.
4. Depois da mescla verifique a estrutura: spec principal nova começa com `# <capacidade> Specification`, depois `## Purpose` (copiado do delta) e `## Requirements`; título e Purpose existentes intocados; nenhum cabeçalho `## ADDED/MODIFIED/REMOVED/RENAMED Requirements` sobrando; requisitos `### Requirement:`, cenários `#### Scenario:`. Depois reavalie toda capacidade: cada uma deve aparecer como já sincronizada. Divergência: relate e não arquive.
5. Aposente uma capacidade (apague a spec principal) só quando `.forja.yaml` tem `retire_capabilities: true`, o delta remove o último requisito e o caminho está dentro de `forja/specs/`; caso contrário pare para essa capacidade. Nunca deixe um `## Requirements` vazio.
6. A sincronização de docs nunca sobrescreve prosa escrita à mão: localize a seção, edite só essa seção, mostre o diff, mantenha o cabeçalho da página (`Tipo`, `Dono`, `Revisado em`) atualizado. Um destino que não existe é criado a partir dos modelos do `documentar` só depois de o usuário confirmar aquele arquivo exato.
7. Decisões viram ADR só para escolhas caras de reverter, que cruzam módulos ou foram contestadas (os critérios do `documentar`); nunca edite um ADR aceito, substitua-o. Número = maior existente + 1, quatro dígitos, nunca reutilizado.
8. O changelog é gerado pelo release-please a partir dos commits: não o escreva à mão quando o projeto o usa. A nota de versão é um rascunho para `notas-cliente`, feito de "Por quê/O que muda", nunca de detalhes internos nem de segurança ainda não corrigida.
9. Arquivar move, nunca copia nem apaga; confira o destino duas vezes (antes do plano e logo antes de mover). Se o move falhar, relate quais specs já foram sincronizadas.
10. Nunca arquive com uma sincronização pela metade; o move é o último passo.
11. Nunca ponha segredos nem dados reais de pacientes em specs, docs, ADRs ou na nota de versão.
12. Avisos (tarefas incompletas, mudança não verificada) só são aceitos por resposta explícita do usuário, e ficam registrados no resumo final e em `state_notes` do `.forja.yaml`.
13. Antes de mexer em texto voltado à produção (notas de versão para clientes, páginas legais) espere a aprovação do usuário para aquele texto; o rascunho nunca é publicado daqui.
14. Specs e docs Betha/BFC pertencem ao plugin separado `betha`; não toque neles.

## Exemplo
```markdown
## Arquivar: add-reagendamento-whatsapp
Usando a mudança: add-reagendamento-whatsapp · tarefas 9/9 · artefatos completos · verificar: sem CRÍTICO
### Specs a sincronizar
| Capacidade | Estado | Mudanças |
| agendamento | precisa sincronizar | +1 requisito, ~1 modificado |
| notificacao-whatsapp | nova (spec principal será criada) | +2 requisitos |
### Docs a atualizar
| Destino | Seção | Diff resumido |
| docs/arquitetura/05-estrutura.md | Containers | + job de lembretes |
| docs/guias/reagendar-consulta.md | (novo, a confirmar) | criar do modelo how-to |
| docs/glossario.md | Reagendamento | + termo |
### ADRs: 0007-usar-fila-para-lembretes (do design.md)
### Rascunho das notas (notas-cliente): "Agora você pode reagendar a consulta pelo WhatsApp."
Escolha: 1) sincronizar + docs + arquivar  2) arquivar sem docs  3) cancelar
```

## Anti-padrões
- Substituir uma spec principal pelo arquivo delta (perde todo requisito que o delta não mencionou).
- Um bloco MODIFIED só com o cenário novo: o arquivamento então perde os antigos.
- Atualizar docs antes de as specs verificarem, ou arquivar primeiro e sincronizar "depois".
- Reescrever uma página de docs inteira para acrescentar uma seção.
- Criar páginas de docs ausentes em silêncio.
- Editar à mão o changelog que o release-please controla.
- Arquivar com avisos não revisados e não dizer isso.
- Arquivar em lote mudanças que tocam a mesma capacidade sem ler os dois deltas.

## Encaminhamentos
- `verificar` (modo mudança) — rode antes de arquivar; os itens CRÍTICOS dele aparecem aqui.
- `documentar` e o agente `documentador` — executam a sincronização de docs e os ADRs.
- `notas-cliente` — recebe o rascunho da nota de versão; `github` — PR e release-please; `lancar` — lançamento.
- `mudanca` — status e `atualizar` quando um artefato precisa de correção antes de arquivar.
- `especificar` — dono do formato delta; `decidir` — decisões por trás dos ADRs.
- `progresso-marcos` — uma mudança fechada é um dado de progresso.

## Fontes
- [OpenSpec: openspec-archive-change](https://github.com/Fission-AI/OpenSpec/blob/main/skills/openspec-archive-change/SKILL.md) (MIT, Fission AI; lido) — checagens de conclusão, avaliação da sincronização por capacidade, regras de bloqueio, checagens de colisão do destino, verificação estrutural, move para o arquivo.
- [OpenSpec: openspec-sync-specs](https://github.com/Fission-AI/OpenSpec/blob/main/skills/openspec-sync-specs/SKILL.md) (MIT, Fission AI; lido) — mescla inteligente dirigida pelo agente, regras de capacidade nova, condições de aposentadoria, formato da spec principal.
- [OpenSpec: openspec-bulk-archive-change](https://github.com/Fission-AI/OpenSpec/blob/main/skills/openspec-bulk-archive-change/SKILL.md) (MIT, Fission AI; lido) — detecção de conflito na mesma capacidade, resolução cronológica, tabela de status.
- [OpenSpec: docs/concepts.md](https://github.com/Fission-AI/OpenSpec/blob/main/docs/concepts.md) (MIT, Fission AI; lido) — semântica do delta e o passo de arquivar. A sincronização de docs, o passo de ADR e o rascunho da nota de versão são acréscimos próprios do forja.
- [MADR](https://adr.github.io/madr/) — modelo de registro de decisão usado nos ADRs.

---

# Referência: mescla delta para spec principal (`references/sync-merge.md`)

As specs principais ficam em `forja/specs/<capacidade>/spec.md`. Os deltas ficam em `forja/changes/<nome>/specs/<capacidade>/spec.md`. `<capacidade>` pode ser um caminho como `identity/user-auth`; mantenha o caminho completo ao resolver a spec principal. As palavras-chave continuam em inglês exatamente como o OpenSpec usa, para a pasta continuar compatível.

## 1. Avaliar (por capacidade, antes de perguntar ao usuário)
Separe o delta em quatro grupos: ADDED, MODIFIED, REMOVED, RENAMED. Case os requisitos pelo título normalizado: o texto depois de `### Requirement:`, sem espaços nas pontas, comparado com distinção de maiúsculas. Um nome parecido não é correspondência; renomear pertence ao RENAMED.

| Situação | Classe | O que dizer ao usuário |
| --- | --- | --- |
| Spec principal ausente, delta com MODIFIED ou RENAMED | bloqueada | só ADDED cria uma spec nova; não há requisito a modificar |
| Spec principal ausente, delta só REMOVED, `retire_capabilities: true` | já sincronizada | já aposentada, nada a remover |
| Spec principal ausente, delta só REMOVED, sem a marca | bloqueada | não há spec principal da qual remover |
| Spec principal ausente, delta sem ADDED | bloqueada | nada a criar |
| Spec principal ausente, delta com ADDED (e talvez REMOVED) | precisa sincronizar | a spec principal nova será criada; entradas REMOVED são ignoradas com aviso |
| Spec principal existe, um nome de MODIFIED, REMOVED ou FROM não é encontrado | bloqueada | nomeie o requisito ausente; provável erro de digitação ou sincronização anterior |
| Spec principal existe, toda entrada do delta já está como declarada | já sincronizada | |
| Spec principal existe, qualquer outro caso | precisa sincronizar | liste +adicionados, ~modificados, -removidos, renomeados |
| Delta vazio ou sem requisito interpretável | bloqueada | delta inutilizável |
Checagem de já sincronizada: ADDED presente; texto e cenários de MODIFIED iguais aos do delta; REMOVED ausente; RENAMED presente só com o nome novo.

## 2. Regras da mescla (execute só depois da confirmação)
Aplique nesta ordem por capacidade: RENAMED, REMOVED, MODIFIED, ADDED (assim um requisito renomeado também pode ser modificado, e um adicionado nunca colide).
- **RENAMED** `FROM`/`TO`: troque o título, mantenha o corpo. Se o mesmo nome TO aparece em MODIFIED, aplique o corpo do MODIFIED depois do retítulo.
- **REMOVED**: apague o bloco inteiro do requisito (do título até a linha antes do próximo `### Requirement:` ou `##`). Se era o último requisito, veja a regra 5 do SKILL.md (aposente só com `retire_capabilities: true`).
- **MODIFIED**: substitua o bloco inteiro pelo bloco do delta. Cenários da spec principal que o delta omite se perdem por definição, então o delta deve trazer todos; se o delta tem menos cenários que a spec principal, mostre a lista dos que seriam descartados e pergunte.
- **ADDED**: acrescente depois do último requisito de `## Requirements`. Se o nome já existe, trate como MODIFIED e diga isso.
- Tudo que o delta não menciona (outros requisitos, Purpose, título, ordem, comentários) fica byte a byte igual.
- Capacidade nova: crie `forja/specs/<capacidade>/spec.md` como `# <capacidade> Specification`, `## Purpose` (o Purpose do delta literal; se faltar, escreva `TBD` e avise, é um campo de 50+ caracteres), `## Requirements` com os blocos ADDED. Nunca escreva um `## Requirements` vazio.

## 3. Verificar (antes de mover qualquer coisa)
1. A spec nova começa com `# <capacidade> Specification`; título e Purpose existentes ficam iguais.
2. Nenhuma linha começa com `## ADDED Requirements`, `## MODIFIED Requirements`, `## REMOVED Requirements` ou `## RENAMED Requirements`.
3. Todo requisito é `### Requirement:` com texto SHALL/MUST e pelo menos um `#### Scenario:` (exatamente quatro `#`) com WHEN/THEN.
4. Rode de novo a avaliação em todas as capacidades que têm delta (não só as tocadas): cada uma deve aparecer como já sincronizada.
5. Qualquer falha: relate a diferença, não arquive; nada foi movido.

## 4. Exemplos resolvidos
Spec principal `forja/specs/agendamento/spec.md` antes:
```markdown
# agendamento Specification
## Purpose
Marcação, cancelamento e consulta de horários de atendimento da clínica.
## Requirements
### Requirement: Cancelar consulta
O sistema SHALL permitir cancelar uma consulta até 2 horas antes do horário.
#### Scenario: Cancelamento dentro do prazo
- **WHEN** o paciente cancela 3 horas antes
- **THEN** a consulta fica cancelada e o horário volta a ficar livre
#### Scenario: Cancelamento fora do prazo
- **WHEN** o paciente cancela 1 hora antes
- **THEN** o sistema recusa e informa o prazo
### Requirement: Listar horários livres
O sistema SHALL listar os horários livres de um profissional por dia.
#### Scenario: Dia com horários livres
- **WHEN** a recepção consulta o dia 10
- **THEN** os horários livres aparecem em ordem
```
Delta `forja/changes/add-reagendamento/specs/agendamento/spec.md`:
```markdown
## ADDED Requirements
### Requirement: Reagendar consulta
O sistema SHALL permitir mover uma consulta para outro horário livre do mesmo profissional.
#### Scenario: Horário livre
- **WHEN** o paciente escolhe um horário livre
- **THEN** a consulta muda de horário e o antigo fica livre
## MODIFIED Requirements
### Requirement: Cancelar consulta
O sistema SHALL permitir cancelar uma consulta até 4 horas antes do horário.
#### Scenario: Cancelamento dentro do prazo
- **WHEN** o paciente cancela 5 horas antes
- **THEN** a consulta fica cancelada e o horário volta a ficar livre
#### Scenario: Cancelamento fora do prazo
- **WHEN** o paciente cancela 3 horas antes
- **THEN** o sistema recusa e informa o prazo
## RENAMED Requirements
- FROM: `### Requirement: Listar horários livres`
- TO: `### Requirement: Consultar disponibilidade`
```
Resultado: `Cancelar consulta` é substituído inteiro (os dois cenários estão no delta, então nada se perde); `Consultar disponibilidade` é o bloco antigo com novo título, corpo e cenário intactos; `Reagendar consulta` é acrescentado; título e Purpose intocados; nenhum cabeçalho de delta sobra. Ordem de aplicação: renomear, modificar, adicionar.

Exemplo de REMOVED: delta `## REMOVED Requirements` com `### Requirement: Cancelar consulta`, `**Reason**: cancelamento passa a ser só pela recepção`, `**Migration**: usar o fluxo de reagendamento`. O bloco `Cancelar consulta` inteiro (enunciado e os dois cenários) é apagado; os outros requisitos ficam. As notas Reason e Migration não são copiadas para a spec principal (ficam na mudança arquivada). Se esse fosse o único requisito e `retire_capabilities` não for `true`, pare para essa capacidade.

MODIFIED que parece parcial (avise): o delta de `Cancelar consulta` traz um cenário e a spec principal tem dois. Mostre "cenário `Cancelamento fora do prazo` seria perdido" e pergunte: completar o delta (via `mudanca atualizar`) ou confirmar a remoção.

Capacidade nova: não existe `forja/specs/notificacao-whatsapp/`. Delta:
```markdown
## Purpose
Envio de lembretes de consulta ao paciente por WhatsApp e registro de entrega.
## ADDED Requirements
### Requirement: Lembrete de consulta
O sistema SHALL enviar um lembrete 24 horas antes da consulta.
#### Scenario: Lembrete enviado
- **WHEN** faltam 24 horas para a consulta
- **THEN** o paciente recebe a mensagem
```
Cria `# notificacao-whatsapp Specification` com o Purpose copiado e `## Requirements` com o bloco. Se o mesmo delta também tivesse `## MODIFIED Requirements`, a capacidade ficaria bloqueada.

---

# Referência: mapa de sincronização de docs (`references/docs-sync-map.md`)

Regra: o arquivamento leva cada artefato ao destino abaixo, editando só a seção indicada e mostrando um diff. A linha da seção 7 do `impact.md` ("Documentação afetada") é a fonte principal; este mapa a completa com o que os artefatos implicam. O que o manual ainda não tem é criado a partir dos modelos do `documentar` (`../../documentar/references/templates.md`) só depois de o usuário confirmar aquele arquivo exato. Fatos sempre levam a fonte (`caminho:linha` ou o caminho da mudança arquivada). Detalhe com palavras próprias, no idioma de `forja/config.yaml`.

| Fonte na mudança | Destino | Alvo exato | Estilo de edição |
| --- | --- | --- | --- |
| deltas de `specs/<cap>/spec.md` | `forja/specs/<cap>/spec.md` | Requirements | mescla inteligente, ver `sync-merge.md` |
| "Decisões" do `design.md` (caras, transversais, contestadas) | `docs/decisoes/NNNN-<titulo>.md` e a tabela de `docs/09-decisoes.md` | arquivo MADR novo; uma linha no índice | criar, nunca editar um registro aceito; substituir o antigo quando trocado (o antigo ganha `superseded by NNNN`) |
| `impact.md` 1 e Contexto do `design.md`: módulo, container, integração, pasta nova | `docs/05-estrutura.md` e `docs/03-contexto.md` | linha do mapa de pastas, diagrama C4 de containers, tabela de sistemas externos | acrescentar ou editar uma linha ou um elemento do diagrama; diagrama com no máximo uns 12 elementos |
| `impact.md` 4 dados e migração, modelo de dados do `design.md` | `docs/05-estrutura.md` (dados) mais `docs/referencia/formatos.md` | entidades, campos com formato e validação | acrescentar linhas; apontar para o arquivo do esquema em vez de copiar |
| `impact.md` 5 segurança, privacidade, conformidade | `docs/02-restricoes.md`, `docs/08-conceitos.md`, `docs/11-riscos.md` | restrição, regra transversal com exemplo certo/errado, risco com dono e gatilho | uma entrada por item |
| fluxo de execução novo ou alterado no `design.md` | `docs/06-execucao.md` | um `sequenceDiagram` por cenário | acrescentar ou trocar só esse cenário |
| endpoints, payloads, erros no `design.md` ou nas tarefas | `docs/api/` (ou `docs/referencia/api.md`), arquivo OpenAPI quando existir | a operação e seu esquema | atualizar a operação; regenerar ou editar o OpenAPI com `api-design` |
| `impact.md` 8 implantação e reversão, alertas, jobs, backups | `docs/runbooks/<situacao>.md` e `docs/07-implantacao.md` | passos e desfazer do runbook, tabela de ambientes | runbook novo do modelo ou edição dos passos; marcar comandos de produção |
| comportamento visível ao usuário em "O que muda" da proposta e nas specs | `docs/guias/<objetivo>.md` (how-to) e `docs/referencia/` | passos com resultado esperado; linhas de referência | um objetivo por guia; nunca misturar explicação nos passos |
| regra de negócio num cenário da spec ou no design | `docs/regras/RN-NNN-<titulo>.md` | regra, porquê, exemplos, onde está implementada e testada | próximo RN livre; revogar a regra antiga, manter o arquivo |
| termos novos na proposta e nas specs | `docs/12-glossario.md` (ou `docs/glossario.md` se for o nome do projeto) | termo, definição, palavras a evitar, identificador no código | uma linha por termo |
| metas de qualidade em `impact.md` 6, `design.md` | `docs/10-qualidade.md` | cenário mensurável | acrescentar um cenário |
| Por quê / O que muda da proposta | rascunho para `notas-cliente`; o changelog técnico só se o projeto não usa release-please | texto rascunhado, nunca publicado daqui | benefício primeiro, sem detalhes internos |
| fatos do projeto (instalação, comandos, variáveis de ambiente) | `README.md`, `docs/referencia/variaveis-ambiente.md`, `docs/referencia/comandos.md` | o parágrafo ou a tabela afetada | editar só esse bloco |
| estado do mundo | `docs/status.md` | uma linha datada: mudança arquivada, o que agora é verdade, remoções feitas de propósito | acrescentar uma linha, curta |

## Estilo de edição (vale para toda linha)
1. Ache a seção pelo título, edite dentro dela, deixe o resto byte a byte igual. Parágrafos escritos à mão só mudam onde a mudança os torna falsos; diga qual frase e por quê.
2. Mostre um diff unificado por arquivo no resumo combinado (forma curta) e no resumo final (completo se pedirem).
3. Atualize `Revisado em` e os caminhos cobertos no cabeçalho da página. Um fato em um lugar só: as outras páginas apontam para ele.
4. Fatos desconhecidos: `[A CONFIRMAR]` com a pergunta; nunca chute. Não copie o texto do modelo arc42, use só a estrutura.
5. Página que não existe: liste no plano como "(novo, a confirmar)" com o modelo; crie só depois de um sim naquele arquivo.
6. Conflitos (a página diz X, a mudança diz Y): a mudança vence só quando o código prova (evidência do `verificar`); senão pergunte.
7. As edições mecânicas vão para o agente `documentador` com o destino exato, a seção, o artefato de origem e o texto esperado; o `documentar` revisa o resultado e o diff.

## Tabela de impacto para planejar (exemplo)
| Linha do impact.md | Ação resultante |
| --- | --- |
| `docs/arquitetura` / 05 Containers / adicionar job de lembretes / design.md Decisão 2 | editar o diagrama de containers e a linha do mapa de pastas |
| `docs/decisoes` / nova / fila para lembretes / design.md Decisão 1 | criar `0007-usar-fila-para-lembretes.md` e a linha do índice |
| `docs/runbooks` / fila parada / procedimento / impact.md 8 | runbook novo após confirmação |
| `changelog/notas-cliente` / reagendamento / proposta | só rascunho |
