> Versão para leitura em português. A skill em si é o arquivo em inglês `skills/pesquisar-mercado/SKILL.md`; este arquivo nunca é carregado pelo Claude.

# Pesquisa de mercado

Este departamento responde "devemos construir isto, para quem, e por que escolheriam a gente?" antes de existir qualquer código. Garante um brief de mercado curto em que todo número tem fonte e método, toda afirmação é rotulada como fato, estimativa ou suposição, e o diferencial é declarado contra alternativas nomeadas, incluindo "não fazer nada" e planilhas.

## Quando usar
- Validar uma ideia de produto ou uma nova área de funcionalidades antes de investir tempo de construção.
- Escolher um nicho, um modelo de preço ou uma declaração de posicionamento.
- Preparar a seção de mercado de um product brief (alimenta `definir-mvp`).
- Auditar um produto existente cujos documentos afirmam um tamanho de mercado ou "sem concorrentes".

**Não é para:** conversar com usuários e mapear seus passos (`jornadas-usuario`); decidir o que entra na versão 1 (`definir-mvp`); ordenar trabalho (`priorizar`); análise jurídica ou regulatória (os departamentos `brasil` e `seguranca-conformidade`).

## Modos
- **build** — produz `docs/product/market-brief.md` (modelo abaixo), mais uma matriz de concorrentes e uma lista de suposições a validar.
- **review** — audita as afirmações de mercado nos artefatos de um produto existente (docs/, README, pitch, roadmap, issues) e como o código as reflete; a saída segue o Review Report em `../diretor/references/contract.md`
- **plan** — como chefe de pesquisa de mercado num projeto novo; a saída segue o Department Plan do mesmo contrato

## Princípios centrais
1. **Evidência tem nota.** Rotule toda afirmação como `FACT` (citada, datada), `ESTIMATE` (derivada, método mostrado) ou `ASSUMPTION` (precisa de teste). Um brief que mistura as três em silêncio é pior que nenhum.
2. **De baixo para cima vence de cima para baixo.** "1% de um mercado enorme" não é argumento; conte clientes alcançáveis vezes preço realista.
3. **Concorrência é o que o cliente faz hoje.** Planilhas, papel, WhatsApp e uma ferramenta generalista contam como concorrentes.
4. **Pesquisa termina em decisão.** Cada achado deve mudar algo: go/no-go, segmento, preço, ou uma funcionalidade a construir ou pular.
5. **Limite o tempo.** Orçamento padrão: 1 dia para um primeiro brief, 3 dias para uma decisão com dinheiro envolvido. Pare quando fontes novas só repetirem as antigas.

## Fluxo (build)
1. **Enquadrar a pergunta.** Escreva uma frase: "Quem tem qual problema, e o que usa agora?" Resultado: uma pergunta de pesquisa e a decisão que ela vai informar.
2. **Ler o perfil e os documentos existentes** (`docs/`, README, pitch). Não pergunte de novo o que o Project Profile já responde.
3. **Listar alternativas em três níveis:** diretas (mesmo trabalho, mesmo comprador), indiretas (produto diferente, mesmo trabalho), substitutos (planilha, papel, solução interna). Confirme com conversas com clientes quando possível. Resultado: 5–10 alternativas nomeadas.
4. **Perfilar cada alternativa:** cliente-alvo, funcionalidades centrais, preços e planos, canais, pontos fortes declarados, fraquezas vistas em avaliações, data da checagem. Pegue o preço da página pública do fornecedor; se estiver oculto ("fale com vendas"), registre `not public`, nunca chute.
5. **Capturar jobs-to-be-done** do segmento-alvo: situação, motivação, resultado, em linguagem sem solução ("manter a agenda cheia sem conflitos de horário"), mais a solução paliativa atual e o que ela custa.
6. **Dimensionar o mercado** (ver Regras, dimensionamento). Mostre a fórmula, os dois insumos e as fontes.
7. **Posicionar:** escreva a declaração de posicionamento (para / que / nosso produto é / diferente de / porque) e 2–3 diferenciais que um concorrente não copie em um mês.
8. **Listar suposições** ordenadas por risco e custo de teste, cada uma com o teste mais barato (entrevista, landing page, teste de preço).
9. **Escrever o brief**, com uma recomendação de um parágrafo no topo e a lista de fontes no final.

## Regras
### Evidência e fontes
1. Cite todo fato externo com URL e data de acesso; prefira fontes primárias (páginas das empresas, reguladores, institutos de estatística como o IBGE, entidades setoriais, documentos oficiais) a resumos de blogs.
2. Nunca apresente o número de marketing do próprio fornecedor (clientes atendidos, "líder de mercado") como fato neutro; marque como `claimed by <fornecedor>`.
3. Verifique a metodologia de qualquer tamanho de mercado de terceiros antes de reutilizar; se o método está oculto, marque `ESTIMATE, method unknown` e não o use como insumo.
4. Registre a data de toda observação de preço e funcionalidade; páginas de preço mudam, e entradas com mais de 6 meses estão desatualizadas.
5. Nunca invente concorrentes, citações, clientes ou estatísticas; se faltar dado, escreva `unknown` e diga como obtê-lo.
6. Registre contradições entre fontes em vez de escolher em silêncio.

### Matriz de concorrentes
1. Use as mesmas linhas para todo concorrente: cliente-alvo, jobs centrais cobertos, 5–8 funcionalidades decisivas (sim / parcial / não / desconhecido), preço de entrada e unidade de cobrança (por usuário, por profissional, por unidade), plano gratuito ou teste, integrações, canais, links de evidência.
2. Escolha funcionalidades pelo que os clientes usam para decidir, não pelo que é fácil comparar; inclua uma funcionalidade em que só você pretende ser melhor.
3. Adicione uma coluna "evidência de fraqueza" com trechos curtos e atribuídos de avaliações ou links de fóruns de suporte.
4. Classifique concorrentes por sobreposição de cliente e job (Nível 1 é o mais próximo). Analise o Nível 1 a fundo e o Nível 3 em uma linha.
5. Atualize a matriz pelo menos uma vez por trimestre.

### Dimensionamento de mercado (TAM / SAM / SOM)
1. Defina os três termos no brief: TAM = demanda total da categoria; SAM = a parte alcançável com seu produto, geografia e canal; SOM = o que você pode realisticamente conquistar num horizonte declarado (3 anos por padrão).
2. Calcule sempre de baixo para cima como número principal: `clientes alcançáveis x taxa de adoção x preço anual`. Exemplo: lista de consultórios da especialidade e cidade-alvo x parcela que vai trocar x preço anual.
3. Use de cima para baixo apenas como checagem de sanidade; um número só de cima para baixo é `ESTIMATE, weak`.
4. Mostre uma faixa baixo / base / alto, nunca um número único; varie o insumo mais incerto (geralmente adoção e preço).
5. Declare a unidade (BRL por ano, por conta) e o ano dos dados.
6. Nunca afirme SOM como percentual do TAM sem um caminho (canal, capacidade de vendas, churn) para chegar lá.
7. Para um produto de nicho, diga claramente se o mercado é pequeno mas suficiente (por exemplo um negócio lucrativo solo ou de time pequeno); dimensione para a decisão, não para um slide de investidor.

### Posicionamento e preço
1. Escreva a declaração de posicionamento em uma frase e teste contra cada concorrente de Nível 1: se eles poderiam dizer o mesmo, não é diferencial.
2. Prefira diferenciar por segmento, fluxo de trabalho ou restrição regional (no Brasil: TISS, NFS-e, WhatsApp, LGPD, PIX) a quantidade de funcionalidades.
3. Registre as âncoras de preço dos concorrentes e proponha 2–3 hipóteses de preço com o teste de cada uma; nunca fixe o preço só com pesquisa.
4. Separe "quem paga" de "quem usa" (dono da clínica vs médico vs recepção).

### Higiene da saída
1. Mantenha o brief em 2–4 páginas; coloque notas brutas num apêndice ou em `docs/product/research/`.
2. Abra com a recomendação (go / go mais estreito / no-go / precisa de evidência) e os três fatos que a sustentam.
3. Termine com a tabela de suposições e os próximos experimentos.

### Entrevistas e evidência primária
1. Prefira 5–10 conversas curtas com usuários-alvo reais a mais pesquisa de gabinete quando esta parar de trazer informação nova.
2. Pergunte sobre a última vez que o problema aconteceu, o que fizeram, o que custou e o que tentaram; não pergunte se comprariam.
3. Entreviste clientes que trocaram entre produtos e os que ficaram com a planilha; eles explicam os critérios reais de decisão.
4. Guarde as notas sem identificadores pessoais além do que a pessoa autorizou, e diga isso no brief.
5. Trate a intenção declarada de pagar como evidência fraca; um sinal, um piloto ou uma carta de intenção assinada são mais fortes.

### Modelo do brief
```markdown
# Market brief: <product>  (date, author)
## Recommendation  (go | go narrower | no-go | need evidence) + 3 driving facts
## Question and decision this informs
## Customer and jobs  (segment, jobs, current workaround, evidence grade)
## Alternatives  (matrix: tier, target, features, price + date, source)
## Market size  (bottom-up formula, low/base/high, top-down check, sources)
## Positioning and differentiation  (statement, 2-3 differentiators, price hypotheses)
## Assumptions to validate  (assumption, risk, cheapest test, owner)
## Sources  (url, date accessed, grade)
```

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Existe um brief de mercado escrito ou equivalente | procurar em `docs/`, README, wiki seções de concorrentes e mercado | medium |
| 2 | Concorrentes estão nomeados, incluindo substitutos (planilha, papel) | ler a seção de concorrentes; contar alternativas nomeadas | medium |
| 3 | Afirmações como "sem concorrentes" ou "líder de mercado" estão ausentes ou provadas | grep dessas frases em docs e pitch | high |
| 4 | Todo número tem fonte e data | varrer por números sem link | medium |
| 5 | Fatos, estimativas e suposições estão rotulados | procurar rótulos ou uma lista de suposições | medium |
| 6 | O tamanho de mercado é de baixo para cima, com faixa | achar a fórmula e os insumos | medium |
| 7 | O TAM não é usado como previsão de receita | checar documentos financeiros ou de pitch | high |
| 8 | Preços de concorrentes registrados com data e com menos de 6 meses | ler as datas da matriz | low |
| 9 | O diferencial está declarado e não é copiável em um mês | ler o posicionamento; comparar com o Nível 1 | medium |
| 10 | O segmento-alvo e o pagador estão identificados | ler a seção de cliente | high |
| 11 | Jobs e solução paliativa atual vêm de evidência, não de invenção | checar notas de entrevista ou links | medium |
| 12 | Código e roadmap refletem o diferencial (funcionalidades existem ou estão planejadas) | mapear cada diferencial a um módulo, issue ou item de roadmap | high |
| 13 | Uma decisão resultou da pesquisa (segmento escolhido, funcionalidades cortadas, preço definido) | comparar o brief com o escopo do MVP e a página de preços | medium |
| 14 | O brief foi atualizado nos últimos 6 meses | datas dos arquivos, git log do documento | low |
| 15 | Restrições regionais (LGPD, TISS, NFS-e, reguladores) foram checadas em fontes | procurá-las no brief | high onde regulado |

## Plano: o que este departamento entrega
- **foundation:** pergunta de pesquisa, lista de alternativas, jobs do segmento principal, dimensionamento de baixo para cima com faixa, tabela de suposições. Aceite: uma decisão go / estreitar / no-go está registrada.
- **mvp:** matriz completa de concorrentes (Nível 1 a fundo), declaração de posicionamento, 2–3 hipóteses de preço com testes, resumo das primeiras 5–10 conversas com clientes.
- **growth:** atualização trimestral da matriz, notas de ganho/perda, resultados de experimentos de preço, dimensionamento de expansão de segmento.
- **Decisões que o usuário precisa tomar:** segmento principal (especialidade e porte), quem paga, modelo de preço (por profissional vs por clínica), limite de tempo. Recomendação: o segmento mais estreito que você consiga alcançar pessoalmente.
- **Dependências:** recebe restrições dos departamentos `brasil` e `seguranca-conformidade`; fornece segmento, jobs e riscos para `definir-mvp`, `jornadas-usuario`, `priorizar`.

## Anti-padrões
- "1% de um mercado de US$ X bilhões": substitua por uma contagem de baixo para cima de clientes alcançáveis.
- Copiar a lista de funcionalidades de um concorrente como plano: escolha as funcionalidades decisivas e um diferencial.
- Declarar "sem concorrentes": liste substitutos e o status quo.
- Tratar o ranking de um site de avaliações como participação de mercado: ele mede avaliações, não clientes.
- Reaproveitar o brief do ano passado sem redatar os preços.
- Pesquisa sem decisão: declare a decisão primeiro.
- Preços e prints sem data: sempre registre a data.
- Citar um relatório de mercado sem checar o método.

## Passagens de bastão
- Recebe a voz real do cliente depois, de `feedback-clientes`, para atualizar o brief.
- Alimenta `definir-mvp` com segmento, jobs, riscos e posicionamento.
- Alimenta `jornadas-usuario` com hipóteses de persona e soluções paliativas.
- Alimenta `priorizar` com diferenciais e funcionalidades obrigatórias (Kano must-be).
- Recebe restrições legais e setoriais dos departamentos `brasil` e `seguranca-conformidade`.

## Fontes
- [Atlassian: Competitive analysis guide](https://www.atlassian.com/teams/marketing/guide/competitive-analysis) — passos, lista de concorrentes em três níveis, o que comparar, atualização trimestral, entrevistas com clientes e sites de avaliação como fontes.
- [TechCrunch: How to calculate your startup's TAM, SAM and SOM](https://techcrunch.com/2022/03/09/how-to-calculate-your-startups-tam-sam-and-som/) — definições, de cima para baixo vs de baixo para cima, armadilhas (estimativas infladas, números não verificados).
- [Strategyn: Jobs to be Done](https://strategyn.com/jobs-to-be-done/) — jobs sem solução, mapa do job, resultados desejados.
- [NN/g: Personas vs. Jobs-to-Be-Done](https://www.nngroup.com/articles/personas-jobs-be-done/) — como jobs e personas se complementam.
- [Atlassian: Product brief](https://www.atlassian.com/agile/product-management/product-brief) — evidências, suposições e perguntas abertas num brief.
