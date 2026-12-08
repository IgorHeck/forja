> Esta é a versão de leitura em português. A skill em si é o arquivo em inglês `skills/observabilidade/SKILL.md`; este arquivo nunca é carregado pelo Claude.

# Observabilidade

Este departamento faz o sistema se explicar em produção: logs, métricas, traces e alertas que permitem a uma equipe pequena descobrir um problema antes dos clientes, achar a causa em minutos e provar (com SLOs) se o serviço é confiável o bastante. Garante que nada sensível vaze para a telemetria e que todo alerta que acorda uma pessoa seja acionável.

## Quando usar
- Adicionar ou corrigir logging, métricas, tracing, dashboards, alertas ou rastreamento de erros.
- Definir SLIs/SLOs e orçamentos de erro, ou decidir o que gera página.
- Clientes avisam das quedas antes da equipe; alertas são ruidosos; ninguém consegue rastrear uma requisição entre serviços.
- Decidir por quanto tempo guardar logs e como manter dados pessoais fora deles.

**Não é para:** tratar um incidente ativo ou postmortems (`incidentes`); testes de carga/desempenho (`testes-carga`); política de monitoramento de backup além do alerta em si (`backup-recuperacao`); trilhas de auditoria que são registros de negócio (`seguranca-conformidade`).

## Modos
- **build** — implementa logging, instrumentação OpenTelemetry, dashboards, SLOs, regras de alerta, esboços de runbook, checagens de uptime e rastreamento de erros, e resume o que existe e o que ainda está às cegas.
- **review** — audita a observabilidade de um sistema existente; a saída segue o Review Report de `../diretor/references/contract.md`
- **plan** — como chefe de observabilidade de um projeto novo; a saída segue o Department Plan do mesmo contrato

Sem modo explícito: código existente + "verificar/auditar" é review; descrição de produto + "planejar/o que preciso" é plan; caso contrário, build. Leia o Project Profile primeiro e não pergunte o que ele já responde.

## Princípios centrais
1. **Alerte sobre sintomas, depure com causas.** Usuários sentem erros e lentidão, não CPU. Gere página pelo que o usuário vê; deixe sinais de causa para dashboards e depuração.
2. **Toda página exige uma decisão humana.** Se a resposta é sempre a mesma rotina, automatize; se ninguém consegue agir, não é alerta.
3. **Três sinais, uma chave de correlação.** Logs, métricas e traces só servem juntos: um trace id em cada linha de log os une.
4. **Telemetria é um repositório de dados com ônus de privacidade.** Tudo que é logado é dado pessoal tratado sob a LGPD; o valor mais seguro é o que nunca foi coletado.
5. **Confiabilidade é um número combinado com o negócio.** Um SLO e seu orçamento de erro transformam "está estável o bastante?" e "podemos lançar?" em dados.

## Fluxo de trabalho (build)
1. Leia o Project Profile. Liste serviços, pontos de entrada (HTTP, consumidores de fila, cron) e onde roda. Resultado: lista do que instrumentar.
2. Defina 2-4 SLIs por serviço voltado ao usuário (no mínimo disponibilidade e latência) e um SLO para cada. Resultado: `docs/slo.md` com meta, janela e ponto de medição.
3. Adicione logging estruturado com contexto por requisição (ver Regras, Logs). Resultado: cada ponto de entrada registra uma linha JSON por requisição com ids e sem dados pessoais.
4. Adicione o SDK do OpenTelemetry + auto-instrumentação para HTTP, banco e chamadas de saída; exporte por OTLP para um Collector. Resultado: um trace mostra uma requisição atravessando web, API, banco e fila.
5. Exponha métricas RED por serviço e USE por recurso (banco, fila, workers). Resultado: dashboard por serviço.
6. Escreva alertas a partir do SLO (burn rate) mais poucos alertas de sintoma; cada um com link de runbook. Resultado: regras de alerta em código com `runbook_url`.
7. Adicione rastreamento de erros e checagens de uptime vindas de fora da sua infraestrutura. Resultado: um erro de teste lançado de propósito aparece com release e request id; uma checagem sintética gera página quando a URL de saúde falha.
8. Defina a retenção por sinal e verifique a remoção de dados sensíveis. Resultado: tabela de retenção documentada; um teste prova que um CPF/e-mail falso é redigido.
9. Dispare cada alerta uma vez em staging (ou silencie e teste) e corrija as lacunas do runbook. Resultado: cada alerta já foi visto disparando.

## Regras

### Logs
1. Sempre escreva logs como um objeto JSON por linha em stdout; deixe a plataforma enviá-los. Nunca escreva arquivos de log pela aplicação nem analise texto livre.
2. Use um esquema fixo: `timestamp` (UTC, ISO 8601), `level`, `message`, `service`, `env`, `version`, `request_id`, `trace_id`, `span_id`, `tenant_id`, `user_id` (id interno opaco), mais campos específicos do evento.
3. Gere o `request_id` na borda (ou aceite um `X-Request-Id` de entrada validado), devolva-o no cabeçalho da resposta e anexe-o a toda linha de log, job e chamada de saída.
4. Nunca registre segredos (tokens, senhas, chaves de API, cookies de sessão, `Authorization`) nem dados pessoais (CPF, e-mail, telefone, endereço, dados de saúde, corpos de requisição de formulários clínicos ou financeiros). Registre ids opacos; para uma pergunta sobre uma pessoa, consulte o id no banco.
5. Redija de forma central: configure os caminhos de redação do logger (por exemplo `redact` do pino) e adicione uma etapa de limpeza no Collector ou no pipeline de logs como segunda camada. Nunca dependa de os desenvolvedores se lembrarem.
6. Use níveis de forma consistente: `error` = uma requisição ou job falhou e alguém pode precisar agir; `warn` = degradado mas tratado (retry, fallback); `info` = eventos com sentido de negócio (um por requisição, início/fim de job); `debug` = desligado em produção por padrão, ativável por tenant por tempo limitado. O OpenTelemetry mapeia esses níveis em faixas de número de severidade (TRACE 1-4, DEBUG 5-8, INFO 9-12, WARN 13-16, ERROR 17-20, FATAL 21-24).
7. Registre erros uma vez, na fronteira que os trata, com o stack trace; não registre e relance em toda camada.
8. Mantenha logs fora do caminho crítico: saída assíncrona, sem log por linha dentro de loops, amostragem de eventos `info` de alto volume.

### Métricas
9. Instrumente todo serviço com os quatro sinais dourados: latência (sucesso e falha separados), tráfego, erros (inclusive conteúdo errado com HTTP 200), saturação.
10. Use RED (rate, errors, duration) para serviços orientados a requisições e USE (utilização, saturação, erros) para recursos como CPU, conexões de banco, filas e discos; use os dois.
11. Registre latência como histogramas e leia p50/p95/p99, nunca só médias; a média esconde a cauda.
12. Mantenha a cardinalidade dos rótulos limitada: rótulos são template de rota, método, classe de status, faixa de tenant. Nunca ponha `user_id`, `request_id`, URLs brutas ou e-mails em rótulos de métrica (use traces/logs); rótulos ilimitados explodem o custo.
13. Adicione métricas de negócio que detectam falha silenciosa: jobs processados, e-mails enviados, pagamentos confirmados, consultas criadas por hora.

### Traces
14. Use OpenTelemetry (SDK + exportador OTLP + Collector) para poder trocar o backend; não acople o código a um SDK de fornecedor.
15. Propague o W3C Trace Context em toda chamada de entrada e de saída, inclusive em mensagens de fila; grave `trace_id`/`span_id` nos registros de log para que uma linha de log abra o seu trace.
16. Nomeie spans pelo template de rota ou operação, não pela URL bruta; siga as convenções semânticas do OpenTelemetry para nomes de atributos.
17. Faça amostragem quando o volume justificar (aproximadamente 1.000+ traces/s): mantenha 100% dos erros e dos traces lentos com tail sampling no Collector e uma pequena porcentagem do restante. Abaixo desse volume, guarde tudo.
18. Revise o que a auto-instrumentação registra: comandos SQL e URLs HTTP podem conter dados pessoais. Desative a captura de statements ou sanitize-a, e limpe no Collector (processadores attribute, filter, redaction ou transform). Aplicar hash em ids de domínio pequeno (como ids numéricos) é reversível e não é anonimização.

### SLIs, SLOs e orçamentos de erro
19. Parta do que importa ao usuário: para sistemas que atendem requisições, disponibilidade e latência; para pipelines, atualidade e vazão; para armazenamento, durabilidade.
20. Expresse um SLI como eventos bons / eventos válidos numa janela (por exemplo, requisições com status < 500 e latência < 500 ms / todas as requisições), medido no load balancer ou na borda do servidor.
21. Defina o primeiro SLO frouxo e aperte depois (por exemplo 99,5% em 30 dias para um SaaS inicial); nunca prometa 100% nem derive a meta apenas do desempenho atual. Combine-o com o dono do produto.
22. O orçamento de erro é 1 menos o SLO (99,9% em 30 dias são cerca de 43 minutos de indisponibilidade total). Quando o orçamento acabar, priorize trabalho de confiabilidade em vez de funcionalidades até ele se recuperar.
23. Um SLA público deve ser mais frouxo que o SLO interno e só existe se um contrato lhe atribuir consequências.

### Alertas
24. Gere página por burn rate do SLO com duas janelas (longa e curta), por exemplo: burn rate 14,4 em 1 h E 5 min = página (2% do orçamento de 30 dias); burn rate 6 em 6 h E 30 min = página (5%); burn rate 1 em 3 dias E 6 h = ticket (10%).
25. Adicione poucos alertas diretos de sintoma que os SLOs não pegam: health check falhando visto de fora, pico de novos issues no rastreador de erros, idade da fila acima do limite, certificado ou domínio expirando em menos de 14 dias (ticket), disco cheio em menos de 48 h (ticket), job de backup falhou (ver `backup-recuperacao`).
26. Todo alerta traz: título descritivo, a métrica e o limite, por que importa, severidade, responsável, link do dashboard e `runbook_url`. Sem runbook, sem alerta.
27. Use três prioridades: página imediata (24/7, visível ao usuário e urgente), agir dentro do dia útil (ticket) e apenas notificação (sem humano). Um deploy bem-sucedido é notificação, nunca página.
28. Alerte sobre "sem dados" nos sinais críticos para que um exportador morto não seja lido como sistema saudável.
29. Revise a qualidade dos alertas todo mês: qualquer alerta que disparou sem ação, ou duas vezes pela mesma causa, é ajustado ou apagado. Meta: no máximo poucas páginas por plantão.

### Dashboards, rastreamento de erros, uptime
30. Monte um dashboard por serviço com os sinais dourados no topo, depois dependências (banco, fila, APIs de terceiros), depois marcadores de deploy; adicione um dashboard geral com status dos SLOs e orçamento de erro.
31. Use um rastreador de erros (Sentry ou equivalente) em backend e frontend: envie source maps, marque `release` e `environment`, anexe o `request_id`, agrupe por fingerprint e encaminhe novos issues a um responsável.
32. Configure a privacidade do rastreador de erros: desative o envio de dados pessoais por padrão, remova corpos de requisição, cookies e cabeçalhos antes do envio (hook `beforeSend` do SDK ou equivalente) e ative a limpeza no servidor como segunda camada.
33. Rode checagens de uptime de fora da sua rede e região contra um caminho que exercite a aplicação e o banco (não só um 200 estático); duas ou mais localidades, intervalo de 1 min nos caminhos críticos, alerta após 2-3 falhas consecutivas.
34. Mantenha um endpoint de status/saúde barato e sem autenticação para load balancers, e uma checagem mais profunda e autenticada para monitores sintéticos; nunca exponha publicamente detalhes de dependências.

### Retenção e LGPD
35. Defina a retenção por sinal e documente: logs de aplicação debug/info 14-30 dias, logs de erro e traces 30-90 dias, métricas 13 meses com resolução reduzida, trilhas de auditoria conforme a própria base legal. O padrão é o mais curto; estenda só com finalidade declarada.
36. Os registros de acesso a aplicações são um caso à parte: o Marco Civil da Internet (Lei 12.965/2014, art. 15) obriga provedores de aplicações constituídos como pessoa jurídica, de forma organizada, profissional e com fins econômicos, a manter os registros de acesso (data, hora e IP de origem do uso) por 6 meses, sob sigilo, em ambiente controlado e seguro. Mantenha-os separados dos logs de depuração e restrinja o acesso. Questão em aberto: confirmar com assessoria jurídica se e como isso se aplica ao produto e se o decreto regulamentador acrescenta campos.
37. Trate logs como dados pessoais no escopo da LGPD (Lei 13.709/2018): finalidade, minimização, controle de acesso, eliminação após a retenção (art. 16); inclua os repositórios de logs no inventário de dados e no atendimento a solicitações de titulares.
38. Criptografe a telemetria em trânsito e em repouso, restrinja o acesso por papel e mantenha registro de quem consulta os logs de produção.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Logs são JSON estruturado com esquema fixo | Ler config do logger; rodar a app e inspecionar stdout | medium |
| 2 | `request_id` é criado na borda e aparece em toda linha de log e no cabeçalho da resposta | Enviar uma requisição, buscar o id nos logs | medium |
| 3 | Sem segredos nem dados pessoais nos logs | grep em logs e código por `console.log`, `req.body`, `Authorization`, padrões de CPF/e-mail; checar config de redação | critical se houver dados pessoais/de saúde ou credenciais; senão high |
| 4 | Existe redação central (logger + pipeline) | Ler caminhos de redação e processadores do Collector | high |
| 5 | `tenant_id` em toda linha de log em sistema multi-tenant | Inspecionar logs de amostra | medium |
| 6 | Sinais dourados/RED existem por serviço | Listar métricas e dashboards | high |
| 7 | Latência usa histogramas e percentis | Checar tipos de métrica e consultas dos dashboards | medium |
| 8 | Rótulos de métrica têm cardinalidade limitada | grep nos nomes de rótulos por ids, URLs, e-mails | high |
| 9 | Traces cruzam web, API, banco e fila com trace id nos logs | Abrir um trace; abrir uma linha de log pelo trace id | medium |
| 10 | Usa OpenTelemetry (não SDK preso a fornecedor) | Checar dependências e exportador | low |
| 11 | Atributos de trace não vazam dados pessoais (valores SQL, URLs, cabeçalhos) | Inspecionar um span amostrado | high |
| 12 | SLIs/SLOs definidos, escritos e acordados | Procurar `docs/slo.md` ou equivalente | high |
| 13 | Alertas geram página por sintoma ou burn rate de SLO, não por CPU bruta | Ler regras de alerta | high |
| 14 | Todo alerta tem responsável, severidade e link de runbook | Ler regras por `runbook_url` | high |
| 15 | Pelo menos um alerta chega a um humano fora do expediente e foi testado | Pedir o último teste; checar a rota de plantão | critical se a produção não tiver nenhum |
| 16 | Existem alertas de "sem dados" para sinais críticos | Ler regras de alerta | medium |
| 17 | Rastreamento de erros em backend e frontend com release, environment, source maps | Checar init do SDK e upload no CI | medium |
| 18 | O rastreador de erros remove dados pessoais | Ler `beforeSend`/config de limpeza | high |
| 19 | Checagem de uptime externa em caminho relevante, de 2+ localidades | Checar config do monitor | high |
| 20 | Dashboard por serviço mais visão geral de SLO | Listar dashboards | medium |
| 21 | Retenção definida por sinal e aplicada | Ler config de armazenamento/lifecycle | medium |
| 22 | Registros de acesso retidos conforme o Marco Civil e separados dos logs de depuração | Ler config de retenção | medium |
| 23 | Acesso aos logs de produção é restrito e auditado | Checar papéis | medium |
| 24 | O ruído de alertas é revisado (páginas por semana, alertas sem ação) | Pedir as páginas dos últimos 30 dias | medium |

Regra de evidência: um achado precisa de caminho, linha de config ou saída de comando. Achados de outros departamentos (tratamento de segredos, desenho de trilha de auditoria) entram como handoffs, não são repetidos.

## Plano: o que este departamento entrega
- **foundation:** esquema de logs com request id e redação; checagem de uptime na URL pública; rastreador de erros em backend e frontend; uma rota de alerta até um celular; rascunho de SLO (disponibilidade + latência); tabela de retenção.
- **mvp:** traces OpenTelemetry e métricas RED em todo serviço; dashboards por serviço; alertas de burn rate com runbooks; checagem sintética da jornada crítica (login, principal escrita); marcadores de deploy; limpeza no pipeline de logs.
- **growth:** tail sampling, alertas de métricas de negócio, revisão trimestral de SLO com política de orçamento de erro, logging debug por tenant, controle de custo da telemetria, página de status alimentada pelas checagens.

Decisões que o usuário costuma tomar: backend gerenciado (Grafana Cloud, Datadog, Sentry, Better Stack) vs auto-hospedado (Prometheus + Loki + Tempo + Grafana) — recomende gerenciado enquanto a equipe for pequena; as primeiras metas de SLO; quem fica de plantão e como é acionado; períodos de retenção de logs com o jurídico.

Dependências: `incidentes` (roteamento de alertas, severidades, formato de runbook), `seguranca-conformidade` (o que é dado pessoal, controle de acesso), `backup-recuperacao` (alertas de job de backup), `testes-carga` (limites de SLO reutilizados como pass/fail), `devops`/CI (marcadores de release, envio de source maps).

## Anti-padrões
- `console.log(req.body)` "só por enquanto": dados pessoais nos logs para sempre. Use ids e redação.
- Gerar página por CPU > 80%: causa, não sintoma. Alerte sobre burn de latência/erro e deixe a CPU no dashboard.
- Um dashboard gigante com 60 painéis: ninguém lê. Um por serviço, sinais dourados primeiro.
- Alertas sem runbook: o plantonista adivinha às 3 da manhã. Escreva o runbook antes de ativar a página.
- Médias como única métrica de latência: escondem os 5% lentos. Use p95/p99.
- `user_id` como rótulo de métrica: milhões de séries e conta alta. Ponha em logs/traces.
- Monitorar só de dentro do cluster: fica verde com DNS ou load balancer fora. Adicione checagem externa.
- Guardar todos os logs para sempre "por precaução": custo e exposição LGPD. Defina retenção.

## Handoffs
- `incidentes`: as prioridades de alerta alimentam as severidades e a rota de plantão; runbooks apontam de volta para dashboards.
- `seguranca-conformidade`: classificação de dados pessoais e varredura de segredos; desenho da trilha de auditoria.
- `testes-carga`: reutiliza o SLO como limites de pass/fail e os dashboards para achar gargalos.
- `backup-recuperacao`: alerta de sucesso/idade do job de backup.
- skills do departamento `brasil` (LGPD): retenção e atendimento a solicitações para repositórios de logs.
- Veja `references/templates.md` (abaixo) para o esquema de log, a definição de alerta e o modelo de runbook.

## Fontes
- [Google SRE Book, Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/) — quatro sinais dourados, sintomas vs causas, toda página acionável, caixa-preta vs caixa-branca.
- [Google SRE Book, Service Level Objectives](https://sre.google/sre-book/service-level-objectives/) — SLI/SLO/SLA, percentis, orçamentos de erro, definição de metas.
- [Google SRE Workbook, Alerting on SLOs](https://sre.google/workbook/alerting-on-slos/) — alertas multi-janela e multi-burn-rate e limites de exemplo.
- [OpenTelemetry, Signals](https://opentelemetry.io/docs/concepts/signals/) — traces, métricas, logs.
- [OpenTelemetry, Logs data model](https://opentelemetry.io/docs/specs/otel/logs/data-model/) — trace/span id nos logs, faixas de número de severidade.
- [OpenTelemetry, Sampling](https://opentelemetry.io/docs/concepts/sampling/) — quando amostrar e os trade-offs.
- [OpenTelemetry, Handling sensitive data](https://opentelemetry.io/docs/security/handling-sensitive-data/) — minimização, processadores de limpeza no Collector, ressalva sobre hash.
- [Grafana, The RED Method](https://grafana.com/blog/the-red-method-how-to-instrument-your-services/) — RED para serviços, USE para infraestrutura.
- [Brendan Gregg, The USE Method](https://www.brendangregg.com/usemethod.html) — utilização, saturação, erros por recurso.
- [PagerDuty, Alerting Principles](https://docs.pagerduty.com/ops-guides/incident-response-guide/alerting-principles) — prioridades de alerta, conteúdo obrigatório, teste de alertas.
- [Sentry, Data scrubbing](https://docs.sentry.io/security-legal-pii/scrubbing/) — limpeza no servidor ativa por padrão; controles do SDK estão na documentação do SDK.
- [Lei 12.965/2014 (Marco Civil), art. 15](https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2014/lei/l12965.htm) — retenção de 6 meses dos registros de acesso a aplicações.
- [Lei 13.709/2018 (LGPD), arts. 15-16, 46](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) — término do tratamento, eliminação, medidas de segurança.

---

# Referência: modelos de observabilidade (`references/templates.md`)

Leia ao escrever o esquema de log, uma definição de alerta ou um runbook.

## Linha de log (JSON, uma por linha)
```json
{"timestamp":"2026-12-03T14:05:11.123Z","level":"info","message":"request completed","service":"api","env":"prod","version":"1.8.2","request_id":"01JX...","trace_id":"4bf92f3577b34da6a3ce929d0e0e4736","span_id":"00f067aa0ba902b7","tenant_id":"t_123","user_id":"u_456","http":{"method":"POST","route":"/appointments","status":201,"duration_ms":84}}
```
Campos proibidos: corpo bruto, `Authorization`, cookies, CPF, e-mail, telefone, endereço, dados clínicos.

## Redação no pino (Node)
```ts
const logger = pino({
  redact: { paths: ['req.headers.authorization','req.headers.cookie','*.password','*.token','*.cpf','*.email'], censor: '[redacted]' },
});
```

## Definição de alerta
```yaml
alert: ApiAvailabilityFastBurn
expr: error_ratio_1h > (14.4 * 0.001) and error_ratio_5m > (14.4 * 0.001)   # SLO 99.9%
severity: page
owner: team-backend
summary: "API is burning the monthly error budget 14x too fast"
dashboard: https://grafana.example/d/api-overview
runbook_url: https://wiki.example/runbooks/api-availability
```

## Modelo de runbook
```markdown
# <Nome do alerta>
**Impacto:** quem é afetado e como aparece para essas pessoas
**Severidade / SLO:** qual SLO isto protege
**Primeiros 5 minutos:** 1) abrir o dashboard <link>; 2) checar o último deploy <link>; 3) fazer rollback se o deploy tiver menos de 1 h (comando)
**Diagnóstico:** causas comuns e a consulta/comando que confirma cada uma
**Mitigação:** ações seguras em ordem (escalar, reiniciar, desligar feature flag, failover); marque as que precisam de aprovação
**Escalar para:** nome/papel e quando (após 15 min sem progresso)
**Depois:** abrir incidente se visível ao cliente (ver `incidentes`); registrar o que aprendeu nesta página
**Último teste:** <data>
```

## Tabela de retenção (ponto de partida; confirmar com o jurídico)
| Sinal | Retenção | Observações |
| --- | --- | --- |
| Logs debug / info | 14-30 dias | sem dados pessoais por desenho |
| Logs de erro, traces | 30-90 dias | com limpeza aplicada |
| Métricas | 13 meses (reduzidas após 30 dias) | sem dados pessoais nos rótulos |
| Registros de acesso a aplicações | mínimo de 6 meses (Marco Civil art. 15) | repositório separado, acesso restrito |
| Trilha de auditoria | conforme sua base legal | de responsabilidade de `seguranca-conformidade` |
