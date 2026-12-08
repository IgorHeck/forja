> Versão para leitura em português. A skill em si é o arquivo em inglês `skills/priorizar/SKILL.md`; este arquivo nunca é carregado pelo Claude.

# Priorização

Este departamento transforma uma lista desordenada de ideias, issues e pedidos em uma lista ranqueada em que cada posição tem um motivo declarado, um método nomeado e suposições visíveis. Garante que as dependências sejam respeitadas, que os desvios em relação às pontuações sejam registrados e que o ranking possa ser refeito quando os fatos mudarem.

## Quando usar
- O backlog tem mais itens do que capacidade.
- Os stakeholders discordam ou o pedido mais barulhento sempre vence.
- É preciso cortar um release ou ciclo ("o que entra, o que sai").
- Auditar um backlog, roadmap ou gerenciador de issues existente quanto à ordem e à justificativa.

**Não é para:** definir a visão do produto ou o escopo da primeira versão (`definir-mvp`); estimar esforço em detalhe (`estimar`, que fornece o insumo de esforço); pesquisar o que os clientes querem (`pesquisar-mercado`, `jornadas-usuario`).

## Modos
- **build** — produz `docs/product/priorities.md`: método, tabela de pontuação, lista ranqueada com motivos, dependências e uma lista de "não agora".
- **review** — audita o backlog, roadmap, issues e specs em docs/ existentes e como o código reflete a ordem; a saída segue o Review Report em `../diretor/references/contract.md`
- **plan** — como chefe de priorização num projeto novo; a saída segue o Department Plan do mesmo contrato

## Princípios centrais
1. **Método é ferramenta de conversa, não oráculo.** As pontuações expõem suposições; a ordem final pode desviar, mas cada desvio é escrito.
2. **Valor precisa de definição.** Escolha uma meta (ativação, receita, retenção, redução de risco) por ciclo e pontue o valor contra ela.
3. **Esforço vem de dimensionamento, não de intuição.** Pegue o esforço das faixas de `estimar`; não pontue o que não foi entendido.
4. **Atrasar custa.** Trabalho crítico no tempo e que reduz risco pode passar na frente de itens de maior valor.
5. **Menos prioridades, mais firmes.** Uma lista com 40 itens "altos" não está priorizada.

## Fluxo (build)
1. **Declarar a meta** do ciclo em uma linha e a capacidade (pessoas x semanas). Resultado: o filtro para "valor".
2. **Coletar e limpar o backlog:** juntar duplicatas, reescrever cada item como resultado ("a recepção reagenda em dois cliques"), descartar itens já mortos.
3. **Escolher o método** com a tabela abaixo; registrar o porquê. Resultado: uma linha com a decisão do método.
4. **Reunir insumos** com evidência: dados de uso, chamados, notas de entrevistas, receita; marque cada insumo como `data` ou `guess`.
5. **Pontuar** todos os itens com a mesma escala, numa tabela. Pontue numa única sessão e pontue a mesma dimensão para todos os itens antes de passar para a próxima.
6. **Ordenar e depois checar a sanidade:** olhe os 10 primeiros e os 10 últimos; se a ordem parecer errada, descubra qual insumo está errado (não qual pontuação ajustar).
7. **Aplicar dependências e restrições:** coloque habilitadores antes do que eles destravam; sinalize itens bloqueados externamente; defina a linha de corte de capacidade.
8. **Escrever os motivos** de cada posição em uma frase e listar os desvios da ordem das pontuações com a razão.
9. **Publicar** a lista ranqueada, a linha de corte e a lista de "não agora"; definir uma data para repontuar.

### Escolhendo o método
| Situação | Método |
| --- | --- |
| Muitos itens, dados disponíveis, precisa de uma ordem defensável | RICE |
| Escopo fixo para um release, stakeholders precisam concordar no que fica de fora | MoSCoW |
| Dúvida sobre quais funcionalidades os clientes esperam vs valor | Kano |
| Workshop rápido, time pequeno, poucos dados | Valor / esforço 2x2 |
| Trabalho com prazos, risco ou efeito habilitador; fluxo de muitos itens | Custo do atraso / WSJF |

## Regras
### Higiene do método
1. Use um método por lista; não misture pontuações de métodos diferentes.
2. Registre o método, as escalas, a data da pontuação e quem pontuou.
3. Pontue todos os itens numa dimensão de cada vez para evitar ancoragem.
4. Marque cada insumo como `data` ou `guess`; um ranking guiado por chutes é rotulado como provisório.
5. Repontue quando metas, capacidade ou evidências mudarem, e pelo menos a cada ciclo.

### RICE
1. Fórmula: `(Reach x Impact x Confidence) / Effort`.
2. Reach = pessoas ou eventos afetados por período (por exemplo clínicas por trimestre); use o mesmo período para todos os itens e métricas reais quando existirem.
3. Escala de Impact: 3 massivo, 2 alto, 1 médio, 0,5 baixo, 0,25 mínimo; o impacto é por pessoa, medido contra a meta do ciclo.
4. Confidence: 100% alta, 80% média, 50% baixa; abaixo disso é aposta no escuro e vai para pesquisa, não para a lista de construção.
5. Effort = total de pessoas-mês entre produto, design e engenharia, usando as faixas de `estimar` (use o valor esperado, mantenha a faixa numa nota); arredonde para números inteiros, 0,5 para trabalho pequeno.
6. Trate diferenças de pontuação abaixo de cerca de 20% como empate e desempate por dependências ou risco.

### MoSCoW
1. Must = o release falha sem ele; Should = importante mas há paliativo; Could = só se sobrar tempo; Won't (desta vez) = acordado como não agora.
2. Mantenha os Musts como minoria da capacidade; um padrão da casa é no máximo cerca de 60% do esforço planejado, para que Shoulds e Coulds absorvam imprevistos (regra da casa, não padrão universal).
3. Escreva "Won't" como "não neste release" com data de revisão; nunca o deixe ambíguo com "nunca".
4. MoSCoW não ordena dentro de um balde; use RICE ou valor/esforço dentro de Musts e Shoulds.

### Kano
1. Pesquise com uma pergunta pareada por funcionalidade: como você se sentiria se existisse, como se sentiria se não existisse (gosto / espero / neutro / tolero / não gosto).
2. Classifique: must-be (esperado; a ausência machuca), one-dimensional (mais é melhor), attractive (encantador), indifferent, reverse.
3. Use para decidir: sempre inclua os must-be, invista nos one-dimensional alinhados à meta, adicione um ou dois attractive, pule indifferent e reverse.
4. Exige amostra específica do segmento; não misture donos de clínica e recepcionistas numa mesma contagem.
5. Refaça periodicamente; o encantador de hoje vira o obrigatório de amanhã.

### Valor / esforço 2x2
1. Eixos: valor (alto / baixo contra a meta do ciclo) e esforço (de `estimar`, dividido em um número declarado de dias).
2. Quadrantes: alto valor + baixo esforço = fazer primeiro; alto valor + alto esforço = planejar e quebrar; baixo valor + baixo esforço = tapar buracos; baixo valor + alto esforço = não fazer.
3. Posicione os itens em sessão em grupo com evidências na mesa; registre as posições dos pontos para que o quadro possa ser auditado.
4. Use só para primeiros cortes; siga com RICE quando as decisões estiverem apertadas.

### Custo do atraso / WSJF
1. WSJF = custo do atraso / tamanho do job, ambos relativos aos outros itens da lista.
2. Custo do atraso = valor para usuário/negócio + criticidade no tempo + redução de risco ou habilitação de oportunidade, cada um pontuado na mesma escala relativa (uma Fibonacci modificada como 1, 2, 3, 5, 8, 13, 20 é comum).
3. Tamanho do job é a duração relativa, vinda de `estimar`.
4. Ignore custos afundados: nunca aumente a prioridade de um item porque o esforço já foi gasto.
5. Onde existe prazo rígido (mudança de lei, contrato, evento), declare a data e a perda por semana de atraso em moeda.

### Dependências e restrições
1. Monte uma lista de dependências (A precisa de B); ordene os habilitadores primeiro mesmo que sua pontuação isolada seja baixa.
2. Mostre o caminho crítico e sinalize dependências circulares como itens a dividir.
3. Marque bloqueios externos (fornecedor, aprovação, jurídico) e agende em torno deles.
4. Padrão da casa: reserve 10–20% da capacidade para bugs, incidentes e dívida técnica; liste essa reserva explicitamente em vez de escondê-la em trabalho de funcionalidades.
5. Riscos de segurança, legais e de perda de dados pulam a pontuação: coloque-os primeiro e diga por quê.

### Saída
1. Cada linha ranqueada tem: posição, item, pontuação ou classe, motivo em uma frase, dependência, faixa de esforço, responsável.
2. Desenhe a linha de corte de capacidade e nomeie o que fica abaixo dela.
3. Mantenha uma lista de "não agora" com gatilhos de revisão.
4. Mantenha a lista no repositório (`docs/product/priorities.md`) ou em rótulos do gerenciador de issues, uma única fonte da verdade.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | O backlog tem ordem explícita e não só rótulos | abrir o gerenciador ou roadmap; checar posições ou marcos | medium |
| 2 | O método está nomeado e é consistente | procurar nos docs RICE, MoSCoW, Kano, WSJF ou uma regra declarada | medium |
| 3 | Cada item do topo tem um motivo escrito | ler as 10 primeiras linhas | medium |
| 4 | A meta do ciclo está declarada | procurar no roadmap ou documento de planejamento | high |
| 5 | Insumos rotulados como data ou guess | varrer a tabela de pontuação | low |
| 6 | Valores de esforço vêm de dimensionamento, não de campos em branco | checar a coluna de esforço preenchida | medium |
| 7 | Dependências registradas e respeitadas na ordem | comparar a lista de dependências com as posições | high |
| 8 | Desvios das pontuações documentados | comparar a ordem das pontuações com a ordem final | low |
| 9 | Itens de segurança, legais e de integridade de dados estão no topo ou agendados | procurá-los no backlog | critical onde há vulnerabilidades ou obrigações legais sem tratamento |
| 10 | Existe linha de corte de capacidade e a lista de "não agora" está visível | ler o roadmap | medium |
| 11 | Mais de ~30% dos itens marcados como prioridade máxima | contar rótulos de prioridade alta | medium |
| 12 | Itens com mais de 6 meses no topo sem progresso | checar datas no gerenciador | medium |
| 13 | O código reflete a ordem: o trabalho integrado recentemente corresponde às primeiras posições | comparar o git log do último ciclo com o ranking | high |
| 14 | A reserva para bugs e dívida técnica é visível | procurar uma alocação de capacidade | low |
| 15 | Existe data ou cadência de repontuação | ler o documento | low |

## Plano: o que este departamento entrega
- **foundation:** meta do ciclo, capacidade, método escolhido, backlog limpo e reescrito como resultados.
- **mvp:** backlog pontuado e ranqueado para o MVP, linha de corte, mapa de dependências, lista de "não agora". Aceite: o usuário consegue explicar os 5 principais motivos sem a tabela.
- **growth:** repontuação a cada ciclo com dados reais de uso; registro de desvios; uma pesquisa Kano por segmento importante quando houver usuários.
- **Decisões que o usuário precisa tomar:** a meta do ciclo, o método, a reserva de capacidade. Recomendação: RICE para o backlog e MoSCoW apenas para o corte do MVP.
- **Dependências:** `definir-mvp` (escopo e meta), `estimar` (esforço), `pesquisar-mercado` e `jornadas-usuario` (evidência de valor).

## Anti-padrões
- Pontuar no chute e chamar de RICE: rotule os chutes e reduza a confiança.
- Tudo é "must": limite os Musts e use uma linha de corte.
- Ignorar dependências: habilitadores primeiro.
- Reordenar toda semana pelo último pedido: repontue numa cadência.
- Esconder dívida técnica: reserve capacidade explícita.
- Inflar uma pontuação para ganhar: registre o desvio.

## Passagens de bastão
- Recebe meta e escopo de `definir-mvp`, faixas de esforço de `estimar`, evidências de `pesquisar-mercado` e `jornadas-usuario`.
- Alimenta `estimar` com itens que precisam de dimensionamento, e o plano mestre do diretor com tarefas ordenadas por fase.

## Fontes
- [Intercom: RICE, simple prioritization for product managers](https://www.intercom.com/blog/rice-simple-prioritization-for-product-managers/) — fatores, escalas de impacto e confiança, esforço em pessoas-mês, fórmula, registrar desvios.
- [Atlassian: Prioritization frameworks](https://www.atlassian.com/agile/product-management/prioritization-framework) — MoSCoW, Kano, valor vs esforço, trade-offs do RICE e como escolher.
- [Wikipedia: MoSCoW method](https://en.wikipedia.org/wiki/MoSCoW_method) — definições das categorias e armadilhas (Won't ambíguo, sem ordenação dentro do balde).
- [Wikipedia: Kano model](https://en.wikipedia.org/wiki/Kano_model) — categorias, questionário pareado, tabela de avaliação.
- [Scaled Agile Framework: WSJF](https://framework.scaledagile.com/wsjf) — WSJF como custo do atraso sobre tamanho do job, componentes do custo do atraso, ignorar custo afundado.
