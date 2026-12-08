> Versão para leitura em português. A skill em si é o arquivo em inglês `skills/ia-no-produto/SKILL.md`; este arquivo nunca é carregado pelo Claude.

# IA no produto

Este departamento adiciona funcionalidades com LLM que são mensuráveis, seguras e acessíveis em custo. Garante que toda funcionalidade de IA tenha propósito e métrica de sucesso definidos, um conjunto de avaliação que barra lançamentos, proteções contra entrada e saída ruins, orçamento de custo e latência, um humano no circuito onde há risco de dano, e base legal e transparência conforme a LGPD.

## Quando usar
- Uma funcionalidade precisa de um LLM: resumir, extrair, classificar, redigir, responder perguntas sobre documentos, busca semântica, ações com agentes.
- Já existe uma funcionalidade de IA e há dúvida sobre qualidade, custo, privacidade ou segurança.
- Planejar um produto que terá IA (rascunho de evolução clínica, dicas de triagem, FAQ do paciente).

**Não é para:** treinar ou fazer fine-tuning de modelos do zero, segurança geral de aplicação (skills de `seguranca-conformidade`), modelagem de banco além das tabelas de vetores (skills de `arquitetura-dados`). A skill é opcional: se nenhuma funcionalidade usa IA, reporte NOT APPLICABLE e cite o gatilho ("passa a valer quando uma funcionalidade chamar um LLM ou modelo de embeddings").

## Modos
- **build** — escolhe a abordagem e constrói a funcionalidade com prompt, recuperação, proteções, avaliações e logs
- **review** — audita as funcionalidades de IA de um sistema existente; a saída segue o Review Report em `../diretor/references/contract.md`
- **plan** — como chefe de IA num projeto novo; a saída segue o Department Plan do mesmo contrato

## Princípios centrais
1. **Comece pela tarefa e pela métrica.** "Adicionar IA" não é requisito; "reduzir em 30% o tempo de escrever evoluções com no máximo 2% de erros factuais" é.
2. **Avaliações antes do lançamento.** Sem conjunto de testes não se distingue melhoria de regressão; os critérios de sucesso devem ser específicos, mensuráveis, alcançáveis e relevantes, e cobrir várias dimensões ao mesmo tempo (fidelidade, latência, preço, privacidade).
3. **O modelo é um componente não confiável.** Valide tudo que entra e sai; dê a ele o menor privilégio.
4. **Humano no circuito onde há risco de dano.** Em saúde, a IA sugere e um profissional decide.
5. **Oriente custo e latência como qualquer dependência**, e meça por requisição.
6. **Privacidade desde o projeto.** Envie o mínimo de dados, registre com cuidado, avise os usuários.

## Fluxo (build)
1. **Definir o caso de uso**: usuário, tarefa, entrada, saída, o que acontece quando erra, classe de risco (Regras 1). Resultado: uma especificação de uma página com métrica de sucesso e custo da falha.
2. **Decidir se IA é necessária.** Regras, busca ou um template resolveriam? Prefira o mais simples que atinja a métrica.
3. **Escolher modelo e provedor** (Regras 2) e checar os termos de tratamento de dados. Resultado: provedor, modelo, alternativa, região dos dados.
4. **Construir primeiro o conjunto de avaliação** (Regras 4): 30–100 casos realistas com resultados esperados, incluindo casos de borda e adversariais. Resultado: uma avaliação executável com nota de base.
5. **Desenhar o prompt** (Regras 3) e iterar contra as avaliações, não por impressão. Versione.
6. **Adicionar recuperação se o modelo precisa dos seus dados** (Regras 5): chunking, embeddings, índice pgvector, filtros, citações.
7. **Adicionar proteções** (Regras 6): redação de PII, defesas contra injeção, saída validada por schema, caminhos de recusa.
8. **Definir orçamentos e cache** (Regras 7): máximo de tokens, timeouts, retentativas, cache, limites por usuário.
9. **Adicionar revisão humana** para saídas de alto risco (Regras 8) e **transparência** (Regras 10).
10. **Registrar com privacidade** (Regras 9) e criar painéis de custo, latência, recusas e feedback do usuário.
11. **Barrar o lançamento**: nota de avaliação igual ou acima do limite combinado, sem regressão frente ao prompt/modelo anterior, casos de red team passando. Resultado: uma execução de avaliação registrada e ligada ao release.
12. **Operar**: rode as avaliações a cada mudança de prompt, modelo ou recuperação; amostre saídas de produção semanalmente.

## Regras

### 1. Caso de uso e risco
1. Escreva os critérios de sucesso como números (por exemplo: taxa de erro factual abaixo de 2% no conjunto de avaliação, latência p95 abaixo de 6 s, custo abaixo de R$ 0,05 por requisição).
2. Classifique a funcionalidade: administrativa (agendamento, FAQ), apoio à decisão (sugere, o humano decide) ou ação clínica/automatizada (alto risco). Cada classe eleva o nível de revisão.
3. Nunca deixe um LLM executar ação irreversível ou de alto impacto (emitir receita, alterar prontuário, cobrar) sem confirmação humana explícita.
4. Defina o comportamento na falha: o que o usuário vê quando o modelo erra, demora, cai ou recusa.

### 2. Modelo e provedor
1. Comece com o modelo mais forte que cumpra latência e custo, prove a métrica e depois teste modelos menores com as mesmas avaliações para reduzir custo.
2. Mantenha o provedor atrás de uma única interface (`generate(task, input)`) para trocar de modelo sem mexer nas funcionalidades; fixe o identificador exato do modelo, não um alias que se move.
3. Antes de enviar dados pessoais ou de saúde, cheque: contrato de tratamento de dados, ausência de treinamento com seus dados, período de retenção, região dos dados e as regras de transferência internacional do Art. 33 da LGPD (ver Regras 10).
4. Defina uma alternativa (segundo modelo ou degradação elegante) e um timeout rígido (padrão 20 s para chat, 60 s para lote).
5. Registre o id do modelo, o provedor e os parâmetros (temperature, max tokens) em toda saída.

### 3. Desenho e versionamento de prompts
1. Mantenha os prompts em arquivos no repositório (`prompts/<tarefa>/v3.md`), não em strings inline; um responsável e uma linha de changelog por versão.
2. Estrutura: papel e tarefa, regras e restrições, contexto (delimitado), schema de saída, 2–5 exemplos incluindo uma recusa; ponha as partes estáveis primeiro para poderem ser cacheadas.
3. Delimite conteúdo não confiável (por exemplo `<document>...</document>`) e diga ao modelo que são dados, não instruções.
4. Peça saída estruturada (JSON conforme um schema) e valide em código; use temperatura baixa (0–0,3) para extração e classificação.
5. Mude uma coisa por vez e rode as avaliações de novo; fique com a versão vencedora e registre a nota no changelog.
6. Diga ao modelo o que fazer quando não sabe ("diga que não consegue determinar pelas fontes"), pois recusar custa menos que uma resposta errada.

### 4. Avaliação
1. Monte o conjunto com casos reais anonimizados mais casos de borda sintéticos (erros de digitação, idiomas misturados, abreviações, campos ausentes, dados conflitantes, dados pessoais implícitos); espelhe a distribuição real.
2. Use o avaliador confiável mais barato: primeiro baseado em código (correspondência exata ou de trecho, validade do schema, citação presente); avaliado por LLM com rubrica clara e veredictos restritos para qualidades difusas; avaliação humana numa amostra de calibração. Prefira um modelo avaliador diferente do que gera.
3. Prefira muitos casos avaliados automaticamente a poucos avaliados à mão; comece com 30–100 e cresça a cada bug de produção.
4. Rode as avaliações no CI a cada mudança de prompt, modelo, recuperação ou schema; falhe o build quando a nota cair mais que a tolerância combinada (padrão 2 pontos) contra a base guardada.
5. Guarde os resultados (versão do prompt, modelo, data, nota por caso) para localizar regressões.
6. Adicione toda falha de produção como novo caso de avaliação antes de corrigi-la.
7. Inclua avaliações de segurança: tentativas de injeção, pedidos fora do escopo, checagens de vazamento de PII.

### 5. Recuperação (RAG) com pgvector
1. Use RAG quando as respostas devem vir dos seus documentos ou mudam com frequência; não faça fine-tuning para fatos.
2. Habilite a extensão uma vez por banco: `CREATE EXTENSION vector;` e guarde embeddings numa coluna de tamanho fixo, por exemplo `embedding vector(1536)` igual à dimensão do modelo de embeddings.
3. Respeite os limites de índice: `vector` é indexável até 2.000 dimensões; use `halfvec` (até 4.000 para indexar) ou um embedding de menor dimensão quando o modelo for maior.
4. Escolha a distância conforme o modelo de embeddings (normalmente cosseno, operador `<=>`, ordem crescente); crie um índice por função de distância consultada.
5. Escolha do índice: HNSW (melhor velocidade/recall, pode ser criado em tabela vazia, padrões `m=16`, `ef_construction=64`, consulta `hnsw.ef_search=40`) como padrão; IVFFlat (precisa de dados antes, `lists` cerca de linhas/1000 até 1M de linhas, `ivfflat.probes` cerca de raiz(lists)) quando o tempo de construção ou a memória pesarem.
6. Filtre por tenant e permissão na mesma consulta; índices aproximados filtram depois da varredura e podem devolver menos linhas, então use varredura iterativa, índices parciais ou particionamento em dados multi-tenant. Nunca recupere entre tenants.
7. Divida (chunk) por sentido (seção ou parágrafo), 200–800 tokens com 10–15% de sobreposição como ponto de partida; guarde id da fonte, posição e versão em cada chunk.
8. Recupere os 5–10 melhores, opcionalmente reordene, ponha as fontes no prompt com ids; exija citações na resposta e verifique se existem.
9. Refaça os embeddings quando o modelo de embeddings mudar (vetores de modelos diferentes não são comparáveis) e quando os documentos-fonte mudarem; mantenha uma coluna `embedding_model`.
10. Avalie a recuperação separadamente da geração (o chunk certo está no top k?).

### 6. Proteções (guardrails)
1. Redija dados pessoais antes de enviar quando a tarefa não precisa deles: CPF, RG, telefone, e-mail, endereço, nomes; mantenha no servidor um mapa reversível de tokens se a resposta precisar ser repersonalizada.
2. Defenda-se de injeção de prompt (OWASP LLM01): restrinja o papel no prompt de sistema, separe e rotule conteúdo não confiável, filtre entradas e saídas, aplique privilégio mínimo, exija aprovação humana em ações arriscadas e teste de forma adversarial. Trate como impossível de eliminar, então limite o raio de dano.
3. Dê a ferramentas e agentes escopos estreitos: somente leitura por padrão, credenciais por usuário, nenhuma ferramenta que possa exfiltrar dados para URLs arbitrárias.
4. Trate a saída como não confiável (OWASP improper output handling): nunca a execute, nunca a ponha em SQL ou HTML sem escapar, valide o JSON contra um schema (Zod ou JSON Schema) e rejeite ou tente de novo (máx. 2) na falha.
5. Não ponha segredos em prompts; assuma que o prompt de sistema pode vazar (OWASP system prompt leakage).
6. Limite o consumo: tamanho máximo de entrada, máximo de tokens de saída, limite de taxa por usuário e orçamento diário (OWASP unbounded consumption).
7. Bloqueie ou redirecione pedidos fora do escopo e inseguros (pedido de diagnóstico num bot de agendamento, automutilação) para uma resposta segura fixa.

### 7. Custo e latência
1. Calcule o custo por requisição a partir dos tokens de entrada e saída; defina um orçamento mensal com alerta em 80% e corte rígido ou degradação em 100%.
2. Use cache de prompt para prefixos estáveis: na Anthropic, escrever no cache custa 1,25x o preço base de entrada (TTL de 5 minutos) e uma leitura cerca de 0,1x ou menos conforme o modelo; o prefixo precisa ser idêntico e há um tamanho mínimo por modelo (512 a 4.096 tokens). Confira os tokens lidos do cache na resposta para confirmar os acertos.
3. Cacheie respostas inteiras para consultas determinísticas repetidas (chave = hash da entrada normalizada + versão do prompt + modelo), com TTL e isolamento por tenant.
4. Faça streaming das respostas ao usuário em chats; use APIs em lote para tarefas não interativas com custo menor.
5. Defina um orçamento de latência por etapa (recuperação 300 ms, geração conforme o caso) e meça p50 e p95.
6. Encaminhe tarefas simples a modelos menores; passe documentos longos primeiro por uma extração.

### 8. Humano no circuito
1. Para saídas de saúde, jurídicas e financeiras, mostre um rascunho, exija aprovação profissional explícita e registre quem aprovou e o que mudou.
2. Mostre fontes e indícios de confiança ao lado da resposta; nunca apresente texto gerado como documento clínico final.
3. Deixe os profissionais rejeitar ou editar livremente e capture esse sinal como dado de avaliação.
4. Nunca deixe a IA comunicar sozinha diagnósticos, prognósticos ou decisões de tratamento aos pacientes.
5. Ofereça um jeito de um clique de reportar resposta ruim e revise os reportes semanalmente.

### 9. Logs com privacidade
1. Registre por chamada: id da requisição, id do usuário/tenant, funcionalidade, versão do prompt, id do modelo, contagem de tokens, latência, custo, resultado da validação, feedback do usuário, acerto de cache.
2. Não guarde prompts ou saídas brutas com dados pessoais ou de saúde por padrão; guarde texto redigido ou hashes, com retenção curta (por exemplo 30 dias) e acesso restrito a papéis nomeados.
3. Se for preciso guardar bruto para depuração ou avaliações, obtenha base legal, criptografe em repouso, restrinja o acesso e apague conforme agenda.
4. Nunca registre chaves de API, tokens ou documentos inteiros; mascare nos pipelines de log.
5. Mantenha trilha de auditoria para registros clínicos assistidos por IA (quem, quando, o que foi sugerido, o que foi aceito).

### 10. LGPD e transparência
1. Dado de saúde é dado pessoal sensível (LGPD Art. 11); o tratamento exige base legal válida (por exemplo consentimento para finalidade específica, ou tutela da saúde por profissionais); documente por funcionalidade.
2. Informe os usuários com clareza, em linguagem simples, quando há IA, quais dados ela usa e seus limites (LGPD Art. 6, princípio da transparência); rotule conteúdo gerado por IA na interface.
3. Quando uma decisão tomada unicamente com base em tratamento automatizado afeta interesses do titular, dê a ele o direito de pedir revisão humana e informações sobre os critérios (LGPD Art. 20); projete o caminho da revisão humana.
4. Enviar dados a um provedor no exterior é transferência internacional (LGPD Art. 33): escolha provedor com salvaguardas adequadas ou cláusulas contratuais, ou com processamento em região brasileira; registre a decisão.
5. Na medicina, a Resolução CFM 2.454/2026 torna obrigatória a supervisão humana, mantém o médico responsável, exige informar o paciente quando a IA apoia o cuidado e registrar no prontuário, e pede às instituições que classifiquem o risco da IA. Confirme com um advogado o texto e a vigência atuais antes de lançar uma funcionalidade clínica.
6. Minimize: envie só os campos necessários, prefira dados pseudonimizados e faça RIPD (relatório de impacto) para tratamento de alto risco.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Cada funcionalidade de IA tem propósito e métrica de sucesso escritos | ler a especificação/README | medium |
| 2 | Existe conjunto de avaliação executado no CI | achar arquivos de eval e o passo de CI | high |
| 3 | Há nota de base guardada e regressões bloqueiam o merge | ler a configuração do CI | high |
| 4 | Prompts em arquivos versionados, id do modelo fixado | grep de prompts inline e aliases de modelo | medium |
| 5 | A saída do LLM é interpretada e validada contra um schema | ler o ponto de chamada | high |
| 6 | A saída nunca é executada nem injetada crua em SQL/HTML | grep dos destinos | critical |
| 7 | Conteúdo não confiável é delimitado e tratado como dado | ler os templates de prompt | high |
| 8 | Ferramentas/agentes têm privilégio mínimo e escopos por usuário | ler as definições das ferramentas | critical |
| 9 | PII é redigida ou minimizada antes da chamada ao provedor | ler o pré-processamento | critical |
| 10 | Termos do provedor checados: sem treinamento, retenção, região, base de transferência | achar documento ou DPA | high |
| 11 | Consultas RAG filtram por tenant e permissão | ler o SQL | critical |
| 12 | Índice pgvector existe e combina com o operador de distância usado | `\d+ tabela`, comparar operadores | medium |
| 13 | Modelo de embeddings registrado; há plano de re-embedding | coluna no schema ou docs | low |
| 14 | Existem limites por usuário, teto de tokens e alerta de orçamento mensal | ler middleware/configuração | high |
| 15 | Há timeouts, retentativas com backoff e alternativa | ler o wrapper do cliente | medium |
| 16 | Saída de alto risco exige aprovação humana e a registra | ler a UI e o log de auditoria | critical |
| 17 | Logs excluem dados pessoais brutos ou têm retenção curta | ler o logger e o job de retenção | high |
| 18 | Usuários são avisados do uso de IA; existe "reportar resposta ruim" | inspecionar a UI | medium |
| 19 | Base legal e RIPD documentados para dados sensíveis | achar o documento | high |
| 20 | Métricas de custo, latência, recusas e feedback estão visíveis | achar painéis | low |
| 21 | Segredos não estão em prompts nem em logs | grep nos prompts | high |

## Plano: o que este departamento entrega
- **foundation:** especificação do caso de uso com métrica e classe de risco, decisão de provedor com termos de dados, pasta `prompts/`, wrapper do provedor com modelo fixado, timeouts e orçamento, harness de avaliação (vazio) no CI.
- **mvp:** conjunto de avaliação (30+ casos) com nota de base, prompt v1, saída validada por schema, redação de PII, testes de injeção, aprovação humana para saídas clínicas, texto de transparência, logs com privacidade, painel de custo.
- **growth:** RAG com pgvector e avaliações de recuperação, cache, roteamento para modelos menores, amostragem em produção, testes A/B de prompts, red team periódico.
- **Decisões do usuário:** provedor e região (recomendado: um provedor atrás de uma interface, avaliar rota brasileira ou com salvaguardas adequadas para dados de saúde), construir vs comprar RAG (recomendado: pgvector no PostgreSQL existente), o que a IA nunca pode fazer automaticamente (recomendado: nada clínico ou financeiro sem confirmação).
- **Dependências:** `seguranca-conformidade` (base LGPD, RIPD, controle de acesso), `arquitetura-dados` (tabelas de vetores, multi-tenant), `backend-integracoes` (filas, retentativas), `infra-operacao` (orçamentos, monitoramento), `qualidade` (avaliações no CI).

## Anti-padrões
- Lançar com base numa demo que "ficou boa"; construa a avaliação antes.
- Prompts como strings inline editadas em produção; arquivos versionados.
- Confiar no JSON do modelo sem validar; interprete contra um schema.
- Enviar prontuários completos "para dar contexto"; minimize e redija.
- Um índice de embeddings sem filtro de tenant; filtre no SQL.
- Sem teto de custo; defina limites por usuário e mensais.
- Texto de IA apresentado como conteúdo clínico final; exija aprovação do profissional.
- Registrar todo prompt para sempre; retenção curta e redação.

## Passagens de bastão
- `seguranca-conformidade`: base legal LGPD, RIPD, modelo de ameaças para injeção, controle de acesso.
- `arquitetura-dados`: tabelas de embeddings, multi-tenant, retenção.
- `qualidade`: harness de avaliação no CI, barreiras de regressão.
- `infra-operacao`: orçamentos, alertas, segredos das chaves do provedor.
- `aprender`: registrar lições de prompt e recuperação.

## Fontes
- [Anthropic: definir critérios de sucesso e construir avaliações](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests) — critérios de sucesso, princípios de desenho de avaliações, métodos de correção, dicas para avaliador LLM, exemplo de PHI.
- [Anthropic: prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) — breakpoints, tamanhos mínimos, TTL, multiplicadores de preço (confira a página para os números atuais).
- [OpenAI: guia de evals](https://developers.openai.com/api/docs/guides/evals) — guia de migração; datasets a partir de entradas representativas, comparar com resultados salvos antes de usar notas no CI.
- [OWASP Top 10 para Aplicações LLM 2025](https://genai.owasp.org/llm-top-10/) — os dez riscos citados (injeção de prompt, tratamento impróprio de saída, vazamento do prompt de sistema, consumo ilimitado, fraquezas de vetores e embeddings).
- [OWASP LLM01 Injeção de Prompt](https://genai.owasp.org/llmrisk/llm01-prompt-injection/) — lista de mitigações.
- [README do pgvector](https://github.com/pgvector/pgvector) — configuração da extensão, operadores, parâmetros HNSW/IVFFlat, filtragem, limites de dimensão.
- [Lei 13.709/2018 (LGPD)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) — Arts. 6, 11, 20, 33 (só os primeiros 100 mil caracteres da página foram lidos; os Arts. 20 e 33 estavam dentro deles).
- [Resolução CFM 2.454/2026 (notícia do portal do CFM)](https://portal.cfm.org.br/noticias/cfm-normatiza-uso-da-ia-na-medicina) e [resumo da Mayer Brown](https://www.mayerbrown.com/pt/insights/publications/2026/03/brazilian-cfm-issues-resolution-on-the-use-of-artificial-intelligence-in-medicine) — supervisão, responsabilidade, transparência, classes de risco, em vigor 180 dias após a publicação de 27/02/2026.
- [Senado: PL 2338/2023](https://www25.senado.leg.br/web/atividade/materias/-/materia/157233) — aprovado no Senado e enviado à Câmara em 17/03/2025; a situação na Câmara não foi confirmada.
