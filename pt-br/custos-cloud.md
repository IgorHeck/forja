> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/custos-cloud/SKILL.md`; este texto nunca é carregado pelo Claude.

**Descrição:** Controle de custo de nuvem e APIs pagas (FinOps). Define orçamentos e alertas, tags e alocação de custo por ambiente e tenant, right-sizing, autoscaling e scale-to-zero, trade-offs de instâncias reservadas e savings plans, políticas de ciclo de vida de armazenamento, custos de egress, dimensionamento de banco, acompanhamento de custo de LLM/API por funcionalidade, unit economics (custo por cliente) e uma rotina mensal de revisão baseada nos princípios da FinOps Foundation. Gatilhos: custo de nuvem, conta da AWS veio alta, orçamento, alerta de gasto, finops, reduzir custo, savings plan, instância reservada, custo por cliente, margem, custo de LLM, tokens, egress, lifecycle S3, right-sizing, escalar para zero, cloud bill. Não é para: provisionamento (infra-como-codigo), estratégia de preços e planos (precificacao), ajuste de desempenho (performance).

# Custos de nuvem

Este departamento cuida de saber quanto o sistema custa, por quê e se vale a pena. Cobre a infraestrutura de nuvem e as APIs pagas (inclusive provedores de LLM): orçamentos com alertas, atribuição de custo por ambiente, funcionalidade e tenant, dimensionamento, compromissos, custo de armazenamento e rede, e uma rotina mensal que transforma a fatura em decisões. O resultado é nenhuma fatura-surpresa e um número de custo por cliente que o negócio pode usar na precificação.

## Quando usar
- Estimar o custo mensal de um sistema ou funcionalidade novos antes de construir.
- A fatura subiu e ninguém sabe por quê.
- Configurar orçamentos, alertas, detecção de anomalias e tags de alocação de custo.
- Escolher entre on-demand, savings plans e capacidade reservada.
- Acompanhar o custo de LLM ou de outra API medida por funcionalidade ou cliente.
- Calcular unit economics (custo por cliente, por clínica, por consulta).

**Não é para:** escrever o Terraform que aplica tags ou orçamentos (`infra-como-codigo`); escolher preço e empacotamento de planos (`pesquisar-mercado`); deixar o código mais rápido (`performance`); desenho e avaliação de funcionalidades com LLM (`ia-no-produto`); testes de capacidade e estresse (`testes-carga`).

## Modos
- **build** — produz um modelo de custo, esquema de tags, orçamentos e alertas, dashboards ou relatórios, regras de ciclo de vida, registro de uso de LLM, planilha de unit economics e um modelo de revisão mensal
- **review** — audita a visibilidade de custo e o desperdício em um sistema ou fatura existente; a saída segue o Review Report de `../diretor/references/contract.md`
- **plan** — como chefe de custos de nuvem de um projeto novo; a saída segue o Department Plan do mesmo contrato

## Princípios centrais
Seguem os princípios da FinOps Foundation e o pilar de custo do AWS Well-Architected.
1. **Engenheiros são donos do custo do que constroem.** O custo é uma entrada de design, visível a quem decide, não uma surpresa financeira no fim do mês.
2. **Meça valor por unidade, não só o gasto total.** Uma fatura que dobra enquanto os clientes triplicam é boa notícia; o custo por cliente diz qual dos casos é.
3. **Dados oportunos e atribuíveis.** Se um custo não pode ser rastreado até um ambiente, funcionalidade ou tenant, não pode ser gerido. Use tags desde o primeiro dia.
4. **Use o modelo de custo variável.** Pague pelo que usa: reduza, escale a zero, desligue o não produtivo fora do expediente; comprometa-se só com o que é estável.
5. **Informar, otimizar, operar, repetir.** Veja o gasto, escolha as mudanças, entregue-as, meça o resultado.
6. **Custo é um trade-off com confiabilidade, velocidade e qualidade.** Otimize para a melhor relação custo-valor, não para a menor fatura.

## Fluxo de trabalho (build)
1. Ler o Project Profile (nuvem, serviços, APIs pagas, modelo de tenants, modelo de receita). Resultado: lista dos vetores de custo.
2. Fazer uma primeira estimativa (Regras: estimativa). Resultado: uma faixa de custo mensal por ambiente e por vetor.
3. Definir o esquema de tags e ativá-lo como tags de alocação de custo (coordenar com `infra-como-codigo`). Resultado: a fatura pode ser agrupada por `env`, `project`, `owner`, `tenant` quando possível.
4. Criar orçamentos e alertas (total da conta, por ambiente, por API paga). Resultado: alertas a 50 / 80 / 100 por cento do realizado e 100 por cento da previsão chegam a uma pessoa.
5. Adicionar detecção de anomalias. Resultado: gasto diário incomum dispara uma notificação.
6. Instrumentar APIs pagas e chamadas de LLM para registrar o uso por funcionalidade e tenant. Resultado: uma tabela de chamadas, tokens e custo estimado por funcionalidade/tenant/dia.
7. Aplicar os ganhos rápidos (Regras: desperdício). Resultado: lista de ações tomadas com a economia mensal de cada uma.
8. Calcular unit economics. Resultado: custo por cliente ativo e por transação-chave, acompanhado mês a mês.
9. Agendar a revisão mensal. Resultado: evento no calendário e um modelo de uma página.
10. Rodar o Review checklist sobre a própria saída e reportar usando o resumo de build.

## Regras

### Visibilidade, orçamentos e alertas
1. Sempre defina um orçamento no primeiro dia, mesmo pequeno. Crie um orçamento mensal de custo no nível da conta, mais um por ambiente e um por API paga (LLM, mapas, SMS, e-mail, WhatsApp).
2. Sempre alerte sobre o gasto realizado e o previsto: realizado a 50%, 80% e 100%, previsto a 100%. Alertas de previsão disparam antes de o dinheiro acabar. Envie por e-mail e por um canal de chat e nomeie uma pessoa que age.
3. Espere atrasos: os dados do AWS Budgets são atualizados algumas vezes por dia e as cobranças podem continuar acumulando depois do alerta; defina limites com folga e confira diariamente no primeiro mês de um sistema novo.
4. Ative a detecção de anomalias do provedor (por exemplo, AWS Cost Anomaly Detection) e trate uma anomalia como um incidente: ache a causa e registre.
5. Para APIs pagas sem orçamento nativo, defina limites rígidos de gasto mensal no console do provedor e adicione um circuit breaker na aplicação (teto diário de tokens ou chamadas por tenant) que falhe de forma segura.
6. Uma ação de orçamento que bloqueia provisionamento ao atingir um limite (por exemplo, aplicar uma política de negação) muda o comportamento da produção; mostre ao usuário e confirme antes de ativar.
7. Ative os relatórios de custo do provedor (Cost Explorer, Cost and Usage Report ou exportação de faturamento para um data warehouse) e guarde ao menos 13 meses para comparar ano a ano.

### Tags e alocação
8. Defina as chaves de tag obrigatórias uma vez (`project`, `env`, `owner`, `cost-center`, `tenant` ou `customer-tier`, `feature`) e aplique-as por default tags de IaC. Não coloque dados pessoais nem segredos em valores de tag.
9. Ative as tags definidas pelo usuário como tags de alocação de custo no console de faturamento; elas não aparecem nos relatórios de custo até serem ativadas e podem levar até 24 horas para aparecer. Tags valem daqui para frente, não retroativamente.
10. Use contas ou projetos separados para produção e não produção quando possível; os limites de conta são a alocação mais confiável.
11. Para recursos compartilhados (um banco para todos os tenants, um cluster), aloque por um direcionador de uso documentado (requisições, linhas, GB, segundos de CPU) e registre o direcionador por tenant. Deixe a regra explícita, mesmo que aproximada.
12. Reporte o gasto sem tag como uma linha própria e leve-o abaixo de 10% da fatura; revise mensalmente.

### Estimar antes de construir
13. Estime todo sistema novo com uma tabela curta: componente, preço unitário, quantidade esperada, custo mensal, mínimo e máximo. Use a calculadora de preços do provedor e a ferramenta de custo de IaC (Infracost) sobre o código planejado; registre as premissas.
14. Inclua os custos de que as pessoas esquecem: transferência de dados para fora (a AWS dá uma franquia mensal gratuita e depois cobra por GB com faixas por volume), NAT gateways e load balancers (por hora mais por GB), tráfego entre zonas, ingestão e retenção de logs, backups e snapshots, planos de suporte e SaaS cobrado por assento.
15. Estime o não produtivo separadamente e limite-o: um bom padrão é o não produtivo abaixo de 20–30% do custo de produção.

### Right-sizing, autoscaling e scale-to-zero
16. Faça right-sizing com pelo menos 14 dias de métricas: se o pico de CPU fica abaixo de ~40% e a memória abaixo de ~60%, desça um tamanho; se a latência p95 permanecer dentro do SLO depois, mantenha. Reavalie a cada trimestre e após cada release grande.
17. Use autoscaling para serviços stateless com piso de 2 instâncias em produção (disponibilidade) e um teto que limite o custo no pior caso; escale por uma métrica ligada à carga (requisições por instância, profundidade da fila), não só CPU.
18. Escale o não produtivo a zero ou desligue-o fora do expediente (parada agendada de bancos e instâncias de dev, containers serverless ou com scale-to-zero para ambientes de preview). A economia típica em dev e staging passa de 60% para uma agenda de 10 h x 5 dias.
19. Apague ambientes de preview ao fechar o PR e por TTL; cace órfãos todo mês (volumes desanexados, load balancers ociosos, Elastic IPs sem uso, snapshots antigos).
20. Prefira serviços gerenciados serverless ou com scale-to-zero para cargas intermitentes e de pouco tráfego; prefira capacidade provisionada para as estáveis e de alta utilização; calcule o ponto de equilíbrio com números reais.

### Compromissos (savings plans, reservas)
21. Só se comprometa depois que a carga tenha rodado de forma estável por pelo menos 2–3 meses; nunca com base em previsão para um produto que não lançou.
22. Prefira compromissos flexíveis (Compute Savings Plans, ou o equivalente no seu provedor) a reservas específicas de instância: a AWS descreve os Savings Plans como um compromisso de valor por hora, por 1 ou 3 anos, que se aplica a famílias de instância, tamanhos e regiões diferentes, enquanto Reserved Instances servem a cargas estáveis em um tipo de instância específico. A economia máxima anunciada é maior com menos flexibilidade, e compromissos não podem ser cancelados.
23. Comece cobrindo 50–70% da linha de base estável com um compromisso de 1 ano, sem pagamento antecipado; aumente a cobertura só depois que a utilização ficar acima de ~95%. Acompanhe utilização e cobertura com orçamentos desses tipos.
24. Um compromisso é uma obrigação financeira: apresente valor, prazo, economia esperada e o lado negativo ao usuário e obtenha confirmação explícita antes de comprar.

### Armazenamento, egress e bancos de dados
25. Adicione regras de ciclo de vida a todo bucket: mova objetos de acesso raro para classes mais baratas (por exemplo, após 30 dias), arquive após 90–365 dias, expire objetos temporários (uploads, exportações, logs) por agenda e aborte uploads multipart incompletos após 7 dias. Confira durações mínimas de armazenamento e taxas por requisição de transição antes de escolher para objetos pequenos. Nunca expire objetos sujeitos a retenção legal (prontuários, documentos fiscais) sem confirmar o prazo de retenção com `lgpd` ou `backup-recuperacao`.
26. Mantenha a retenção de logs explícita (por exemplo, 30 dias quentes, 1 ano arquivados) e amostre ou descarte logs de debug em produção; a ingestão de logs costuma crescer mais que a computação.
27. Reduza o egress: sirva ativos estáticos e downloads por um CDN, mantenha serviços conversadores na mesma região e zona onde a confiabilidade permitir, comprima respostas e não busque objetos grandes de outra nuvem ou região a cada requisição. Confira o egress na fatura por item todo mês.
28. Dimensione bancos de dados a partir de medições: crescimento de armazenamento por mês, IOPS, conexões, CPU. Comece um tamanho abaixo, com espaço para escalar verticalmente; use réplicas de leitura só quando a leitura for o gargalo; ative o autoscaling de armazenamento com teto; defina a retenção de backup de forma deliberada (7–35 dias) e apague snapshots manuais antigos.
29. Nunca apague dados, snapshots ou volumes para economizar sem mostrar a lista ao usuário e obter confirmação explícita; faça um snapshot final antes.

### Custo de LLM e APIs medidas
30. Registre toda chamada a API paga com: timestamp, `feature`, `tenant_id`, modelo ou endpoint, tokens de entrada, tokens de saída, tokens em cache, latência, status e custo calculado em uma moeda fixa. Guarde em uma tabela própria; não dependa só do painel do provedor.
31. Concilie seu registro com os relatórios de uso e custo do provedor todo mês (na Anthropic, a Admin Usage and Cost API informa tokens e custo agrupados por workspace, modelo e chave e exige uma chave de admin; workspaces separados por ambiente ou produto facilitam a atribuição). Investigue diferenças acima de 5%.
32. Use uma chave de API separada e, quando houver, um workspace/projeto separado por ambiente e por produto; nunca compartilhe a chave de produção com dev.
33. Controle o custo pelo desenho: escolha o menor modelo que atenda à qualidade no seu conjunto de avaliação; limite `max_tokens`; reduza o contexto; faça cache de prefixos estáveis de prompt (a documentação do provedor lista os multiplicadores de escrita e leitura; no prompt caching da Anthropic, uma escrita de 5 minutos custa 1,25x a entrada base e uma leitura de cache cerca de 0,1x da base na maioria dos modelos, então se paga com um reuso); use endpoints batch para trabalho não interativo; faça cache de respostas idênticas; defina limites de taxa e de gasto por tenant.
34. Mostre o custo nas avaliações: reporte qualidade e custo por tarefa juntos antes de trocar modelos ou prompts.
35. Alerte sobre regressões de custo por requisição e de tokens por requisição no CI ou no monitoramento, pois uma mudança de prompt pode dobrar o gasto sem qualquer mudança de tráfego.

### Unit economics
36. Defina 2–4 métricas unitárias e calcule-as mensalmente: custo por cliente ativo (clínica, tenant), custo por transação-chave (consulta, documento, exportação), custo de infraestrutura como percentual da receita e custo por funcionalidade para funcionalidades de IA. Escolha a unidade que combina com a forma como o produto é vendido.
37. Comece com custo de nuvem mais APIs pagas; adicione custos de pessoas e suporte para um número totalmente carregado ao precificar. Diga qual dos dois cada número representa.
38. Encontre a cauda pesada: ordene os tenants por custo; se os 10% do topo causam mais de 50% do gasto, ajuste preços, cotas ou arquitetura.
39. Acompanhe a métrica ao longo do tempo. Custo total subindo com custo unitário estável é crescimento; custo unitário subindo é desperdício ou problema de preço.
40. Alimente `pesquisar-mercado` com os números: os preços dos planos devem manter a margem bruta acima da meta combinada com o usuário (uma meta comum em SaaS é 70–80%, a confirmar).

### Rotina de revisão mensal
41. Faça uma revisão de 30 minutos na primeira semana de cada mês com quem entrega e quem paga. Pauta: (1) total vs orçamento e previsão, (2) os 5 maiores serviços e variações em relação ao mês anterior, (3) anomalias, (4) percentual sem tag, (5) custos unitários, (6) utilização dos compromissos, (7) lista de desperdícios e responsáveis, (8) decisões e ações do próximo mês.
42. Registre cada decisão com responsável, data e economia estimada; confira a economia realizada no mês seguinte. Mantenha um "log de economias" contínuo.
43. Revise compromissos 90 dias antes do vencimento e faça uma passada trimestral em right-sizing e recursos sem uso.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Existe orçamento no nível da conta com alertas de realizado e previsão que chegam a uma pessoa | Console de faturamento, lista de orçamentos | high |
| 2 | Existem orçamentos por API paga com limites de gasto no lado do provedor | Consoles dos provedores | high |
| 3 | A detecção de anomalias está ligada | Console de gestão de custos | medium |
| 4 | Tags de custo obrigatórias definidas e ativadas para alocação | Console de faturamento, configuração de tags | medium |
| 5 | O gasto sem tag está abaixo de 10% da fatura | Cost Explorer agrupado por tag | medium |
| 6 | Produção e não produção estão separadas (contas/projetos ou tags) | Lista de contas, tags | medium |
| 7 | O não produtivo é desligado ou reduzido fora do expediente | Agendas, configurações de autoscaling | medium |
| 8 | Ambientes de preview/temporários têm TTL e não há órfãos | Listar recursos com tag preview; volumes desanexados, load balancers ociosos | medium |
| 9 | Tamanhos de instâncias e bancos correspondem ao uso medido | Métricas de CPU/memória de 14 dias vs tamanho | medium |
| 10 | O autoscaling de produção tem piso e teto | Ler configuração de escala | medium |
| 11 | Buckets têm regras de ciclo de vida, incluindo abortar uploads multipart incompletos | Ler configuração do bucket ou IaC | medium |
| 12 | A retenção de logs é explícita e não ilimitada | Configurações de grupos de log | medium |
| 13 | O egress é medido e o conteúdo estático passa por um CDN | Itens de transferência de dados na fatura | medium |
| 14 | Compromissos (se houver) têm utilização acima de ~95% e são revisados antes do vencimento | Orçamentos de utilização/cobertura | low |
| 15 | Nenhum compromisso comprado para carga não comprovada | Perguntar ao responsável, ler as compras | high |
| 16 | Toda chamada a API paga é registrada com funcionalidade, tenant e contagem de tokens | Ler o código do wrapper do cliente; consultar a tabela | high |
| 17 | Chamadas de LLM têm `max_tokens`, escolha de modelo justificada e uso de cache onde os prompts se repetem | Ler os pontos de chamada | medium |
| 18 | Existem limites ou rate limits por tenant nas APIs medidas | Ler middleware e configuração | high |
| 19 | Chaves de API ou workspaces separados por ambiente | Console do provedor, configuração | high |
| 20 | O uso registrado concilia com o relatório do provedor dentro de 5% | Comparar os números mensais | low |
| 21 | Unit economics (custo por cliente) é calculada e acompanhada | Procurar a planilha ou o dashboard | medium |
| 22 | Há revisão mensal de custo agendada, com decisões registradas | Calendário, notas, log de economias | medium |
| 23 | Uma estimativa de custo precede a infraestrutura nova (comentário de PR ou ADR) | Ler PRs recentes | low |
| 24 | Os maiores tenants por custo são conhecidos e compatíveis com a precificação | Consultar custo por tenant | medium |

## Plano: o que este departamento entrega
**Fundação:** orçamentos da conta e por API com alertas, esquema de tags (aplicado via IaC), detecção de anomalias, limites no lado do provedor para APIs pagas, estimativa mensal inicial de custo com faixa mínimo/máximo, chaves separadas por ambiente.
**MVP:** registro de uso de LLM/API por funcionalidade e tenant, agenda ou scale-to-zero do não produtivo, ciclo de vida de armazenamento e retenção de logs, dashboard de custo (custo por ambiente, serviço, tag), limites por tenant, primeiro número de unit economics, revisão mensal agendada.
**Crescimento:** compromissos cobrindo a linha de base estável, cadência de right-sizing, otimização de egress e CDN, showback para times ou tenants, custo nas avaliações e regressões no CI, ciclo de feedback de preço com `pesquisar-mercado`, caça trimestral a desperdício.

Decisões que o usuário normalmente precisa tomar:
1. Teto de orçamento mensal e quem é acionado — recomendação: um teto realista a partir da estimativa mais 20%, com um responsável nomeado.
2. Modelo de alocação para recursos compartilhados — recomendação: um direcionador simples (requisições ou linhas por tenant) em vez de precisão perfeita.
3. Compromissos agora ou depois — recomendação: depois, só após 2–3 meses de uso estável.
4. Bloqueio rígido vs alerta suave ao atingir o orçamento — recomendação: alertas mais limites por tenant em produção; bloqueios rígidos só para não produção e sandbox.
5. Margem bruta alvo — decisão do usuário, insumo da precificação.

Dependências: `infra-como-codigo` (tags, orçamentos como código, Infracost), `containers-ambientes` (pegada de preview e staging), `pesquisar-mercado` (custos unitários para preços), `performance` (trabalho de eficiência), `lgpd` e `backup-recuperacao` (retenção antes de expirar dados), `multi-tenant` (tag de tenant e cotas), `ia-no-produto` (escolha de modelo e limites), `observabilidade` (métricas de uso).

## Antipadrões
- Nenhum orçamento até a primeira fatura grande — defina um no primeiro dia.
- Alertas só a 100% do realizado — adicione limites anteriores e de previsão.
- Olhar só o gasto total — use custo por unidade e tendências.
- Comprar um compromisso de 3 anos para um produto que não lançou — espere uso estável, comece com 1 ano.
- Ambientes de dev e staging sempre ligados — agende ou escale a zero.
- Uma chave de API de produção compartilhada em todo lugar — chaves por ambiente e produto, com limites de gasto.
- Confiar só no painel do provedor para o gasto com LLM — registre você mesmo por funcionalidade e tenant.
- Apagar volumes ou snapshots "sem uso" sem checar — confirme e faça snapshot antes.
- Otimizar o item mais barato — ordene por gasto e ataque o topo.
- Revisões de custo sem responsáveis nem acompanhamento — registre decisões e verifique a economia.

## Passagens de bastão
- `infra-como-codigo`: recebe esquema de tags, orçamentos, regras de ciclo de vida e limites de estimativa de custo para implementar como código.
- `containers-ambientes`: recebe requisitos de TTL e agenda de preview e staging.
- `pesquisar-mercado`: recebe o custo por cliente e os números de margem bruta.
- `performance`: recebe os maiores vetores de custo em que a eficiência do código é a alavanca.
- `lgpd` e `backup-recuperacao`: fornecem prazos de retenção antes da expiração por ciclo de vida.
- `multi-tenant`: fornece o identificador de tenant e as cotas usados na alocação e nos limites.
- `ia-no-produto`: recebe o custo de LLM por funcionalidade e o trade-off de escolha de modelo.

## Fontes
- [FinOps Foundation: Principles](https://www.finops.org/framework/principles/) — colaboração, responsabilidade, dados oportunos, habilitação central, modelo de custo variável.
- [FinOps Foundation: Phases](https://www.finops.org/framework/phases/) — ciclo Inform, Optimize, Operate.
- [FinOps Foundation: Unit economics](https://www.finops.org/wg/unit-economics/) — métricas por unidade e como calculá-las.
- [AWS Well-Architected: Cost Optimization pillar](https://docs.aws.amazon.com/wellarchitected/latest/cost-optimization-pillar/welcome.html) — gestão financeira, consciência de uso, recursos eficientes em custo, otimização contínua.
- [AWS Well-Architected: Cost awareness](https://docs.aws.amazon.com/wellarchitected/latest/cost-optimization-pillar/cost_cloud_financial_management_cost_awareness.html) — orçamentos, detecção de anomalias, tratar estouros como incidentes (página marcada como obsoleta, mantida como referência).
- [AWS Budgets](https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html) — tipos de orçamento, alertas de realizado vs previsão, atrasos, ações.
- [AWS cost allocation tags](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/cost-alloc-tags.html) — ativação, atraso de 24 horas, tags definidas pelo usuário.
- [AWS Savings Plans FAQ](https://aws.amazon.com/savingsplans/faqs/) — compromisso por hora, prazos, flexibilidade versus Reserved Instances.
- [Amazon S3 lifecycle management](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lifecycle-mgmt.html) — regras de transição e expiração, efeitos na cobrança.
- [Amazon EC2 on-demand pricing](https://aws.amazon.com/ec2/pricing/on-demand/) — cobrança de transferência de dados para fora e franquia mensal gratuita.
- [Anthropic: Usage and Cost API](https://platform.claude.com/docs/en/manage-claude/usage-cost-api) — uso e custo agrupados por workspace e modelo; exige chave de admin (marcada como legada lá).
- [Anthropic: Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) — multiplicadores de escrita e leitura, ponto de equilíbrio.
- [Infracost docs](https://www.infracost.io/docs/) — estimativas de custo e verificações de política de tags em PRs.
