> Versão para leitura em português. A skill em si é o arquivo em inglês `skills/estimar/SKILL.md`; este arquivo nunca é carregado pelo Claude.

# Estimativa

Este departamento produz estimativas honestas sobre a incerteza: faixas com confiança declarada, construídas a partir de tarefas decompostas e de dados passados, com buffers explícitos e um ciclo que compara estimativas com o realizado. Garante que nenhum compromisso seja assumido a partir de um número único ou de um melhor caso não examinado.

## Quando usar
- Alguém pergunta quanto tempo ou quanto custa uma tarefa, funcionalidade ou marco.
- Um prazo, preço ou contrato depende de uma estimativa.
- O backlog precisa de valores de esforço para `priorizar`.
- Auditar um plano existente: as estimativas são faixas, decompostas e comparadas com o realizado?

**Não é para:** decidir o que construir (`definir-mvp`), ordenar (`priorizar`), estimar custo de infraestrutura (departamento `infra-operacao`).

## Modos
- **build** — produz `docs/product/estimates.md`: tabela de tarefas com faixas, suposições, buffer, previsão de marcos e o registro de realizado vs estimado.
- **review** — audita estimativas, roadmap, issues e docs/ e como o histórico do código as reflete; a saída segue o Review Report em `../diretor/references/contract.md`
- **plan** — como chefe de estimativa num projeto novo; a saída segue o Department Plan do mesmo contrato

## Princípios centrais
1. **Estimativa é uma faixa com probabilidade, meta é um compromisso.** Nunca apresente uma meta como estimativa.
2. **A incerteza é maior no início.** Estimativas iniciais podem errar por um fator de cerca de 4 para cima ou para baixo (cone da incerteza); a faixa só estreita removendo incógnitas, não com o passar do tempo.
3. **Pessoas são otimistas.** Corrija a visão de dentro com a visão de fora: quanto tempo trabalhos parecidos realmente levaram?
4. **Menor é mais preciso.** Trabalho abaixo de um dia é fácil de enxergar; trabalho acima de uma semana esconde surpresas.
5. **Estimar se aprende.** Sem registrar o realizado, a próxima estimativa não fica melhor.

## Fluxo (build)
1. **Esclarecer o que está sendo estimado:** escopo, definição de pronto, quem trabalha nisso, o que está excluído. Resultado: uma declaração de escopo de um parágrafo.
2. **Decompor** numa estrutura analítica até que cada folha tenha menos de 1 dia (alvo 2–8 horas); inclua testes, revisão, deploy, migração, documentação e retrabalho. Resultado: uma lista de tarefas.
3. **Identificar incógnitas** e converter cada uma num spike com limite de tempo (por exemplo 1 dia) antes de estimar o trabalho dependente.
4. **Dimensionar de forma relativa primeiro:** compare cada tarefa com uma tarefa de referência de duração conhecida; atribua tamanhos em camisetas ou pontos (1, 2, 3, 5, 8). Resultado: tamanhos e a referência.
5. **Dar três pontos por tarefa** (melhor a, mais provável m, pior b) onde a incerteza não é trivial; calcule o esperado `(a + 4m + b) / 6` e a dispersão `(b - a) / 6`.
6. **Consolidar** os valores esperados por soma e combinar as dispersões como raiz da soma dos quadrados (só para tarefas independentes); nunca some os piores casos.
7. **Comparar com uma classe de referência:** puxe durações reais de projetos ou tarefas passados parecidos (histórico próprio primeiro) e confira se a previsão cai dentro dessa distribuição.
8. **Adicionar buffers explícitos** (ver Regras) e informar uma faixa com nível de confiança (por exemplo "6–9 semanas, 80% de confiança").
9. **Registrar suposições e exclusões** e para quem a estimativa é válida.
10. **Acompanhar o realizado** por tarefa; após cada marco calcule a razão realizado / estimado e ajuste as próximas previsões.

## Regras
### Forma da estimativa
1. Sempre dê uma faixa com nível de confiança (por exemplo P50 e P80), nunca um número único; se pedirem um número, dê o P80 e a faixa.
2. Estime esforço (pessoas-dia) e tempo de calendário separadamente; converta com fator de foco (padrão da casa de 0,6–0,7 dia produtivo por dia de calendário para um time pequeno) e disponibilidade.
3. Declare suposições, exclusões e a data da estimativa; ela expira quando o escopo ou o time mudam.
4. Use uma palavra distinta para cada conceito: estimativa (previsão), meta (desejado), compromisso (prometido) e previsão atualizada (forecast).
5. Nunca negocie a estimativa; negocie escopo, data ou recursos.

### Decomposição
1. Quebre até que toda tarefa tenha menos de 1 dia; qualquer tarefa acima de 3 dias é um cheiro no plano e deve ser dividida ou virar um spike.
2. Inclua o trabalho invisível: testes, code review, CI, migrações, carga de dados iniciais, documentação, acessibilidade, correções de segurança, deploy, suporte após o release.
3. Divida por fatias verticais (capacidade visível ao usuário) e não por camadas.
4. Adicione uma tarefa para cada dependência externa (acesso do fornecedor, aprovação, certificado, homologação) com duração e tempo de espera próprios.
5. Para integrações com terceiros (portais governamentais, operadoras, APIs fiscais), dobre o valor mais provável no primeiro contato e adicione um spike; o comportamento desconhecido domina.

### Dimensionamento relativo
1. Escolha uma tarefa de referência para cada tamanho e mantenha-a no documento; compare, não chute horas.
2. Use uma escala esparsa (1, 2, 3, 5, 8, 13); qualquer coisa maior que 8 é dividida.
3. Dimensione em grupo com primeiros votos independentes (estilo planning poker) e discuta só os pontos fora da curva.
4. Converta pontos em tempo apenas com velocidade medida de pelo menos 3 ciclos concluídos; nunca a partir de uma tabela.
5. Não compare velocidade entre times.

### Três pontos e PERT
1. Use `E = (a + 4m + b) / 6` e `SD = (b - a) / 6`; o resultado não é melhor que os três insumos.
2. Faça de a o melhor caso realista e de b o caso em que duas coisas razoáveis dão errado, não um desastre extremo.
3. Se b / a for maior que 4, não estime; reduza as incógnitas primeiro.
4. Para marcos, some os valores esperados e combine os desvios-padrão por raiz da soma dos quadrados; isso supõe tarefas independentes e sem viés e só funciona bem com cerca de 20–30 tarefas, então para planos pequenos informe a faixa simples das somas com um aviso.
5. Expresse a faixa final como `E ± 1,28 SD` para aproximadamente P80 em planos bem-comportados, e mantenha a conta na planilha.

### Previsão por classe de referência
1. Escolha uma classe de trabalhos passados parecidos (mesma stack, mesmo domínio, mesmo time); documente por que são parecidos.
2. Pegue a distribuição das razões realizado / estimado e aplique as razões P50 e P80 à nova estimativa.
3. Sem histórico, use uma regra de bolso pública e marque como `weak`; comece a registrar imediatamente.
4. Se as visões de dentro e de fora divergirem em mais de 30%, acredite na visão de fora e investigue a diferença.

### Buffers
1. Adicione o buffer de forma explícita e visível como uma linha própria, não escondido nas tarefas.
2. Buffer de projeto padrão da casa: 20–30% para trabalho familiar, 50% para domínios novos e 100% para a primeira integração com um sistema externo desconhecido; substitua o padrão por estouros medidos quando tiver 3 ou mais marcos concluídos.
3. Coloque o buffer no fim do marco (compartilhado), não em cada tarefa.
4. Acompanhe o consumo do buffer; buffer com mais da metade gasta antes da metade do caminho é sinal para cortar escopo ou refazer a previsão.
5. Nunca deixe o buffer ser realocado para escopo em silêncio.

### Acompanhamento de estimado vs realizado
1. Registre por tarefa: faixa estimada, tempo real, motivo da diferença (incógnita, crescimento de escopo, interrupção, retrabalho).
2. Calcule após cada marco: mediana e P80 de realizado / estimado, e a parcela de tarefas dentro da faixa (meta de 80% para uma faixa P80).
3. Refaça a previsão a cada marco e sempre que o escopo mudar; informe a faixa de datas e a tendência.
4. Revise os erros sem culpa; converta as causas em itens de checklist para a próxima decomposição.
5. Mantenha o registro no repositório ou no gerenciador, uma única fonte.

### Comunicando estimativas
1. Comece pela faixa e pela confiança ("6–9 semanas, 80%"), depois as principais suposições, depois os três maiores riscos.
2. Mostre os fatores de incerteza (spikes pendentes, acesso do fornecedor, regras pouco claras) para que o leitor saiba o que estreita a faixa.
3. Ofereça opções de escopo para a mesma data ("tirar X para terminar até Y") em vez de apenas uma data mais tarde.
4. Reemita a estimativa por escrito sempre que escopo, time ou suposições mudarem, e guarde as versões antigas.
5. Os números marcados como padrões da casa nesta skill (fator de foco, percentuais de buffer, 1,28 SD) são pontos de partida; substitua-os por seus próprios dados medidos.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Estimativas são faixas, não números únicos | ler as estimativas do plano ou das issues | medium |
| 2 | O nível de confiança está declarado | procurar P50/P80 ou equivalente | medium |
| 3 | O trabalho está decomposto em menos de 1 dia por folha | contar tarefas acima de 3 dias | medium |
| 4 | Testes, revisão, deploy e migração estão incluídos | procurá-los na lista de tarefas | high |
| 5 | Incógnitas têm um spike antes das estimativas dependentes | procurar spikes ou tarefas de pesquisa | medium |
| 6 | Suposições e exclusões estão escritas | ler o cabeçalho do documento de estimativa | medium |
| 7 | Buffers são explícitos e dimensionados com motivos | achar a linha de buffer | medium |
| 8 | Dependências externas têm tarefas e tempos de espera próprios | procurar itens de fornecedor, aprovação, homologação | high |
| 9 | Existe histórico de realizado vs estimado | procurar um registro, campos no gerenciador, histórico do git | medium |
| 10 | As estimativas foram ajustadas pelas razões passadas | comparar a última previsão com o histórico | low |
| 11 | Metas não são apresentadas como estimativas | ler afirmações de contrato ou roadmap | high |
| 12 | Dependência de uma única pessoa (bus factor) está anotada no cronograma | checar as atribuições | medium |
| 13 | A data prometida a um cliente ou contrato cai dentro da faixa P80 | comparar a promessa com a previsão | critical se há multa contratual, caso contrário high |
| 14 | A estimativa está atual: atualizada no último marco ou mudança de escopo | checar datas | low |
| 15 | O histórico do código mostra crescimento de escopo não refletido nas estimativas | comparar o git log do marco com a lista original de tarefas | medium |

## Plano: o que este departamento entrega
- **foundation:** tarefas de referência, escala, fator de foco, modelo de estimativa, registro de acompanhamento.
- **mvp:** lista de tarefas decomposta do MVP com faixas, spikes para as principais incógnitas, buffer compartilhado, previsão de marcos como faixa de datas. Aceite: toda folha com menos de 1 dia e toda faixa com nível de confiança.
- **growth:** revisão mensal de estimado vs realizado, velocidade ou vazão de 3+ ciclos, buffers calibrados.
- **Decisões que o usuário precisa tomar:** nível de confiança para compromissos (recomendação: P80), política de buffer, se compromete datas ou faixas com clientes (recomendação: faixas no início).
- **Dependências:** `definir-mvp` (escopo e appetite), `priorizar` (consome esforço), `infra-operacao` e departamentos de integração (prazos externos).

## Anti-padrões
- Um número como promessa: dê uma faixa e a confiança.
- Estimar sem decompor: divida em tarefas de menos de 1 dia.
- Folgar cada tarefa em silêncio: use um buffer compartilhado e visível.
- Contar só tempo de codificação: inclua revisão, testes, deploy.
- Tratar story points como horas: calibre apenas pela velocidade.
- Estimar a mesma tarefa do zero toda vez: mantenha uma biblioteca de tarefas de referência.
- Nunca olhar para trás: registre o realizado a cada marco.
- Deixar uma pessoa otimista definir o número: colete estimativas independentes primeiro.
- Ancorar na meta de um stakeholder: estime primeiro, depois negocie o escopo.

## Passagens de bastão
- Recebe o realizado de `progresso-marcos` e `retrospectiva` para calibrar razões e buffers.
- Recebe escopo e appetite de `definir-mvp`; fornece esforço a `priorizar` e datas de marcos ao plano mestre do diretor.
- Recebe prazos externos dos departamentos de integração, segurança e conformidade.

## Fontes
- [Wikipedia: Three-point estimation](https://en.wikipedia.org/wiki/Three-point_estimation) — fórmulas do PERT, desvio-padrão, alternativa triangular, ressalvas sobre a distribuição e o número de tarefas.
- [Wikipedia: Cone of uncertainty](https://en.wikipedia.org/wiki/Cone_of_uncertainty) — estimativas iniciais erradas por 0,25x–4x, o estreitamento não é automático.
- [Wikipedia: Reference class forecasting](https://en.wikipedia.org/wiki/Reference_class_forecasting) — visão de dentro vs de fora, os três passos, método de Flyvbjerg.
- [Mountain Goat Software: Agile estimating and planning presentations](https://www.mountaingoatsoftware.com/uploads/presentations/Introduction-Agile-Estimating-Planning-XP-Oslo-2008.pdf) — só a ideia de estimativa relativa e linha de base compartilhada foi confirmada.
- [Basecamp Shape Up, cap. 3: Set boundaries](https://basecamp.com/shapeup/1.2-chapter-03) — estimativa vs appetite, tempo fixo e escopo variável, small batches.
