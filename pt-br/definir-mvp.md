> Versão para leitura em português. A skill em si é o arquivo em inglês `skills/definir-mvp/SKILL.md`; este arquivo nunca é carregado pelo Claude.

# Definir o MVP

Este departamento decide o que a primeira versão contém, o que deixa de fora de propósito e como o time saberá que funcionou. Garante um product brief de uma a duas páginas com declaração do problema, usuário-alvo nomeado, suposições ordenadas, escopo delimitado com lista do que está fora, critérios de sucesso mensuráveis e um plano em fases.

## Quando usar
- Começar um produto, módulo ou funcionalidade grande novos.
- O escopo está crescendo e alguém precisa cortar.
- É preciso um brief, esboço de PRD ou roadmap.
- Auditar um produto existente: o escopo ainda corresponde ao problema e às métricas?

**Não é para:** dados de concorrentes e mercado (`pesquisar-mercado`); ordenar itens dentro de um escopo (`priorizar`); dimensionar e agendar (`estimar`); fluxos e telas (`jornadas-usuario`, `design-ui`); arquitetura (`arquitetura-dados` e outros departamentos).

## Modos
- **build** — produz `docs/product/product-brief.md` e uma lista de escopo em fases.
- **review** — audita o brief, roadmap, issues e specs em docs/ do produto e como o código os reflete; a saída segue o Review Report em `../diretor/references/contract.md`
- **plan** — como chefe de definição de produto num projeto novo; a saída segue o Department Plan do mesmo contrato

## Princípios centrais
1. **Comece pelo problema, não pela solução.** O brief nomeia quem sofre, como, e quanto custa, antes de qualquer funcionalidade aparecer.
2. **MVP é um experimento.** Seu propósito é aprendizado validado sobre a suposição mais arriscada, não um produto pequeno. Progresso se mede pelo que foi aprendido e comprovado.
3. **Tempo fixo, escopo flexível.** Defina um appetite (quanto tempo o problema vale) primeiro, depois modele a solução para caber; não estime uma lista de desejos sem fim.
4. **O que está fora do escopo importa tanto quanto o que está dentro.** Uma lista explícita de "não agora" evita crescimento silencioso.
5. **Segurança e lei não são funcionalidades opcionais.** Em saúde, finanças e setor público, a conformidade mínima e a segurança dos dados pertencem ao MVP, não ao growth.

## Fluxo (build)
1. **Ler o Project Profile e qualquer brief de mercado.** Não refaça perguntas já respondidas.
2. **Escrever a declaração do problema:** "<Usuário> tem dificuldade com <situação> porque <causa>, o que custa <tempo/dinheiro/risco>." Acrescente evidências (entrevistas, chamados, dados) e sua nota. Resultado: 3–5 frases, sem palavras de solução.
3. **Nomear o usuário-alvo** da versão 1: uma persona principal, um comprador econômico se for diferente, e quem explicitamente não é atendido ainda.
4. **Declarar o job e o resultado desejado** de forma mensurável ("a recepção confirma consultas do dia seguinte em menos de 2 minutos por paciente").
5. **Listar suposições** (valor, usabilidade, viabilidade técnica, viabilidade de negócio) e ordenar por risco (impacto se errada x incerteza). Marque as 1–3 mais arriscadas como suposições de salto de fé.
6. **Desenhar o teste mais barato** para cada suposição de salto de fé (entrevista, concierge, protótipo clicável, landing page, fatia vertical fina). Resultado: um teste com limite de aprovado/reprovado.
7. **Definir o appetite:** small batch (1–2 semanas) ou big batch (cerca de 6 semanas) por aposta, ou um calendário explícito para todo o MVP.
8. **Desenhar o escopo do MVP** como uma fatia fina de ponta a ponta do job principal. Escreva a lista do que entra (capacidades, não telas) e a lista do que fica fora com motivo e gatilho de revisão.
9. **Definir métricas de sucesso** (ver Regras) com linha de base, meta e data.
10. **Dividir em fases e marcos:** foundation / mvp / growth, cada marco terminando em algo que um usuário consegue fazer ou numa decisão.
11. **Registrar riscos e perguntas abertas**; obtenha aprovação explícita do usuário para o brief antes de alimentar outros departamentos.

## Regras
### Problema e usuário
1. Escreva o problema sem citar funcionalidade, tecnologia ou tela.
2. Nomeie um usuário principal para o MVP; "clínicas" é um mercado, "equipe de recepção de clínicas com 1–3 médicos" é um usuário.
3. Separe usuário, comprador e aprovador quando forem diferentes (o dono da clínica paga, a recepcionista usa).
4. Anexe evidência a cada afirmação, com nota de fato / estimativa / suposição; uma crença não testada entra como suposição.
5. Escreva também os não-objetivos na seção do problema, por exemplo "não substituir o ERP do hospital".

### Suposições e validação
1. Ordene as suposições por (impacto se falsa) x (incerteza); teste as principais primeiro.
2. Toda suposição de salto de fé recebe um teste com métrica, tamanho de amostra ou janela de tempo e regra de decisão ("se menos de 5 em 10 marcarem uma segunda consulta, estreitar o segmento").
3. Prefira testes que levem dias, não semanas: fake door, serviço concierge, back-office manual, protótipo.
4. Registre o resultado de cada teste no brief; mate ou pivote abertamente quando um teste falhar.

### Escopo
1. Defina o escopo como fatia vertical: o usuário consegue completar o job principal de ponta a ponta, mesmo que de forma tosca.
2. Expresse o escopo como capacidades ("o paciente agenda online e recebe confirmação") e não como telas ou tabelas.
3. Mantenha uma lista explícita do que está fora do escopo: cada linha tem um motivo (não necessário para o job, custo alto, não comprovado) e um gatilho de revisão (métrica ou data).
4. Trate itens obrigatórios e de conformidade (autenticação, backup, trilha de auditoria, noções básicas de LGPD para dados pessoais, regras fiscais ou de prontuário obrigatórias do setor) como dentro do escopo; cite qual regra os exige.
5. Limite o MVP a 3–5 capacidades; se houver mais, a fatia não está fina o bastante.
6. Faça uma passada de corte: para cada item do escopo pergunte "os primeiros 10 usuários conseguiriam ter sucesso sem ele, usando um paliativo manual?" e corte quando sim.
7. Use um appetite e depois reduza o escopo para caber; se o trabalho não cabe na janela de tempo, corte escopo ou pare, não estenda por padrão.
8. Qualquer mudança de escopo após a aprovação é registrada no brief com data e motivo.

### Métricas de sucesso
1. Escolha uma métrica principal de resultado e no máximo 3 de apoio; totais de vaidade (cadastros, visualizações) não contam sozinhos.
2. Cada métrica tem definição (fórmula), linha de base, meta, janela e fonte de dados, por exemplo "clínicas ativas semanais: clínicas com pelo menos 10 consultas criadas numa janela de 7 dias".
3. Inclua uma métrica de aprendizado ligada à suposição mais arriscada (retenção na semana 4, parcela de consultas agendadas online).
4. Defina antes a regra de parar/continuar: qual resultado significa perseverar, mudar de rumo ou parar.
5. Garanta que a métrica possa ser medida pelo próprio MVP (eventos e tabelas existem); liste a instrumentação como escopo.

### Fases e marcos
1. **foundation:** o que deve existir antes do primeiro usuário real (autenticação, ambientes, backups, base legal, instrumentação básica, repositório e CI).
2. **mvp:** a fatia fina mais a instrumentação de aprendizado, liberada para um pequeno grupo nomeado.
3. **growth:** o que se constrói após o sinal de aprendizado: escala, personas secundárias, integrações, sofisticação de cobrança.
4. Cada marco tem um resultado demonstrável ("3 clínicas piloto agendam consultas reais"), uma faixa de datas (não uma data única) e um responsável.
5. Inclua uma revisão go / no-go ao fim do mvp usando as métricas de sucesso.

### Modelo do brief
```markdown
# Product brief: <name>  (version, date, owner)
## Problem  (statement, evidence + grade, non-goals)
## Target user and buyer
## Job and desired outcome
## Assumptions  (ranked; leap-of-faith marked; test, threshold, result)
## Appetite and constraints  (time, team, budget, legal)
## MVP scope  (in: capabilities; out: item, reason, revisit trigger)
## Success metrics  (definition, baseline, target, window, source, stop/continue rule)
## Phases and milestones  (foundation | mvp | growth)
## Risks and open questions
## Approval  (who, date)
```

### Governança do brief
1. Mantenha um brief por produto ou aposta, versionado no repositório; linke-o no README.
2. Revise o brief ao fim de cada marco e a cada mudança de escopo; atualize a data e a versão.
3. Escreva perguntas abertas com responsável e prazo; uma pergunta aberta sem responsável é uma suposição escondida.
4. Compartilhe o brief com design, engenharia e, quando couber, suporte antes da aprovação; registre as objeções.
5. Mantenha detalhes de requisitos fora do brief; quando a aposta for aprovada, mova-os para um PRD ou specs em `docs/`.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Existe um product brief ou equivalente e está atual | procurar em `docs/`, README, issues; checar datas | high |
| 2 | O problema está declarado sem solução e com evidência | ler a seção do problema | medium |
| 3 | Um único usuário principal está nomeado; comprador distinguido | ler a seção de usuário | high |
| 4 | Suposições listadas e ordenadas; a mais arriscada tem teste | ler a tabela de suposições | medium |
| 5 | Existe lista do que está fora do escopo, com motivos | procurar no brief e no roadmap | high |
| 6 | O código contém funcionalidades que não estão no brief | comparar módulos, rotas e tabelas com a lista do escopo | medium |
| 7 | Capacidades do escopo ausentes no código ou nas issues | mapear cada capacidade a código ou issue | high |
| 8 | Métricas de sucesso têm definição, linha de base, meta e janela | ler a seção de métricas | medium |
| 9 | As métricas são mensuráveis: eventos ou tabelas existem | grep de eventos de analytics e consultas | high |
| 10 | Regra de parar/continuar definida | ler o brief | low |
| 11 | Fases foundation / mvp / growth existem e têm marcos datados | ler o roadmap | medium |
| 12 | A conformidade obrigatória está no MVP, não adiada | checar contra regras do setor (LGPD, prontuário, fiscal) | critical se dados pessoais de saúde são tratados sem base legal; high nos demais casos |
| 13 | Mudanças de escopo são registradas | git log do brief, seção de mudanças | low |
| 14 | O MVP tem no máximo 3–5 capacidades ou uma justificativa | contar itens do escopo | medium |
| 15 | O appetite ou janela de tempo está declarado e não é estendido em silêncio | comparar datas planejadas e reais | medium |

## Plano: o que este departamento entrega
- **foundation:** declaração do problema, usuário-alvo, suposições ordenadas com testes, appetite, escopo preliminar com lista do que está fora. Aceite: o usuário aprova o brief.
- **mvp:** escopo final, métricas com lista de instrumentação, marcos, definição do grupo piloto, data da revisão go / no-go.
- **growth:** revisão das métricas após o lançamento, gatilhos de revisão resolvidos, pitches das próximas apostas.
- **Decisões que o usuário precisa tomar:** usuário principal, appetite (semanas), a única métrica de resultado, quais itens de conformidade são obrigatórios. Recomendação: o menor grupo de usuários que você consiga alcançar pessoalmente no primeiro mês.
- **Dependências:** `pesquisar-mercado` (segmento, posicionamento), `priorizar` (ordem dentro do escopo), `estimar` (dimensionamento contra o appetite), `jornadas-usuario` (fluxos), skills de conformidade.

## Anti-padrões
- "MVP" como um produto completo de baixa qualidade: defina o objetivo de aprendizado.
- Lista de funcionalidades sem problema: escreva o problema primeiro.
- O que está fora do escopo guardado na cabeça de alguém: escreva.
- Métricas escolhidas depois do lançamento: defina antes de construir.
- Adiar o básico legal para "depois": é trabalho de foundation.
- Estender o prazo quando o escopo não cabe: corte escopo ou pare.

## Passagens de bastão
- Alimenta `analytics-produto` com as definições das métricas e os eventos necessários para medi-las.
- Recebe segmento, jobs e posicionamento de `pesquisar-mercado`.
- Alimenta `priorizar` com as capacidades do escopo e as fases.
- Alimenta `estimar` com o escopo e o appetite.
- Alimenta `jornadas-usuario` com a persona principal e o job.
- Alimenta o plano mestre do diretor com fases e marcos.

## Fontes
- [The Lean Startup: Principles](https://theleanstartup.com/principles) — build-measure-learn, MVP como ferramenta de aprendizado, aprendizado validado, contabilidade da inovação.
- [Basecamp Shape Up, cap. 3: Set boundaries](https://basecamp.com/shapeup/1.2-chapter-03) — appetite vs estimativa, tempo fixo e escopo variável, small e big batches.
- [Atlassian: Product brief](https://www.atlassian.com/agile/product-management/product-brief) — seções do brief, problema primeiro, suposições e perguntas abertas, mantê-lo curto.
- [BMAD Method: Create a product brief](https://alexeyv.github.io/BMAD-METHOD/how-to/workflows/create-product-brief) — estrutura de resumo executivo, problema, solução, usuários, escopo do MVP, riscos.
- [Atlassian: Prioritization frameworks](https://www.atlassian.com/agile/product-management/prioritization-framework) — MoSCoW como forma de definir um MVP.
- [Wikipedia: MoSCoW method](https://en.wikipedia.org/wiki/MoSCoW_method) — definições de Must / Should / Could / Won't e armadilhas.
