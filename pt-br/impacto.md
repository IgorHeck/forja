> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/impacto/SKILL.md`; este texto nunca é carregado pelo Claude.

# Mapa de impacto (impacto)

**Descrição:** escreve o impact.md de uma mudança: onde vai mexer, o que é impactado, contribuição por departamento, dados e migração, segurança e conformidade, testes, documentação afetada (a tabela que o arquivar executa), implantação e decisões em aberto. Envia o agente explorador para mapear pontos de contato, escolhe os departamentos pelo registro e pelo config, despacha-os em modo plano com escopo na mudança (lotes paralelos de 5) e, em rigor completo, pede ao mentor que consolide. Fatos só com evidência. Argumento: nome da mudança. Gatilhos: impacto, o que isso impacta, onde vai mexer, mapear impacto, quem é afetado, documentação afetada, análise de impacto. Não serve para: proposta e specs (especificar), design e tarefas (planejar), auditar um sistema existente (diretor revisar).

Escreve `forja/changes/<name>/impact.md`: o lugar onde os departamentos contribuem para uma mudança. Responde quatro perguntas com evidência: onde vai mexer, o que é afetado, o que cada especialidade diz e qual documentação precisa mudar quando for aplicada. A última tabela, "Documentação afetada", é exatamente o que o `arquivar` executa. É uma adição do forja ao fluxo do OpenSpec.

## Quando usar
- Depois da proposta (e das specs, quando existem) de uma mudança `padrao` ou `completo`; chamada pelo `propor`.
- O escopo de uma mudança cresceu e o impacto precisa ser refeito.
- "O que isso mexe?", "quem é afetado?", antes de decidir seguir em frente.

**Não serve para:** mudanças `leve` (sem arquivo de impacto; uma linha na proposta); escrever proposta e specs (`especificar`); design e tarefas (`planejar`); auditar o sistema inteiro (`diretor revisar`); implementar (`aplicar`).

## Princípios
1. **Evidência ou "a confirmar".** Toda linha cita `arquivo:linha` ou um comando; sem isso a linha diz "a confirmar".
2. **Só os departamentos cujos sinais aparecem.** Especialistas são convocados pelos sinais da mudança, não por hábito.
3. **Departamentos contribuem, não assumem.** As notas deles são cópias condensadas do que devolveram; as tarefas mantêm a skill dona.
4. **Modo plano, com escopo.** Os departamentos leem a mudança e o código tocado; nunca editam.
5. **Grava só o `impact.md`** dentro da pasta da mudança.

## Fluxo
1. **Selecionar a mudança** (regra da `mudanca`: nome, conversa, única ativa, senão perguntar) e anunciar "Usando a mudança: <name>". Exija `proposal.md` pronto; se não, passe para `especificar`. Leia proposta, delta specs (se houver), `.forja.yaml`, `forja/config.yaml`.
2. **Portão de rigor.** `leve`: pare e diga que não precisa de arquivo de impacto. `padrao`: no máximo 6 departamentos. `completo`: no máximo 15, modo plano, `mentor` consolida.
3. **Mapear pontos de contato.** Envie o agente `explorador` com a proposta e as specs: chamadores, testes, config, migrações, jobs, docs, rotas de API, feature flags ligados a cada capacidade. Ele devolve fatos com caminhos, em menos de 120 linhas. Sem subagentes, faça você mesmo com grep/glob e o mesmo formato de saída.
4. **Escolher os departamentos.** De `skills/diretor/references/registry.md` pegue toda linha com Status `ready` e Role `department` cujo "Applies when" casa com um sinal da proposta, das specs ou do mapa de contato. Some `config.departments.always`, remova `config.departments.never`. Mostre a lista com, por departamento, o sinal que o escolheu, o modelo e o custo (um subagente por departamento; N departamentos = N leituras da mudança mais o código que tocam); pergunte uma vez: "Consulto estes N setores? (sim / tirar X / adicionar Y)". Acima do teto: descarte os sinais mais fracos e diga quais.
5. **Despachar** só os departamentos que o nível de gasto permite (`baixo` 0–1, nesta conversa; `medio` até 3 com os sinais mais fortes; `alto` até 6 — tabela de níveis do `diretor`; liste os demais como "não consultados"), em modo plano, com escopo na mudança, em paralelo, cada um com o "Change impact brief" de `skills/diretor/references/dispatch.md`. Cada um devolve uma Nota de Impacto (formato em `mudanca/references/formatos.md`, no máximo 40 linhas). Sem subagentes: rode os departamentos um a um, lendo cada `SKILL.md` (e só as referências que ele indica), escrevendo a nota você mesmo, no máximo 40 linhas cada.
6. **Consolidar.** Em `completo`: o agente `mentor` junta as notas, remove duplicatas, acha conflitos entre departamentos e transforma os não resolvidos em decisões numeradas para o usuário. Em `padrao`: faça você mesmo, numa passada curta.
7. **Montar o impact.md** no formato exato (`mudanca/references/formatos.md`): seções 1 a 9, cabeçalho com rigor, departamentos consultados e data. As seções 1 e 2 vêm do mapa de contato e das notas; a seção 3 guarda as notas condensadas; as seções 4 a 6 agregam; a seção 8 nomeia a ordem de implantação e o rollback e passa para `lancar`.
8. **Preencher "Documentação afetada"** aplicando o mapa de sincronização de docs (Regras, 6) a cada artefato da mudança mais os "Docs afetados" das notas.
9. **Autoconferência**: toda linha tem evidência ou "a confirmar"; toda nota NÃO SE APLICA está listada com o motivo em uma linha; a seção 7 tem uma linha para cada delta spec; nenhum departamento citado que não foi consultado.
10. **Mostrar** um resumo (contagens por status e severidade, decisões, linhas de docs) e esperar. Não escreva tarefas nem design: isso é do `planejar`.

## Regras
1. Fatos só com evidência. "Provavelmente afeta o relatório" não é linha; "a confirmar: relatório financeiro (src/relatorios/ não lido)" é.
2. Escala de severidade: crítico (perda de dados, legal, segurança, indisponibilidade), alto (quebra um fluxo ou cliente), médio (retrabalho ou custo), baixo. Cada linha impactada tem mitigação.
3. Nota de departamento com mais de 40 linhas é cortada nas 40 mais relevantes; uma nota NÃO SE APLICA é uma linha: o motivo e o sinal que a faria se aplicar.
4. Conflitos entre departamentos são decisões do usuário, nunca resolvidos em silêncio.
5. Dados e migração: para qualquer mudança de schema escreva a ordem (expandir, preencher, contrair), o rollback e o número estimado de linhas afetadas; "nenhuma" só quando realmente não há.
6. Mapa de sincronização de docs para a seção 7:

| Origem na mudança | Destino | O que atualizar |
| --- | --- | --- |
| delta specs | `forja/specs` | sincronizar por capacidade |
| decisões do design | `docs/decisoes` | um MADR por decisão |
| itens de dados, arquitetura, segurança | `docs/arquitetura` | seção arc42 (contexto, blocos de construção, implantação, transversais) |
| endpoints novos ou alterados | `docs/api` | referência do endpoint |
| itens de runbook, alerta, rollback | `docs/runbooks` | passos operacionais |
| comportamento visível ao usuário | `docs/guias` | how-to ou referência (Diátaxis) |
| termos novos | `docs/glossario` | termo e definição |
| Por quê/O que da proposta | `changelog/notas-cliente` | rascunho para `notas-cliente`; não escreva o changelog à mão se o release-please é usado |
| mudança de setup ou uso | `README` | a seção |

7. As linhas da seção 7 nomeiam o arquivo quando ele existe (conferido com uma leitura), senão "criar a partir de `documentar`" (precisa do sim do usuário no arquivamento).
8. Design não exigido: escreva "design dispensado: <motivo>" na seção 8 ou 9.
9. O prompt do subagente contém os artefatos da mudança e os caminhos tocados, nunca um despejo do repositório inteiro; nunca envie segredos nem conteúdo de `.env`.
10. Ao reexecutar, mantenha o texto escrito pelo usuário na seção 9 (decisões respondidas) e substitua o resto depois de mostrar o diff.
11. Se um departamento responder CRÍTICO, mostre no topo do resumo e recomende respondê-lo antes do `planejar`.

## Exemplo (trecho, agenda de clínica, mudança add-lista-espera)

```markdown
# Impacto: Lista de espera na agenda
> rigor: padrao · departamentos consultados: modelar-banco, jobs-filas, notificacoes, lgpd, multi-tenant · data: 2026-12-08

## 1. Onde vai mexer
| Área / arquivo | O que muda | Evidência |
| --- | --- | --- |
| src/agenda/cancelar.ts | após cancelar, chama a oferta da fila | src/agenda/cancelar.ts:31 |
| prisma/schema.prisma | nova tabela ListaEspera (clinicId, pacienteId, especialidadeId) | prisma/schema.prisma:88 |
| src/jobs/ | job que expira ofertas em 30 min | a confirmar (pasta jobs/ não lida) |

## 2. O que é impactado
| Quem/o quê | Como é afetado | Severidade | Mitigação |
| --- | --- | --- | --- |
| Pacientes | recebem ofertas por e-mail | médio | opt-out na oferta |
| Cache da agenda | horário liberado deve invalidar | médio | invalidar chave agenda:{clinicId} |

## 3. Contribuição por setor
### multi-tenant — status: ATENÇÃO
- Pontos de contato: queries da fila sem clinicId (src/agenda/fila.ts:12)
- Riscos: vazamento entre clínicas — alto — filtro por clinicId + teste
- Decisões que dependem do usuário: —
- Tarefas a incluir: teste de isolamento da fila (skill: multi-tenant)

## 7. Documentação afetada
| Destino | Seção / arquivo | O que atualizar | Fonte |
| --- | --- | --- | --- |
| forja/specs | agendamento-consulta, lista-espera | sync dos deltas | specs/ |
| docs/decisoes | 0007-lista-espera-por-especialidade.md | decisão D1 | design.md |
| docs/guias | como-gerenciar-lista-espera.md | passo a passo da recepção | specs/lista-espera |
```

## Antipadrões
- Convocar todos os departamentos "por garantia": custo e ruído; use sinais.
- Linhas sem evidência apresentadas como fatos.
- Copiar relatórios inteiros de departamento em vez da Nota de Impacto condensada.
- Deixar um departamento escrever código ou tarefas fora da sua nota.
- Deixar "Documentação afetada" vazia ("nenhuma" precisa de motivo em uma linha).
- Inventar departamentos que não estão no registro, ou convocar os `planned`.
- Resolver um conflito entre `seguranca` e um desejo de produto sem perguntar.

## Passagens de bastão
- `especificar`: proposta e delta specs antes desta etapa. `planejar`: design e tarefas depois, lendo o impact.md.
- `diretor`: o registro, o "Change impact brief" em `dispatch.md`, os departamentos. Agente `mentor`: consolidação. Agente `explorador`: mapa de contato.
- `propor`: chama esta etapa. `mudanca`: formatos, config, rigor. `verificar`: confere a cobertura do impacto pelas tarefas.
- `documentar`: dono dos destinos de sincronização de docs. `lancar`: implantação da seção 8. `arquivar`: executa a seção 7.

## Fontes
- [OpenSpec concepts](https://github.com/Fission-AI/OpenSpec/blob/main/docs/concepts.md) — artefatos e grafo de dependências em que a etapa de impacto se encaixa (MIT, Fission AI)
- [OpenSpec spec-driven schema](https://github.com/Fission-AI/OpenSpec/blob/main/schemas/spec-driven/schema.yaml) — estilo das instruções de artefato (MIT, Fission AI)
- [OpenSpec opsx workflow](https://github.com/Fission-AI/OpenSpec/blob/main/docs/opsx.md) — fluxo onde o impacto é adicionado (MIT, Fission AI)
- Local: skills/diretor/references/registry.md, contract.md, dispatch.md (forja); o impact.md em si é adição própria do forja, não existe no OpenSpec
