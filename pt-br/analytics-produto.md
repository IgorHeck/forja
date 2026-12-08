> Versão para leitura humana. A skill em si é o arquivo em inglês `skills/analytics-produto/SKILL.md`; este arquivo não é carregado pelo Claude.

# Analytics de produto

Este departamento garante que o time consiga responder perguntas de produto ("as clínicas novas chegam ao primeiro agendamento?", "quem para de usar depois do segundo mês?") com dados confiáveis, coletados com o mínimo de dados pessoais e com base legal. Entrega um plano de tracking escrito, eventos consistentes, identidade com noção de tenant, um conjunto pequeno de métricas ligado a decisões e privacidade desde o desenho.

## Quando usar
- Escolher uma ferramenta de analytics ou decidir o que medir antes do lançamento.
- Escrever ou revisar um plano de tracking; adicionar eventos a uma funcionalidade.
- Definir ativação, retenção, funis, North Star e métricas de entrada.
- Auditar uma instalação existente: nomes de evento bagunçados, tenant ausente, dado pessoal em evento, dúvidas sobre banner de cookies.
- Montar dashboards para decisões de produto.

**Não é para:** saúde do sistema, logs, traces e alertas (`observabilidade`); mecânica de flags e experimentos (`feature-flags`); textos de consentimento, política de privacidade e bases legais em profundidade (`lgpd`); tráfego de busca e Search Console (`seo`); decidir o que construir a seguir (`priorizar`).

## Modos
- **build** — produz ou atualiza o plano de tracking, o wrapper `track()` tipado, a ligação de identidade/grupo, o bloqueio por consentimento e os primeiros dashboards.
- **review** — audita o analytics de um sistema existente; a saída segue o Review Report de `../diretor/references/contract.md`
- **plan** — como chefe de analytics de produto num projeto novo; a saída segue o Department Plan do mesmo contrato

## Princípios centrais
1. **Perguntas primeiro, eventos depois.** Todo evento serve a uma decisão nomeada; dado que ninguém consulta é custo e risco de privacidade.
2. **O plano de tracking é o contrato.** Código, dashboards e analistas leem o mesmo documento; evento fora do plano não vai para produção.
3. **Conte o que importa no servidor.** Fatos de negócio (agendamento criado, pagamento confirmado) são registrados onde realmente acontecem, para que bloqueadores de anúncio, retentativas e abas fechadas no meio da requisição não distorçam os números.
4. **O cliente é a conta, não só o usuário.** Em SaaS B2B/clínicas, retenção e receita vivem no nível do tenant, então todo evento carrega o tenant.
5. **Colete menos.** Pela LGPD, finalidade e necessidade limitam o que se coleta (art. 6º, I e III); analytics nunca precisa de nome, CPF, e-mail ou qualquer dado clínico.
6. **Métrica que não move decisão é enfeite.**

## Fluxo de trabalho (build)
1. **Escreva as perguntas.** Liste de 5 a 10 perguntas de produto (ativação, uso semanal, sinais de churn, adoção de funcionalidade). Resultado: lista numerada no plano.
2. **Defina a North Star e de 3 a 5 métricas de entrada** (regras 20-23). Resultado: cada uma com fórmula e responsável.
3. **Rascunhe o plano de tracking** como arquivo versionado (`docs/tracking-plan.md` ou schema tipado no código): evento, gatilho, origem (servidor/cliente), propriedades, responsável, pergunta atendida. A primeira versão tem de 15 a 30 eventos.
4. **Escolha ferramenta e hospedagem** (regras 24-27) e registre base legal e retenção no plano.
5. **Implemente um único wrapper tipado** (`track(event, props)`) cujos nomes e tipos vêm do plano; rejeite eventos desconhecidos na compilação ou no CI.
6. **Ligue identidade e agrupamento por tenant** (regras 11-15) no login/logout e em todo evento de servidor.
7. **Bloqueie o tracking não essencial por consentimento** quando ele usa armazenamento ou identificadores no cliente (regras 28-31).
8. **Teste:** teste unitário do wrapper, teste de fumaça ponta a ponta que emite cada evento de ativação uma vez, e confira na ferramenta com o tenant correto.
9. **Monte os dashboards** (regras 36-39) e agende uma revisão mensal de qualidade de dados (regras 32-35).

## Regras

### Plano de tracking e nomenclatura
1. Escreva o plano de tracking antes de instrumentar e mantenha no repositório junto ao código; uma linha por evento com: nome, descrição, gatilho, origem (servidor/cliente), propriedades com tipo e exemplo, responsável, pergunta atendida, data de inclusão.
2. Nomeie eventos `objeto_acao` em snake_case com a ação no passado (`appointment_booked`, `invite_sent`, `export_downloaded`). Segment e Amplitude sugerem Title Case; o que importa é uma convenção única em todo lugar, porque "song played" e "Song Played" viram eventos diferentes.
3. Mantenha nomes de evento estáticos: sem ids, datas ou nomes de plano no nome. Coloque-os em propriedades.
4. Prefira um evento com propriedade a vários quase duplicados (`payment_completed` com `method`, não `pix_paid` e `card_paid`).
5. Evite eventos genéricos como `button_clicked` ou `page_clicked`; são inúteis em análise de jornada. Use `element_id` como propriedade apenas nos poucos eventos de UI que realmente precisar.
6. Nomeie propriedades em snake_case com um único significado cada, chaves fixas (nunca `feature_1`, `feature_2`), unidades explícitas (`duration_ms`, `amount_cents`) e ISO 8601 para datas.
7. Defina no plano quais propriedades devem aparecer em todo evento de um funil (por exemplo `tenant_id`, `plan`, `appointment_id`) para que os passos possam ser ligados.
8. Dê a cada evento um responsável (pessoa ou squad). Alterar ou excluir um evento exige aprovação do responsável e nova versão do plano.
9. Nunca renomeie um evento no lugar; adicione o novo, envie os dois por uma versão, migre os dashboards e então aposente o antigo.
10. Comece com eventos centrais ligados a objetivos de negócio e adicione os periféricos depois; um plano com centenas de eventos no primeiro dia apodrece.

### Identidade, tenant e origem
11. Use um id interno opaco (UUID) como id do usuário; nunca use e-mail, CPF ou telefone como id distinto.
12. Registre o grupo tenant (conta) em todo evento: no cliente, com a chamada de grupo do SDK após o login; no servidor, passando o grupo a cada captura (backends não guardam estado, então ele não persiste); e atualize as propriedades do grupo (`plan`, `created_at`, `segment`) quando mudarem. O PostHog documenta essa divisão.
13. Chame identify antes de avaliar flags ou rastrear no fluxo de autenticação, e faça reset no logout para que a próxima pessoa em um computador compartilhado não seja misturada ao usuário anterior.
14. Envie eventos críticos de negócio pelo servidor (cadastro concluído, agendamento criado, assinatura iniciada, pagamento confirmado, nota emitida): eles sobrevivem a bloqueadores de anúncio, à recusa de armazenamento no cliente e a envios duplicados. Use o cliente apenas para interação de UI (visualização de página, etapa de onboarding vista, funcionalidade descoberta).
15. Torne os eventos de servidor idempotentes: inclua `event_id` ou um id de inserção determinístico para que retentativas não contem em dobro; emita depois do commit no banco, nunca antes.

### Privacidade e LGPD
16. Nunca coloque dado pessoal em nome de evento ou propriedade: sem nome, e-mail, CPF, telefone, texto livre digitado pelo usuário, nem URLs com tokens ou query strings que os contenham. Use ids que só o seu banco consegue resolver.
17. Nunca envie dado de saúde (diagnóstico, nome de procedimento ligado a uma pessoa, conteúdo de prontuário, motivo de consulta) ao analytics. É dado pessoal sensível pela LGPD (art. 5º, II), e a ferramenta é um operador terceiro. Conte o evento (`consultation_finished`), não o conteúdo.
18. Trate analytics que usam cookies, armazenamento local ou identificadores persistentes para visitantes não logados como não essenciais: o guia de cookies da ANPD espera que o usuário possa rejeitar cookies não necessários, desabilitados por padrão e sem caixas pré-marcadas. O guia trata a medição de audiência como possível caso de legítimo interesse, então documente essa escolha em vez de presumir; peça confirmação a um advogado. Questão em aberto: confirmar o texto exato e atual do guia.
19. Dentro do produto logado, analytics próprio limitado à operação do produto pode usar legítimo interesse se documentado em avaliação de legítimo interesse e descrito na política de privacidade; respeite uma chave de opt-out nas configurações da conta que interrompa totalmente a captura (não carregue ou desative o SDK).

### Métricas
20. Defina ativação como o primeiro momento em que uma conta nova recebe valor real, observado como evento (para uma clínica: primeiro agendamento mais primeiro paciente cadastrado em até 7 dias), não como "cadastrou".
21. Defina retenção por coorte e por tenant, em intervalo significativo (semanal para produtos de uso diário, mensal para uso menos frequente); reporte retenção de usuário e de conta.
22. Escolha uma North Star que reflita valor entregue ao cliente e possa ser movida pelo time (por exemplo, "consultas realizadas por clínica ativa por semana"), não apenas receita ou cadastros.
23. Quebre a North Star em 3 a 5 métricas de entrada (amplitude, profundidade, frequência, eficiência) que cada squad possa influenciar, e dê a cada uma meta e data de revisão.

### Ferramentas e hospedagem
24. Prefira ferramenta com análise por grupo/conta, exportação de dados e implantação na UE ou self-hosted; o PostHog (cloud UE ou self-hosted) cobre analytics de produto, grupos e flags num só lugar. O Plausible serve apenas para tráfego do site público: conta visitas sem cookies e não guarda id persistente de visitante.
25. Ao hospedar por conta própria, você é controlador e operador desses dados: HTTPS, acesso restrito, backups, limites de retenção e atualizações são responsabilidade sua.
26. Coloque o SDK atrás de um caminho de proxy reverso próprio se bloqueadores de anúncio distorcem os dados, e documente na política de privacidade.
27. Nunca deixe um snippet de front-end carregado por gerenciador de tags adicionar rastreadores novos sem revisão; liste todo script de terceiros no plano.

### Implementação do consentimento
28. Carregue analytics não essencial no cliente só após o consentimento; antes dele, ou não envie nada, ou use um modo sem cookies, só em memória, se a revisão jurídica aceitar.
29. Registre o estado do consentimento (finalidade, versão do texto, data/hora) e torne a revogação tão fácil quanto o consentimento (LGPD art. 8º, §5º).
30. Rejeitar deve ser tão visível quanto aceitar no banner; sem dark patterns.
31. Defina um prazo de retenção para eventos brutos (por exemplo 13 a 25 meses) e apague ou agregue depois.

### Qualidade dos dados
32. Valide eventos contra o plano no CI (verificação de schema/tipos) e em produção (recurso de enforcement de schema ou monitoramento da ferramenta, ou uma consulta semanal listando eventos fora do plano).
33. Alerte quando um evento central cair mais de 30 % semana a semana ou chegar a zero; geralmente indica deploy quebrado, não comportamento de usuário.
34. Exclua usuários internos, tenants de demonstração e contas de teste com um marcador `is_internal` definido no servidor, e filtre em todo dashboard.
35. Reconcilie um número por mês com o banco (contas criadas, consultas agendadas); diferença acima de 2-3 % exige investigação.

### Dashboards
36. Cada dashboard responde a uma decisão nomeada ("devemos mudar o onboarding?"), tem responsável e cadência de revisão, e mostra o número e a tendência.
37. Mantenha um conjunto pequeno: funil aquisição-ativação, coortes de retenção, adoção de funcionalidades, North Star com entradas e uma página de saúde dos dados.
38. Mostre os segmentos que importam (plano, porte da clínica, canal de aquisição); médias de todos os tenants escondem o problema.
39. Apague dashboards que ninguém abriu em 90 dias.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Existe plano de tracking versionado no repositório | procurar `tracking-plan*` ou arquivo de schema; ver histórico git | medium |
| 2 | Nomes de evento seguem uma convenção, sem nomes dinâmicos | listar nomes distintos no código/ferramenta; checar por regex | medium |
| 3 | Todos os eventos passam por um wrapper tipado | grep de chamadas diretas ao SDK (`posthog.capture`, `analytics.track`) fora do wrapper | medium |
| 4 | Todo evento tem responsável e pergunta | ler as colunas do plano | low |
| 5 | Sem dado pessoal em propriedades de evento | grep nas chamadas por `email`, `cpf`, `name`, `phone`; amostrar 20 eventos na ferramenta | critical |
| 6 | Sem dado de saúde nem texto livre enviados | revisar propriedades de eventos clínicos; checar máscaras de autocapture/session replay | critical |
| 7 | O id distinto é um id opaco, não e-mail/CPF | inspecionar a chamada identify | high |
| 8 | Grupo tenant/conta em todos os eventos (cliente e servidor) | inspecionar chamadas de grupo e payloads de captura no servidor | high |
| 9 | Eventos críticos de negócio saem do servidor após o commit | rastrear os caminhos de código de agendamento/pagamento/cadastro | high |
| 10 | Eventos de servidor são idempotentes | procurar id de evento ou deduplicação em retentativa | medium |
| 11 | Identify/reset no login/logout | ler o código do fluxo de autenticação | medium |
| 12 | Tracking não essencial no cliente exige consentimento e rejeitar funciona | abrir o site em navegador limpo, inspecionar cookies/requisições antes do consentimento | high |
| 13 | Existem registros de consentimento e revogação | checar armazenamento e tela de configurações | high |
| 14 | Política de privacidade lista ferramentas, finalidades, retenção | ler o texto da política | medium |
| 15 | Hospedagem da ferramenta e contrato de operador documentados (UE/self-hosted, DPA) | ler docs de infraestrutura; checar a região da conta | medium |
| 16 | Usuários internos/de teste excluídos | checar o filtro `is_internal` nos dashboards | medium |
| 17 | Ativação, retenção e North Star definidas com fórmulas | ler o documento de métricas | high |
| 18 | Monitoramento de qualidade (alerta de queda, validação do plano) | checar alertas ou consulta agendada | medium |
| 19 | Dashboards ligados a decisões e com responsáveis | listar dashboards | low |
| 20 | Prazo de retenção de eventos brutos definido | checar configurações da ferramenta | low |
| 21 | Falha do SDK de analytics não derruba o app | checar try/catch e envio sem bloqueio | medium |

## Plano: o que este departamento entrega
**Fundação (antes do primeiro usuário real)**
- Perguntas de produto, North Star, definição de ativação, 15 a 30 eventos centrais num plano de tracking.
- Wrapper `track()` tipado, identidade e agrupamento por tenant, eventos de servidor para cadastro, agendamento e pagamento.
- Escolha da ferramenta com hospedagem, base legal, retenção e bloqueio por consentimento; itens na política de privacidade.

**MVP**
- Funil de ativação e dashboard de retenção semanal; alerta de qualidade de dados; exclusão de usuários internos.
- Eventos de onboarding e de adoção para as 3 funcionalidades da versão.

**Crescimento**
- Retenção por coorte e segmento, score de saúde da conta, revisões das métricas de entrada, processo de descontinuação de eventos, exportação para data warehouse, leitura de experimentos com `feature-flags`.

**Decisões que o usuário normalmente precisa tomar:** ferramenta (PostHog UE/self-hosted recomendado por juntar grupos e flags); se visitantes anônimos são medidos com cookies (recomendar primeiro analytics do site público sem cookies); definição de ativação; prazo de retenção dos dados brutos.

**Dependências:** `lgpd` (base legal, política, texto de consentimento), `auth` (ids de usuário no login), `observabilidade` (separação entre dado de saúde do sistema e de produto), `feature-flags` (eventos de exposição), `priorizar` (métricas alimentam decisões), `seo` (tráfego do site público).

## Antipadrões
- Instrumentar tudo com autocapture e "decidir depois" - escreva o plano primeiro, capture os poucos eventos que atendem perguntas.
- E-mail como id distinto - use um UUID interno.
- Contar pagamentos pelo navegador - emita do servidor após o commit.
- Médias entre tenants - segmente por plano e porte da clínica.
- Texto livre ou detalhe clínico em propriedades - envie apenas ids e categorias.
- Dashboards de vaidade (total de cadastros) - mostre ativação e retenção.
- Renomear eventos no lugar - envie os dois e migre.

## Integrações com outras skills
- `lgpd` recebe: lista de ferramentas, categorias de dados, finalidades, retenção; devolve: base legal, texto de consentimento, redação da política.
- `feature-flags` recebe: eventos de exposição de flags para atribuir métricas; devolve: chaves de flags para o plano.
- `priorizar` recebe: evidências de adoção e retenção; `feedback-clientes` recebe: dados de uso para complementar pedidos.
- `observabilidade` cuida da telemetria técnica; não duplicar.

## Fontes
- [Amplitude - Plan your taxonomy](https://amplitude.com/docs/data/data-planning-playbook) - consistência de nomes, eventos objeto-ação, propriedades com um significado, menos eventos com propriedades.
- [Twilio Segment - Tracking plan best practices](https://www.twilio.com/docs/segment/protocols/tracking-plan/best-practices) - objetivos de negócio primeiro, nomes de evento estáticos, chaves de propriedade fixas, plano como fonte única da verdade.
- [PostHog - Group analytics, frontend vs backend](https://posthog.com/tutorials/frontend-vs-backend-group-analytics) - grupos por evento no servidor, groupIdentify, reset no logout.
- [PostHog - Privacy and GDPR compliance](https://posthog.com/docs/privacy/gdpr-compliance) - responsabilidades do self-hosting, cloud UE, modo sem cookies, evitar PII, opt-out.
- [Plausible - Data policy](https://plausible.io/data-policy) - contagem sem cookies e hash com salt diário, opção de self-hosting.
- [Amplitude - North Star playbook](https://amplitude.com/books/north-star) - North Star como medida única que une o time, com métricas de entrada.
- [Lei 13.709/2018 (LGPD)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) - princípios de finalidade e necessidade (art. 6º), bases legais (art. 7º), requisitos do consentimento e revogação (art. 8º).
- [ANPD - Guia orientativo: Cookies e proteção de dados pessoais](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-orientativo-cookies-e-protecao-de-dados-pessoais.pdf) - categorias de cookies, expectativas sobre o banner; o PDF em si não pôde ser aberto, então os detalhes vêm do resumo abaixo (ver questão em aberto na regra 18).
- [Lefosse - ANPD publica guia orientativo sobre cookies](https://lefosse.com/noticias/anpd-publica-guia-orientativo-sobre-o-uso-de-cookies) - resumo de escritório de advocacia: publicação em 18/10/2022, critérios de cookies, legítimo interesse para medição de audiência, regras do banner.
