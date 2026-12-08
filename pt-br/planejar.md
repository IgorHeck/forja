> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/planejar/SKILL.md` (com os modelos em `skills/planejar/references/`); este texto nunca é carregado pelo Claude.

# Projetar e quebrar em tarefas (planejar)

**Descrição:** dentro de uma mudança do forja, transforma proposta, specs delta e `impact.md` em `design.md` (só quando as regras de rigor exigem: mudança transversal, dependência nova, modelo de dados, complexidade de segurança/desempenho/migração, ambiguidade) e `tasks.md` (tarefas pequenas com caixa de seleção em ordem de dependência, cada uma com verificação e skill dona, grupos que entregam seus próprios testes e documentação, tarefas de risco marcadas para confirmação, seção de acompanhamento). Atribui a skill dona de cada tarefa e confere que toda linha do `impact.md` tem tarefa ou decisão registrada. Planos grandes passam pelo agente mentor. Argumento: o nome da mudança (opcional). Não serve para proposta e specs (especificar), levantamento de impacto (impacto), executar as tarefas (aplicar) nem issues do GitHub (virar-issues).

Decide como construir o que as specs descrevem e depois divide o trabalho em tarefas pequenas, ordenadas e verificáveis. Saída: `design.md` (quando necessário) e `tasks.md` em `forja/changes/<nome>/`. Lê antes `proposal.md`, as specs delta e `impact.md`, e não escreve código de aplicação. Estes são os artefatos `design` e `tasks` do fluxo da mudança.

## Quando usar
- Uma mudança tem proposta e specs delta (e, em rigor `padrao` ou `completo`, `impact.md`) e precisa de abordagem técnica e lista de tarefas.
- Um plano mudou (uma spec, o impacto, uma decisão) e o `design.md` ou `tasks.md` precisa ser atualizado ou estendido.
- Uma tarefa é grande demais para começar direto e precisa de quebra ordenada por dependência.
- O usuário está em modo plan e quer a abordagem revisada antes de editar.

**Não serve para:** o quê e o porquê (`especificar`); o levantamento de impacto (`impacto`); executar as tarefas (`aplicar`); criar issues no GitHub (`virar-issues`); uma única escolha difícil de tecnologia (`decidir`); mudança trivial que dispensa plano (`enxuto`, ou rigor `leve` com um `tasks.md` curto).

## Princípios
1. O plano serve às specs: nada é planejado que nenhum requisito ou linha de impacto peça.
2. Design só quando se justifica. Sem gatilho de design, diga isso no `impact.md` e escreva só o `tasks.md`.
3. Fatias verticais, não camadas: cada fatia cruza esquema, lógica, interface e testes e funciona sozinha.
4. Uma tarefa é uma ação pequena com resultado verificável e uma skill dona cujas regras a governam.
5. Cada grupo entrega seus próprios testes e docs; um grupo final de "testes e docs" é o jeito de as falhas voltarem em cascata por todos os grupos anteriores.
6. Quem lê o plano não conhece este código: decisões, caminhos e assinaturas ficam escritos, não subentendidos.

## Fluxo
1. **Achar a mudança** e anunciar "Usando a mudança: <nome>" (inferir, escolher sozinha se só houver uma ativa, senão listar e perguntar). Pare e mande o usuário ao `especificar` se o `proposal.md` não existe ou a lista de specs está vazia sem `skip_specs: true`; ao `impacto` se o rigor é `padrao` ou `completo` e o `impact.md` não existe (ofereça, não force).
2. **Carregar entradas.** `forja/config.yaml` (contexto e `rules.design` / `rules.tasks`), `proposal.md`, todas as specs delta, `impact.md`, `forja/specs/` das capacidades tocadas, `CONTEXT.md`, ADRs relevantes e o código que a mudança vai tocar. Confira perguntas em aberto na proposta e no impacto: o que muda o que será construído é resolvido com o usuário agora, nunca embutido como suposição.
3. **Decidir se o `design.md` é necessário** (veja Regras, Design). Obrigatório no rigor `completo`. Diga a decisão em uma linha.
4. **Escrever o `design.md`** a partir de `references/design.md` quando necessário: Contexto, Objetivos / Não-objetivos, Decisões (escolha, por quê, alternativas), Riscos / Trade-offs, Plano de migração, Perguntas em aberto. Uma escolha cara de reverter vai para o `decidir`, e o resultado é registrado em "Decisões".
5. **Fatiar.** Monte o grafo de dependências e corte fatias verticais na ordem das specs (a de maior valor primeiro). Tarefas de fundação são só o que toda fatia precisa.
6. **Escrever o `tasks.md`** com `references/tasks.md`: grupos, tarefas com caixa de seleção, verificação e `(skill: x)`, `⚠ confirmar` onde exigido e "Depois de aplicar".
7. **Atribuir donas** com a tabela de skills donas (Regras, Skills donas). Toda tarefa tem uma skill ou `(skill: nenhuma)` com motivo.
8. **Checagem de cobertura** (somente leitura): todo cenário de toda spec delta é exercitado pela verificação de alguma tarefa; toda linha do `impact.md` (seções 1, 2, 4 a 8) tem tarefa ou decisão registrada (em "Decisões" do `design.md` ou em "Decisões em aberto" do `impact.md`). Reporte lacunas com gravidade; conflito com as regras do `config.yaml` é crítico. Corrija o `tasks.md`; se as specs estão erradas, volte ao `especificar`.
9. **Revisar.** Para plano grande (mais de cerca de 15 tarefas, arquitetura nova, migração de dados, dinheiro, dados de paciente, ou rigor `completo`) envie ao agente `mentor` para uma segunda opinião.
10. **Mostrar e parar.** Resuma fatias, número de tarefas, riscos, decisões pendentes do usuário, tarefas `⚠ confirmar`. Nunca comece a implementar; o `aplicar` exige um novo pedido explícito. O agente `planejador` pode fazer os passos 2 a 8 só lendo.

## Regras

### Design
1. Escreva o `design.md` só quando algo se aplica: mudança transversal (vários serviços ou módulos) ou padrão arquitetural novo; dependência externa nova; mudança no modelo de dados; complexidade de segurança, desempenho ou migração; ambiguidade que se beneficia de decisões técnicas antes de codar. Senão pule e escreva no `impact.md` que foi dispensado e por quê.
2. Contexto traz só o estado atual e as restrições necessárias para explicar a abordagem e aponta para o `proposal.md` para a motivação; Objetivos / Não-objetivos acrescentam limites de design, nunca repetem a proposta.
3. Toda Decisão declara a escolha, o porquê e as alternativas consideradas. Decisões tomadas durante a mudança são registradas aqui e viram registros MADR em `docs/decisoes/` no arquivamento; use `decidir` para as difíceis.
4. Riscos usam a forma `[risco] → mitigação`. Plano de migração cobre ordem de implantação, reversão e preenchimento de dados, ou diz "não se aplica".
5. Perguntas em aberto trazem só o que pode ser respondido depois sem mudar specs, abordagem ou tarefas; o resto se pergunta agora.
6. Seja curto: foque em arquitetura e abordagem, nunca implementação linha a linha; ligue specs e impacto em vez de repeti-los.

### Tarefas
7. Formato exato: `# Tarefas`, depois `## N. <grupo>`, depois `- [ ] N.M <tarefa> — verificação: <como> (skill: <nome>)`. Só linhas com caixa de seleção são acompanhadas: `- [x]` ou `- [X]` é feita; qualquer outro marcador conta como não feita; linha sem caixa não é acompanhada.
8. Tarefas pequenas (uma sessão, cerca de 1 a 5 arquivos); "e" no título significa duas tarefas. Ordene por dependência e corte fatias verticais; uma quebra "todos os modelos, depois todos os serviços, depois toda a UI" é rejeitada.
9. Toda tarefa diz como verificá-la (teste, comando, comportamento observável ou artefato entregue) na própria linha; uma tarefa de verificação separada existe só para integração mais ampla que cruza várias tarefas.
10. Todo grupo entrega seus próprios testes e sua própria documentação (as linhas de docs da seção 7 do `impact.md` que pertencem ao trabalho dele); um grupo sem nenhum dos dois (andaime, instalação de dependência) não leva nenhum. Não existe grupo final de "testes e docs"; um último grupo serve só a checagens de integração.
11. Testes vêm primeiro dentro de cada fatia (teste falhando, depois implementação) salvo se as specs disserem o contrário; use `tdd`.
12. Ponha trabalho arriscado ou desconhecido cedo (spikes, integrações externas, migrações) e acrescente um ponto de controle após cada fatia.
13. Uma mudança mecânica ampla (renomear coluna, mudar o tipo de um símbolo compartilhado) é sequenciada como expandir, migrar em lotes, contrair.
14. Tarefa que toca produção, dinheiro, documentos legais ou exclusão de dados leva `⚠ confirmar` e precisa de um sim do usuário antes de o `aplicar` executá-la; mudanças de banco são tarefas próprias com dona `migracoes-banco`.
15. "Depois de aplicar" são marcadores simples (não acompanhados) com arquivamento, sincronização de docs da seção 7 do `impact.md`, notas de versão e implantação: `arquivar`, `documentar`, `notas-cliente`, `lancar`.
16. Nunca edite a proposta nem as specs delta daqui; se estiverem erradas, diga o que precisa mudar e volte ao `especificar`. Nunca sobrescreva um `design.md` ou `tasks.md` pronto que o usuário não pediu para refazer: atualize no lugar e mantenha as caixas marcadas.

### Skills donas
17. Toda tarefa nomeia a skill do forja cujas regras a governam, para o `aplicar` carregá-la antes de editar. Use esta tabela; escolha a mais específica:

| Tipo de tarefa | `(skill: ...)` |
| --- | --- |
| Tabela, coluna, índice, restrição, schema do Prisma | `modelar-banco` |
| Migração ou preenchimento em dados reais | `migracoes-banco` (mais `migracao-dados` para importações) |
| Isolamento entre clínicas, escopo por clínica | `multi-tenant` |
| Endpoint, contrato, versionamento, erros | `api-design` |
| Login, sessões, papéis, permissões | `auth` |
| Revisão de autorização, segredos, validação de entrada, endurecimento | `seguranca` (segredos: `segredos-config`) |
| Dados de paciente, consentimento, retenção | `lgpd` (log de auditoria: `trilha-auditoria`) |
| Filas, jobs agendados, novas tentativas | `jobs-filas` |
| Webhooks e integrações de terceiros | `integracoes-webhooks` |
| Upload e armazenamento de arquivos | `upload-arquivos` |
| E-mail, WhatsApp, notificações push | `emails`, `whatsapp`, `notificacoes` |
| Pagamentos, notas fiscais | `pagamentos-brasil` ou `pagamentos-polar`, `nota-fiscal` |
| Telas, componentes, acessibilidade | `design-ui`, `shadcn`, `react-boas-praticas` |
| Feature flag, liberação gradual | `feature-flags` |
| Testes escritos antes ou junto do código | `tdd` (verificações no navegador: `testar-webapp`, carga: `testes-carga`) |
| Trabalho de desempenho | `performance` |
| Contêineres, CI, infraestrutura | `containers-ambientes`, `infra-como-codigo` |
| Métricas, logs, alertas | `observabilidade` |
| Documentos do manual do sistema | `documentar` |
| Notas para o cliente | `notas-cliente` |
| Lançamento, deploy, reversão | `lancar` |
| Atualização de dependências | `atualizar-dependencias` |
| Git e branches | `git-seguro` |
| Qualquer outra coisa | `(skill: nenhuma)` e diga por quê |

### Cobertura
18. Toda linha do `impact.md` nas seções 1 (onde), 2 (impactado), 4 (dados), 5 (segurança), 6 (testes), 7 (docs) e 8 (implantação), e toda linha "Tarefas a incluir" dos setores, é rastreada até uma tarefa ou até uma decisão explícita (uma linha em "Decisões" do `design.md` ou em "Decisões em aberto" do `impact.md` dizendo que foi adiada ou recusada, com o motivo). Mostre o rastreamento como uma tabela curta no resumo, não no `tasks.md`.
19. Todo cenário das specs delta aparece na verificação de alguma tarefa; cenários sem tarefa são reportados como lacunas.
20. Use versões e fatos exatos dos arquivos do projeto e da documentação oficial; marque fatos não verificados como perguntas em aberto. Não planeje além das specs (pense como o `enxuto`); não crie issues nem branches em massa aqui.

## Exemplo (saída)
```text
Usando a mudança: add-agendamento-online (rigor: padrao)
design.md: necessário (muda o modelo de dados). tasks.md: 3 grupos, 9 tarefas, 1 ⚠ confirmar.
Cobertura: 8/8 linhas do impact.md com tarefa ou decisão; 6/6 cenários verificados.
```
```markdown
# Tarefas

## 1. Modelo de dados
- [ ] 1.1 Adicionar a tabela `consulta` com `clinic_id` e a migração — verificação: migração aplica em banco vazio e o teste de isolamento por clínica passa (skill: modelar-banco)
- [ ] 1.2 Aplicar a migração no banco de produção — verificação: `prisma migrate status` limpo ⚠ confirmar (skill: migracoes-banco)

## 2. Marcação pelo paciente
- [ ] 2.1 Teste falhando "horário ocupado não aparece" e a lógica que o satisfaz — verificação: `npm test -- agenda` passa (skill: tdd)
- [ ] 2.2 Documentar o endpoint `POST /consultas` em `docs/api/consultas.md` — verificação: o exemplo do doc roda como escrito (skill: api-design)

## Depois de aplicar
- Arquivar a mudança e sincronizar `docs/api/` e `docs/decisoes/` (arquivar).
```

## Antipadrões
- Um design que repete a proposta com palavras de tecnologia.
- Tarefas por camada que só podem ser demonstradas na última.
- Tarefas como "implementar backend" sem arquivos, verificação nem skill dona.
- Um grupo final "testes e documentação" que junta o que os grupos anteriores deviam.
- Escrever `design.md` para uma correção de texto, ou pulá-lo numa mudança de modelo de dados.
- Ignorar uma linha do `impact.md` porque é inconveniente: acrescente tarefa ou registre a decisão.
- Marcar `- [x]` antes de a verificação rodar.
- Planejar sem ler o código existente e propor uma arquitetura paralela.
- Aprovar um plano enorme sem segunda opinião.
- Corrigir o plano em silêncio quando o problema era a spec.

## Encaminhamentos
- `especificar` — dono da proposta e das specs delta; recebe as lacunas de requisito achadas na checagem de cobertura.
- `impacto` — produz o `impact.md`, cujas linhas esta skill precisa cobrir.
- `decidir` — escolhas difíceis; o resultado vai para "Decisões" do `design.md`.
- `modelar-banco`, `api-design`, `migracoes-banco`, `multi-tenant` e as outras donas da tabela — as regras delas governam as tarefas.
- `estimar` — transforma a lista de tarefas em estimativa.
- `aplicar` — executa o `tasks.md` e atualiza as caixas.
- `arquivar` — transforma "Decisões" em registros MADR e sincroniza docs depois da mudança.
- `virar-issues` — publica grupos como issues do GitHub após confirmação do usuário.
- `mudanca` — status da mudança (estado dos artefatos, progresso das tarefas).
- Agente `planejador` — rascunho somente leitura de `design.md` e `tasks.md`; `mentor` — segunda opinião em planos grandes.

## Fontes
- OpenSpec (MIT, Fission AI): instruções de design e tasks em `schemas/spec-driven/schema.yaml` (quando o design é exigido, seções, formato de caixa de seleção e o que conta como feito, verificação por tarefa, grupos entregam seus testes e docs, seção de acompanhamento) e `schemas/spec-driven/templates/`. Palavras próprias; o forja não usa a CLI do OpenSpec.
- [Fission-AI/OpenSpec](https://github.com/Fission-AI/OpenSpec) (MIT) — projeto de origem.
- [github/spec-kit](https://github.com/github/spec-kit) (MIT) — ideia do portão da constituição, pesquisa antes do design, análise entre artefatos.
- [obra/superpowers: writing-plans](https://github.com/obra/superpowers) (MIT) — planos para quem não viu o código, passos pequenos com arquivos e testes exatos.
- [addyosmani/agent-skills: planning-and-task-breakdown](https://github.com/addyosmani/agent-skills) (MIT) — grafo de dependências, fatiamento vertical, tamanho de tarefa, pontos de controle.
- [mattpocock/skills: to-tickets](https://github.com/mattpocock/skills) (MIT) — fatias traçadoras e a sequência expandir-migrar-contrair para refatorações amplas.

---

# Referências (modelos)

## Modelo: design.md

Escrito em `forja/changes/<nome>/design.md`, no idioma do `forja/config.yaml`. Só quando um gatilho de design se aplica (veja as regras de Design no `SKILL.md`) ou o rigor é `completo`. Como, nunca por quê nem o quê: aponte para `proposal.md` e as specs em vez de repeti-los. Apague seções não usadas; nenhum `<!-- TODO` sobrando.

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

Regras:
- Decisões tomadas com a mudança em andamento (também durante o `aplicar`) são acrescentadas em "Decisões" com a data; o `arquivar` transforma cada uma num registro MADR 4.0.0 (`docs/decisoes/NNNN-titulo.md`).
- Uma pergunta que mudaria as specs, a abordagem ou as tarefas não é pergunta em aberto: pergunte ao usuário agora.
- Confira cada decisão contra `rules.design` no `forja/config.yaml`.

Exemplo (clínica):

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

## Modelo: tasks.md

Escrito em `forja/changes/<nome>/tasks.md`, no idioma do `forja/config.yaml`. O `aplicar` lê as caixas de seleção para acompanhar o progresso e carrega a `(skill: ...)` de cada tarefa antes de editar.

````markdown
# Tarefas

## 1. <grupo>
- [ ] 1.1 <tarefa pequena, uma sessão> — verificação: <teste, comando ou comportamento observável> (skill: <nome-da-skill-dona>)
- [ ] 1.2 <tarefa de risco> — verificação: <...> ⚠ confirmar (skill: <nome>)

## 2. <grupo>
- [ ] 2.1 ...

## Depois de aplicar
- Arquivar a mudança e sincronizar specs e documentação (arquivar).
- <notas ao cliente, lançamento, reversão: notas-cliente, lancar>
````

Regras:
- Só linhas com caixa de seleção são acompanhadas. Feita: `- [x]` ou `- [X]`. `- [~]`, `- [-]`, `- []` e marcadores simples não são feitas. Nunca marque uma caixa antes de a verificação rodar com a saída mostrada.
- Grupos numerados e ordenados por dependência; tarefas numeradas `N.M` e dimensionadas para uma sessão.
- Toda tarefa tem `verificação:` na mesma linha e `(skill: <nome>)`; a skill é a que governa o trabalho (tabela de donas no `SKILL.md`).
- `⚠ confirmar` marca tudo que toca produção, dinheiro, documentos legais ou exclusão de dados; o `aplicar` para e espera um sim.
- Cada grupo entrega seus próprios testes e docs: sem grupo final de "testes e documentação". Um grupo final pode ter só checagens de integração.
- Tarefas que dependem de uma pergunta não resolvida do `design.md` não são escritas até o usuário responder.
- Atualize no lugar durante a aplicação: acrescente tarefas quando o plano estava errado, nunca apague uma tarefa marcada; reordene só as não marcadas.

Exemplo (clínica, resumido): veja a seção Exemplo do `SKILL.md`.
