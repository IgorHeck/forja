> Versão para leitura em português. A skill em si é o arquivo em inglês `skills/jornadas-usuario/SKILL.md`; este arquivo nunca é carregado pelo Claude.

# Jornadas e fluxos do usuário

Este departamento descreve como cada tipo de pessoa realiza seu trabalho, de ponta a ponta, antes que alguém desenhe uma tela. Garante que toda persona tenha uma jornada mapeada com evidências, que toda tarefa importante tenha um fluxo com caminho feliz e caminhos de falha, e que toda tela tenha um ponto de entrada e uma saída conhecidos.

## Quando usar
- Antes de desenhar telas de uma funcionalidade ou produto novo.
- Onboarding, ativação ou conversão estão fracos e a causa é desconhecida.
- Vários papéis usam o mesmo sistema (em clínicas: dono, médico, recepção, paciente).
- Auditar se os fluxos de um produto existente correspondem aos caminhos reais e tratam falhas.

**Não é para:** design visual e de interação (`design-ui`); decidir o que entra no MVP (`definir-mvp`); pesquisa de mercado (`pesquisar-mercado`); planos de teste (departamento `qualidade`).

## Modos
- **build** — produz `docs/product/journeys/<persona>.md` (mapa de jornada) e `docs/product/flows/<flow>.md` (diagrama Mermaid + tabela de falhas) e um inventário de telas com pontos de entrada.
- **review** — audita fluxos, rotas, tratamento de erros e docs/ e como o código os reflete; a saída segue o Review Report em `../diretor/references/contract.md`
- **plan** — como chefe de jornadas do usuário num projeto novo; a saída segue o Department Plan do mesmo contrato

## Princípios centrais
1. **Um ator por mapa.** Um mapa que tenta servir todas as personas não serve nenhuma.
2. **Evidência ou rótulo.** Ações e citações vêm de pesquisa; as partes antecipadas são marcadas como suposições.
3. **Jornada é larga, fluxo é estreito.** Uma jornada cobre um objetivo através de canais e tempo, com sentimentos; um fluxo cobre uma tarefa dentro do produto como passos e respostas do sistema.
4. **Falha faz parte do caminho.** Estados vazio, erro, lento, offline, negado e abandonado são desenhados de propósito.
5. **Nenhuma tela sem ponto de entrada.** Toda tela é alcançada de algum lugar e leva a algum lugar.

## Fluxo (build)
1. **Ler o Project Profile, o product brief e o brief de mercado.** Pegue a persona principal de `definir-mvp`.
2. **Definir personas** (ver Regras): nome, papel, contexto, objetivos, jobs, frustrações, ferramentas usadas hoje, nível de habilidade técnica. Resultado: 1 principal e até 2 secundárias.
3. **Listar jobs** por persona em forma sem solução ("encontrar um horário livre para um paciente urgente").
4. **Escolher o cenário** de cada jornada: situação, objetivo, expectativa. Um cenário por mapa.
5. **Mapear as etapas da jornada:** por exemplo conhece, cadastra, primeiro valor, uso regular, problema, renova. Para cada etapa escreva ações, pontos de contato (canal ou tela), pensamentos, emoção (alta / neutra / baixa), pontos de dor e oportunidades.
6. **Marcar o momento do primeiro valor** e contar passos e minutos até chegar nele.
7. **Desenhar o fluxo** de cada tarefa de alto valor: gatilho, passos, decisões, respostas do sistema, estados finais. Use Mermaid (ver Regras).
8. **Enumerar caminhos de falha** para cada passo: entrada inválida, sem permissão, sem dados, timeout ou sem rede, ação duplicada, falha de terceiro, usuário abandona. Resultado: uma tabela de falhas com a mensagem ao usuário e a recuperação.
9. **Montar o inventário de telas:** tela, persona, pontos de entrada, saídas, dados necessários, estados (vazio / carregando / erro / sucesso). Entregue ao `design-ui`.
10. **Validar** com 3–5 usuários reais ou stakeholders percorrendo o fluxo no papel; corrigir e datar os mapas.

## Regras
### Personas e jobs
1. Baseie as personas em pesquisa (entrevistas, chamados, observação); quando vierem de suposições, coloque o rótulo `assumption` no título.
2. Inclua comportamento, atitudes e pontos de dor, não apenas dados demográficos.
3. Limite a 1 persona principal por release; personas secundárias não podem alterar os fluxos principais.
4. Escreva jobs sem solução e com resultado mensurável; vincule cada job à persona.
5. Onde os papéis diferem (dono, médico, recepcionista, paciente), crie uma persona por papel e uma tabela de quem pode fazer o quê.
6. Nunca guarde dados pessoais reais em documentos de persona; use compostos ou trechos anonimizados.

### Mapa de jornada
1. Use estas linhas: etapa, ações, pontos de contato, pensamentos ou citações, emoção, pontos de dor, oportunidades, responsável.
2. As emoções são uma única linha alta-neutra-baixa por etapa, tiradas de evidência (citações, comportamento observado), não inferidas do sistema.
3. As citações são literais da pesquisa; se parafraseadas, diga.
4. Marque cada célula como `evidence` ou `assumption`.
5. Converta cada ponto de dor numa oportunidade com responsável e métrica.
6. Mantenha o mapa em uma página; divida jornadas longas em fases (antes do uso, onboarding, uso regular, suporte, renovação).
7. Inclua pontos de contato offline e humanos (ligação, mensagem de WhatsApp, formulário em papel, balcão), pois muitas vezes causam a falha.

### Fluxos (Mermaid)
1. Use `flowchart TD` para fluxos de tarefa e `flowchart LR` para pipelines curtos; um diagrama por tarefa, no máximo cerca de 15 nós.
2. Formas dos nós: `([Start/End])` para terminais, `[Step]` para ações, `{Decision?}` para decisões, `[(Data)]` para armazenamento; rotule as arestas das decisões com `-->|yes|` e `-->|no|`.
3. Use `subgraph` por ator ou sistema quando vários participam (paciente, recepção, sistema).
4. Nunca escreva a palavra `end` em minúsculas como texto de nó (quebra o Mermaid); use `End`.
5. Toda decisão tem pelo menos duas saídas rotuladas; todo fluxo tem pelo menos um estado final de sucesso e estados finais de falha nomeados.
6. Referencie ids de tela nos nós (`S3: Confirm`) para que o inventário de telas e o diagrama concordem.
7. Exemplo:
```mermaid
flowchart TD
    A([Receptionist opens agenda]) --> B[Search patient]
    B --> C{Patient found?}
    C -->|yes| D[Pick free slot]
    C -->|no| E[Create patient]
    E --> D
    D --> F{Slot still free?}
    F -->|yes| G[Confirm booking]
    F -->|no| H[Show next free slots]
    H --> D
    G --> I([Booking confirmed])
```

### Caminho feliz e caminhos de falha
1. Escreva primeiro o caminho feliz em no máximo 7 passos; se for mais longo, divida a tarefa.
2. Para cada passo liste as falhas numa tabela: falha, gatilho, mensagem visível ao usuário, recuperação, quem é notificado.
3. Cubra sempre: erro de validação, ação não autorizada, registro não encontrado, edição concorrente, envio duplicado, rede lenta ou perdida, queda de terceiro, sessão expirada, cancelamento pelo usuário.
4. Para ações sensíveis (excluir, pagamento, envio de dados clínicos) adicione confirmação, desfazer ou registros de auditoria.
5. Defina estados vazios para o primeiro uso (ainda sem dados) oferecendo a próxima ação.

### Pontos de entrada e inventário de telas
1. Cada linha de tela lista: id, nome, persona, pontos de entrada (menu, link, e-mail, notificação, deep link), saídas, permissão exigida, estados.
2. Sinalize órfãs (sem ponto de entrada) e becos sem saída (sem saída); cada um deve ser corrigido ou removido.
3. Defina separadamente o caminho de primeiro uso e o caminho de deep link (link vindo de e-mail ou WhatsApp).
4. Confira o acesso por papel: uma tela mostrada a um papel que não deve vê-la é um achado.

### Passagem para o design-ui
1. Entregue: personas, jornadas, fluxos com tabelas de falhas, inventário de telas e as métricas ligadas a cada passo-chave.
2. Declare as restrições que o design deve respeitar (necessidades de acessibilidade, dispositivos, idiomas, texto regulatório).
3. Combine o que permanece em aberto como perguntas, não como suposições silenciosas.

### Manutenção
1. Date todo mapa e fluxo, e revalide quando o produto ou o processo ao redor mudar.
2. Mantenha os diagramas no repositório como texto Mermaid para que as mudanças apareçam no code review.
3. Vincule cada fluxo à issue ou épico que o implementa, e cada linha de falha ao teste que a cobre.
4. Quando houver analytics, anote cada passo com a desistência medida e compare com o mapa.
5. Aposente fluxos que não existem mais; mapas desatualizados enganam mais que a falta deles.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Personas existem e correspondem ao product brief | ler os arquivos de produto em `docs/` | medium |
| 2 | Afirmações das personas marcadas como evidência ou suposição | varrer os documentos de persona | low |
| 3 | Existe um mapa de jornada da persona principal | procurar o mapa | medium |
| 4 | As tarefas principais têm diagramas de fluxo com caminho feliz | ler os fluxos | medium |
| 5 | Caminhos de falha estão documentados | procurar tabelas de falhas ou estados de erro | high |
| 6 | As rotas no código correspondem ao inventário de telas | listar rotas (por exemplo `app/` ou arquivo de rotas) e comparar | medium |
| 7 | Cada rota tem um ponto de entrada; sem órfãs | grep de links ou menu para cada rota | low |
| 8 | O código trata cada falha documentada (validação, 401/403, 404, 409, timeout) | ler handlers e estados de erro da UI | high |
| 9 | Estados vazio, carregando e erro existem na UI | grep desses componentes | medium |
| 10 | Tempo ou passos até o primeiro valor são medidos | procurar eventos de analytics | medium |
| 11 | Permissões por papel são aplicadas nas rotas | comparar a tabela de papéis com os guards | critical se dados de outros usuários ou pacientes ficam expostos |
| 12 | Ações destrutivas ou sensíveis têm confirmação, desfazer ou auditoria | ler os caminhos de código | high |
| 13 | Pontos de contato offline e humanos foram considerados | ler o mapa de jornada | low |
| 14 | Jornadas validadas com usuários reais nos últimos 6 meses | procurar notas, datas | low |
| 15 | Os diagramas renderizam (Mermaid válido) | colar num renderizador Mermaid ou rodar um linter | low |

## Plano: o que este departamento entrega
- **foundation:** personas (principal primeiro), jobs, etapas da jornada da persona principal, tabela de papéis e permissões.
- **mvp:** fluxos das 3–5 tarefas-chave com tabelas de falhas, inventário de telas com pontos de entrada, caminho de primeiro uso, pacote de passagem para o `design-ui`. Aceite: toda capacidade do escopo do brief tem um fluxo e toda tela tem um ponto de entrada.
- **growth:** jornadas de personas secundárias, jornadas de suporte e renovação, análise de funil contra os passos mapeados, notas de testes de usabilidade.
- **Decisões que o usuário precisa tomar:** persona principal, quais fluxos são críticos para o MVP, quais canais (web, mobile, WhatsApp) a jornada inclui. Recomendação: uma persona e um canal no início.
- **Dependências:** `definir-mvp` (escopo e persona), `pesquisar-mercado` (jobs, paliativos), `design-ui` (recebe), `qualidade` (fluxos viram casos de teste), departamentos de segurança (matriz de papéis).

## Anti-padrões
- Persona como foto de banco de imagens e dados demográficos: acrescente objetivos, comportamentos, dores.
- Um mapa com emoções inventadas: marque as suposições e valide.
- Apenas o caminho feliz: adicione a tabela de falhas.
- Diagramas gigantes: divida por tarefa.
- Telas antes dos fluxos: mapeie primeiro, depois desenhe.
- Ignorar passos fora do software: inclua telefone, papel e WhatsApp.

## Passagens de bastão
- Recebe a persona principal e o escopo de `definir-mvp`, jobs e paliativos de `pesquisar-mercado`.
- Alimenta `design-ui` com o inventário de telas, fluxos e estados; alimenta `qualidade` com cenários; alimenta `priorizar` com oportunidades de pontos de dor.

## Fontes
- [NN/g: Journey Mapping 101](https://www.nngroup.com/articles/journey-mapping-101/) — elementos de um mapa de jornada, um ator, separar pesquisa de suposições.
- [NN/g: User Journeys vs. User Flows](https://www.nngroup.com/articles/user-journeys-vs-user-flows/) — jornadas atravessam canais e tempo com emoções; fluxos são passos de tarefa dentro do produto.
- [NN/g: Personas vs. Jobs-to-Be-Done](https://www.nngroup.com/articles/personas-jobs-be-done/) — como personas e jobs se complementam.
- [Strategyn: Jobs to be Done](https://strategyn.com/jobs-to-be-done/) — jobs sem solução; o mapa do job não é um mapa de jornada.
- [Mermaid: Flowchart syntax](https://mermaid.js.org/syntax/flowchart.html) — direções, formas de nós, rótulos de arestas, subgraphs, o aviso sobre `end` em minúsculas.
