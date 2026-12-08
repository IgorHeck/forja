> Versão para leitura humana. A skill em si é o arquivo em inglês `skills/feedback-clientes/SKILL.md`; este arquivo não é carregado pelo Claude.

# Feedback de clientes

Este departamento transforma comentários espalhados de clínicas, recepcionistas, chats de suporte e ligações comerciais em um corpo de evidências único e pesquisável, que mostra o que os clientes precisam, quantos pedem, quanta receita está por trás de cada necessidade e o que respondemos a eles. Garante uma caixa de entrada única, um esquema de tags estável, demanda ligada aos itens do backlog e o ciclo fechado.

## Quando usar
- Começar um processo de feedback num produto novo ou quando chegam os primeiros clientes.
- O feedback vive no WhatsApp, e-mail, planilhas e na cabeça das pessoas.
- Preparar a revisão mensal ou trimestral de produto, ou escrever uma síntese.
- Decidir como contar a demanda por uma funcionalidade e quem avisar quando ela for entregue.
- Auditar se o roadmap reflete evidências e não o cliente que mais grita.

**Não é para:** ordenar e agendar o backlog (`priorizar`); dados de comportamento e funis (`analytics-produto`); a central de suporte em si, SLAs e triagem de bugs por severidade (the team's support and bug workflow); escrever o anúncio (`notas-cliente`); regras de dados pessoais para guardar mensagens (`lgpd`).

## Modos
- **build** — produz a caixa de entrada, a taxonomia, os modelos de registro, a convenção de vínculos, os modelos para fechar o ciclo e o documento de síntese mensal.
- **review** — audita o processo de feedback de um sistema existente; a saída segue o Review Report de `../diretor/references/contract.md`
- **plan** — como chefe de feedback de clientes num projeto novo; a saída segue o Department Plan do mesmo contrato

## Princípios centrais
1. **Uma caixa de entrada, vários canais.** Coletar é fácil; o valor vem de centralizar para que os padrões apareçam.
2. **Registre o problema, não só a solução proposta.** "Exportar para Excel" é solução; "o contador precisa dos totais do mês" é a necessidade.
3. **Demanda se conta em clientes e receita, não em mensagens.** Dez mensagens de uma clínica são uma voz.
4. **Evidência vale mais que volume de voz.** Compare com dados de uso e com o segmento-alvo antes de agir.
5. **Fechar o ciclo faz parte do trabalho.** Quem foi consultado e nunca recebeu resposta para de dar feedback.
6. **Feedback é dado pessoal.** Nomes, telefones e dados de pacientes não podem vazar para o backlog.

## Fluxo de trabalho (build)
1. **Mapeie canais e responsáveis** (regras 1-4): liste onde o feedback aparece hoje e quem deve levá-lo à caixa de entrada.
2. **Crie a caixa de entrada única** (regra 5): uma tabela no gerenciador de tarefas, Notion/Airtable/planilha ou ferramenta de feedback, com os campos da regra 6.
3. **Defina a taxonomia** (regras 7-12) e escreva um guia de uma página.
4. **Defina a rotina de entrada** (regras 13-16): quem faz a triagem, com que frequência, tempos-alvo de resposta.
5. **Vincule cada item** a uma conta de cliente e a um item do backlog (regras 17-22).
6. **Feche o ciclo** (regras 23-27) com modelos e um gatilho quando um item for entregue ou recusado.
7. **Faça a síntese mensal** (regras 28-32) e entregue os principais temas ao `priorizar`.
8. **Revise o processo** a cada trimestre: todos os canais alimentam a caixa de entrada? O backlog sem tag está abaixo de 10 %? As respostas saem no prazo?

## Regras

### Canais e entrada
1. Cubra pelo menos cinco canais: in-app (botão de feedback ou pesquisa curta em momentos-chave), conversas de suporte, ligações comerciais e de onboarding, entrevistas com clientes (pelo menos 4-6 por mês, com papéis diferentes) e fontes públicas/comportamentais (avaliações, grupos de WhatsApp, comunidade).
2. Atribua a cada canal um responsável que copie ou encaminhe os itens à caixa de entrada em até um dia útil (líder de suporte, líder comercial, produto).
3. Prefira perguntar no momento de uso: uma pergunta in-app depois de uma tarefa concluída (por exemplo após o primeiro agendamento) rende mais que uma pesquisa trimestral em massa; não pergunte ao mesmo usuário mais de uma vez a cada 30-60 dias.
4. Em entrevistas, pergunte sobre a última vez que a pessoa fez a tarefa e o que aconteceu; não pergunte "você usaria X?".
5. Use uma caixa de entrada como fonte da verdade. O que não está nela não conta; ferramentas específicas de canal podem continuar, mas alimentam a caixa por integração ou cópia diária.
6. Use um registro padrão: id, data, canal de origem, quem relatou (usuário interno), conta do cliente, papel do contato no cliente, citação literal (limpa de dados pessoais), necessidade interpretada, tipo, tags, área do produto, status, item de backlog vinculado, bug vinculado, severidade/urgência, receita na época (MRR da conta), segmento.

### Taxonomia e triagem
7. Classifique cada item por tipo: **bug** (o comportamento existente está errado), **pedido** (capacidade nova ou alterada), **dúvida** (o produto já faz; o usuário não sabia como), **elogio**, **reclamação** (preço, atendimento, processo). Dúvidas são lacunas de documentação ou onboarding; conte-as, elas apontam dívida de UX.
8. Encaminhe bugs ao rastreador de bugs imediatamente (com detalhes de reprodução), mantendo o registro de feedback vinculado; nunca deixe um bug esperar a revisão mensal.
9. Marque por área do produto (agenda, pacientes, cobrança, relatórios...), por tarefa ou necessidade, por papel do usuário (recepção, médico, dono) e por segmento do cliente (plano, porte da clínica, especialidade).
10. Mantenha a lista de tags pequena e controlada (menos de cerca de 40 tags), com definições; crie uma tag só depois de precisar dela três vezes e revise fusões a cada trimestre.
11. Registre urgência separada de importância: urgência (bloqueia o trabalho diário), impacto em receita ou retenção (risco de churn), aderência estratégica.
12. Mantenha o status "Indefinido" para itens que precisam de pergunta de acompanhamento; pergunte em até 2 dias úteis ou encerre.
13. Faça a triagem da caixa pelo menos duas vezes por semana no início, semanalmente depois; item triado tem tipo, tags, conta e próximo status.
14. Una duplicatas em um único registro de "necessidade" que guarda a lista de contas e citações vinculadas, em vez de copiar texto.
15. Confirme o recebimento ao relator em até 1 dia útil ("recebido, veja o que acontece agora").
16. Retire ou mascare dados de pacientes e detalhes de saúde das citações; peça ao relator para removê-los ou guarde apenas uma referência.

### Vínculos: demanda e receita
17. Vincule cada pedido a uma conta de cliente (não só a um contato) para que a demanda seja contada em contas distintas.
18. Vincule cada necessidade a um item do backlog (ou crie-o); o item do backlog guarda as contagens de demanda, nunca copie o texto entre sistemas.
19. Para cada item do backlog calcule: número de contas distintas, número de menções, MRR/ARR total dessas contas, parcela das contas do segmento que pedem, número de contas perdidas ou em risco que o citam e número de oportunidades de venda perdidas ou bloqueadas por ele.
20. Pondere receita e aderência ao segmento, mas mostre também as contagens brutas; uma conta grande é um sinal diferente de vinte pequenas.
21. Registre motivos de churn e cancelamento como feedback, com a conta anexada; são o feedback mais caro.
22. Marque pedidos de fora do segmento-alvo como tal; informam, mas não conduzem o roadmap.

### Fechar o ciclo
23. Envie um retorno pessoal a cada solicitante (não uma newsletter em massa) em três momentos: recebimento, decisão (planejado, agora não, recusado) e entrega.
24. Ao dizer não, dê o motivo em uma ou duas frases e uma alternativa, se houver; um "agora não" honesto é melhor que o silêncio.
25. Não prometa datas nem funcionalidades; diga "em análise" ou "planejado" até estar agendado numa versão.
26. Registre cada mensagem enviada no registro, para que os clientes não recebam respostas duplicadas ou conflitantes.
27. Quando um item for entregue, avise as contas vinculadas e anexe-o às notas de versão (`notas-cliente`); convide-as a testar e a dizer o que ainda falta.

### Viés e síntese
28. Combata o viés da voz mais alta: ordene por contas distintas e aderência ao segmento, pergunte diretamente às contas silenciosas (entrevistas proativas com contas que nunca escrevem) e cruze com dados de uso antes de agir.
29. Combata o viés de recência: revise o mês inteiro, não só a última semana; mantenha uma contagem móvel de 90 dias por necessidade.
30. Combata o viés comercial: registre quem relatou (vendas, suporte, cliente) e dê mais peso à evidência direta do cliente do que a relatos de segunda mão.
31. Produza uma síntese mensal (uma a duas páginas): 5 principais necessidades com contagens e MRR, novos temas emergentes, motivos de churn relevantes, dúvidas que revelam lacunas de documentação, estatísticas de fechamento de ciclo (itens respondidos no prazo, itens entregues com notificação) e decisões solicitadas. Entregue as principais necessidades ao `priorizar`.
32. Acompanhe métricas do processo: parcela de itens triados em até 5 dias úteis, parcela vinculada a uma conta e a um item de backlog (meta acima de 90 %), tempo mediano até a primeira resposta, parcela de itens entregues com notificação ao cliente (meta de 100 %).

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Existe uma caixa de entrada única alimentada por todos os canais | inspecionar a ferramenta; comparar com fontes de suporte/vendas | high |
| 2 | Cada canal tem um responsável nomeado | ler o documento do processo | medium |
| 3 | Os registros têm os campos padrão | abrir 10 registros aleatórios | medium |
| 4 | Os itens têm tipo (bug/pedido/dúvida/...) | contar itens sem tipo | medium |
| 5 | Bugs chegam ao rastreador com detalhes de reprodução | amostrar 10 itens do tipo bug | high |
| 6 | A lista de tags é controlada e documentada | exportar tags; procurar duplicadas e únicas | low |
| 7 | O backlog sem triagem é pequeno e itens antigos são encerrados | contar itens sem triagem há mais de 14 dias | medium |
| 8 | Pedidos estão vinculados a contas de clientes | percentual com conta | high |
| 9 | Pedidos estão vinculados a item de backlog com contagens de demanda | abrir 5 itens de backlog; checar contagens | high |
| 10 | A demanda é contada em contas distintas e receita | checar a fórmula | high |
| 11 | Motivos de churn são capturados e ligados às contas | buscar registros de cancelamento | high |
| 12 | Dados pessoais e de pacientes não são guardados em citações | varrer 20 registros atrás de nomes, CPF, dados de saúde | critical |
| 13 | Prazo de retenção e acesso à caixa de entrada definidos | ler política e lista de acessos | medium |
| 14 | Solicitantes são avisados do recebimento e da decisão | amostrar 10 itens encerrados atrás de mensagens enviadas | medium |
| 15 | Itens entregues disparam notificação aos clientes | comparar as 5 últimas versões com as notificações | medium |
| 16 | Existe síntese mensal entregue à priorização | achar as 2 últimas sínteses | medium |
| 17 | Entrevistas acontecem em cronograma, incluindo contas silenciosas | checar o registro de entrevistas | low |
| 18 | Itens do roadmap rastreiam até evidências | escolher 5 funcionalidades recentes; achar seus registros | medium |
| 19 | Pedidos de fora do segmento são marcados | buscar o campo | low |
| 20 | Métricas do processo acompanhadas (tempo de triagem, taxa de vínculo) | achar o dashboard | low |

## Plano: o que este departamento entrega
**Fundação**
- Caixa de entrada com o registro padrão, guia de tipos e tags, um responsável por canal, regra para remover dados de pacientes, modelos de resposta.
- Convenção de vínculos: conta e item de backlog em todo registro.

**MVP**
- Ponto de entrada de feedback in-app e uma pergunta contextual após a primeira tarefa concluída; rotina semanal de triagem; primeira síntese mensal; fluxo de notificação "funcionalidade entregue" com `notas-cliente`.

**Crescimento**
- Contagens de demanda e receita por item de backlog automatizadas a partir de CRM/cobrança; pesquisa de cancelamento; programa de entrevistas com contas silenciosas; roadmap público ou quadro de pedidos se o volume justificar; agrupamento assistido por IA com revisão humana.

**Decisões que o usuário normalmente precisa tomar:** a ferramenta (uma tabela no gerenciador ou no Notion basta no início; uma ferramenta de feedback quando o volume passar de uns 50 itens por mês); quem faz a triagem; como a receita é ligada aos pedidos (exige lista de clientes com MRR); se haverá quadro público (recomendado não no lançamento).

**Dependências:** `priorizar` (consome a síntese), `analytics-produto` (evidência de uso), `notas-cliente` (fechamento do ciclo), `lgpd` (retenção e dados pessoais no feedback), `pagamentos-brasil` (MRR por conta).

## Antipadrões
- Feedback na caixa de e-mail e na memória do fundador - uma caixa de entrada compartilhada.
- Contar mensagens em vez de contas - conte contas distintas e receita.
- Construir exatamente o que o cliente mais barulhento propõe - extraia a necessidade e teste com outros.
- Explosão de tags sem definição - taxonomia pequena e controlada.
- Misturar bugs com a lista de desejos - encaminhe bugs ao rastreador de bugs na hora.
- Silêncio depois de um pedido - ao menos confirme, decida e avise.
- Prometer datas nas respostas - não prometa o que não está agendado.
- Guardar dumps de conversas com dados de pacientes - guarde uma citação limpa e uma referência.

## Integrações com outras skills
- `priorizar` recebe: a síntese mensal com contagens, receita e evidências; devolve: decisões para responder aos solicitantes.
- `analytics-produto` recebe: perguntas para validar com uso; devolve: dados de adoção para cruzar com pedidos.
- `notas-cliente` recebe: itens entregues com as contas solicitantes.
- O rastreador de bugs recebe: bugs com detalhes de reprodução.
- `lgpd` recebe: quais dados pessoais vivem na caixa de entrada, retenção e acesso.

## Fontes
- [Productboard - A guide to building effective product feedback loops](https://www.productboard.com/blog/a-guide-to-building-effective-product-feedback-loops/) - fontes para coletar, centralizar num só lugar, analisar e fechar o ciclo como processo contínuo.
- [Productboard - How to organize customer feedback](https://www.productboard.com/blog/how-to-organize-customer-feedback/) - repositório central com entrada padrão, categorias amplas mais tags específicas, segmentos, redução de viés com fontes variadas e critérios.
- [UserVoice - 7 best practices for closing the customer feedback loop](https://uservoice.com/blog/close-customer-feedback-loop) - retornos pessoais, momentos (recebimento, decisão, entrega), registro das mensagens, "não" honesto.
