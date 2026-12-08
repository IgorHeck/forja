> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/jobs-filas/SKILL.md`; este arquivo nunca é carregado pelo Claude.

# Jobs em Background e Filas

Este departamento cuida de todo trabalho que roda fora do ciclo requisição-resposta: jobs em fila, jobs agendados, retentativas e a garantia de que uma mudança de negócio e as mensagens que ela dispara nunca fiquem fora de sincronia. O resultado garantido é que o trabalho em background roda pelo menos uma vez, tem efeito exatamente uma vez, falha de forma visível e nunca vaza entre tenants.

## Quando usar
- Trabalho lento (mais de cerca de 1-2 segundos), pouco confiável (chamadas a terceiros), em rajadas, ou que pode ser feito depois da resposta: e-mails, SMS/WhatsApp, PDFs, relatórios, importações, exportações, processamento de imagens, lembretes, sincronizações.
- Trabalho recorrente: cobrança noturna, varredura de lembretes, limpeza, geração de relatórios.
- Publicar eventos ou mensagens que precisam bater com uma mudança no banco (outbox).
- Revisar por que jobs duplicam, somem, se acumulam ou rodam duas vezes.

**Não é para:** design de erros e status HTTP (`api-design`); verificação de assinatura e contratos de entrega de webhooks (`integracoes-webhooks`); armazenamento e varredura de arquivos (`upload-arquivos`); provisionamento de Redis/Postgres (departamentos de infraestrutura).

## Modos
- **build** — escolhe a ferramenta e escreve produtores, workers, configuração de retry/DLQ, agendamentos e o outbox, seguindo as regras abaixo.
- **review** — audita filas, workers, crons e pontos de enfileiramento de um sistema existente; a saída segue o Review Report em `../diretor/references/contract.md`
- **plan** — como chefe de processamento em background de um projeto novo; a saída segue o Department Plan do mesmo contrato

Sem modo informado: código existente mais "verificar/auditar" é review; algo a construir mais "planejar" é plan; caso contrário, build. Leia o Project Profile primeiro.

## Princípios centrais
1. **A entrega é at-least-once; projete para duplicatas.** Qualquer fila pode rodar um job duas vezes (queda depois do trabalho, antes do ack). Torne o efeito idempotente em vez de torcer por entrega exactly-once.
2. **Enfileire de forma atômica com o dado.** Um job que diz "enviar recibo" deve existir se, e somente se, a linha do pagamento foi confirmada.
3. **Toda falha tem um destino.** Erros transitórios têm retentativa com backoff; erros permanentes param; jobs esgotados caem em uma fila dead-letter que um humano acompanha.
4. **Retentativas são egoístas.** Limite as tentativas, adicione jitter e orçamentos para que retentativas não transformem uma pequena indisponibilidade em uma grande.
5. **Jobs carregam identidade, não estado.** Passe ids e o tenant; carregue dados frescos na hora de executar.
6. **Uma fila que você não enxerga é uma fila quebrada.** Profundidade, idade, falhas e duração são monitoradas desde o primeiro dia.

## Fluxo (build)
1. Decida se uma fila é necessária (Regras: Quando usar fila). Resultado: lista de jobs com uma linha de motivo cada.
2. Escolha a ferramenta (Regras: Escolhendo a ferramenta). Resultado: decisão registrada no repositório (ADR ou README).
3. Defina cada job: nome, payload (só ids), chave de idempotência, timeout, tentativas, backoff, concorrência, prioridade, tenant. Resultado: catálogo de jobs tipado.
4. Implemente produtores na mesma transação da mudança de dados (outbox ou enfileiramento transacional). Resultado: um teste que dá rollback na transação e prova que nenhum job existe.
5. Implemente workers: valide o payload, defina o contexto do tenant, verifique "já feito", faça o trabalho, registre a conclusão. Resultado: rodar o mesmo job duas vezes gera um só efeito.
6. Configure retentativas, DLQ e alertas. Resultado: uma falha forçada termina na DLQ e dispara um alerta.
7. Adicione agendamentos com proteção de execução única. Resultado: duas instâncias de worker iniciadas juntas rodam um job agendado uma vez.
8. Adicione métricas, logs e um painel; escreva um runbook para reprocessar jobs da DLQ. Resultado: profundidade da fila e idade do job mais antigo visíveis.

## Regras

### Quando usar fila
1. Enfileire o trabalho que leva mais de cerca de 2 segundos, chama terceiros, pode falhar independentemente da ação do usuário, precisa de modulação de ritmo ou precisa sobreviver a um deploy ou queda.
2. Não enfileire o que o usuário precisa na resposta (validação, a linha que acabou de criar) nem trabalho trivial em memória; uma fila acrescenta modos de falha e latência.
3. Devolva `202 Accepted` com um recurso de status quando o cliente precisa acompanhar o resultado (veja `api-design`).

### Escolhendo a ferramenta
4. Padrão para um SaaS com Postgres e volume modesto (até algumas centenas de jobs por segundo): pg-boss ou Graphile Worker. Usam `SKIP LOCKED`, não exigem infraestrutura extra e permitem enfileirar dentro da mesma transação de banco da escrita de negócio, o que elimina quase todo o trabalho de outbox.
5. Escolha BullMQ (Redis) quando precisar de alta vazão, jobs atrasados e com rate limit em escala, flows pai-filho, ou quando o Redis já existir. Nesse caso o Redis precisa de persistência ligada (AOF) e `maxmemory-policy noeviction`, senão jobs são perdidos em silêncio.
6. Escolha uma fila de nuvem (SQS, Cloud Tasks, Azure Service Bus, Pub/Sub) quando o app já for serverless ou multisserviço naquela nuvem. Conheça a semântica: filas SQS standard são at-least-once e sem ordem; filas FIFO dão ordenação e deduplicação dentro de limites.
7. Nunca construa uma fila sobre uma tabela simples consultada com `SELECT` sem trava; se usar uma tabela, reivindique linhas com `FOR UPDATE SKIP LOCKED`.
8. Não use timers no processo (`setTimeout`, `node-cron` no processo web) para nada importante: morrem com o processo e rodam uma vez por réplica.

### Desenho do job
9. Mantenha payloads pequenos, feitos de ids e valores simples (por exemplo `{ "appointmentId": "...", "tenantId": "..." }`); nunca serialize entidades, segredos ou dados pessoais; carregue o estado atual quando o job rodar.
10. Dê a todo job uma chave de idempotência derivada do seu significado de negócio (`reminder:{appointmentId}:{sendAt}`) e use-a no enfileiramento deduplicado (`jobId` no BullMQ, `singletonKey` no pg-boss, `job_key` no Graphile Worker).
11. Torne o handler idempotente: confira o estado primeiro (o e-mail já foi enviado?), use upserts ou constraints únicas e passe uma chave de idempotência a qualquer API externa que suporte uma. Marque a conclusão na mesma transação do efeito quando o efeito for no banco.
12. Um job faz uma coisa. Divida fluxos longos em etapas, cada uma segura de repetir, em vez de um job de 30 minutos.
13. Defina um timeout explícito por tipo de job (por exemplo 30 s para e-mail, 5 min para relatório). O `expireInSeconds` do pg-boss tem padrão de 15 minutos; o BullMQ exige seu próprio timeout dentro do handler, e a renovação do lock deve continuar viva em jobs longos.
14. Lance um erro permanente distinguível para falhas que retentar não resolve (payload inválido, 4xx de provedor, registro apagado), para o job falhar de imediato em vez de gastar tentativas. No BullMQ, `UnrecoverableError` faz isso.

### Retentativas, backoff, dead letters
15. Retente só falhas transitórias: timeouts, erros de conexão, 429, 5xx. Não retente falhas de validação ou autorização.
16. Política padrão: 5 tentativas, backoff exponencial a partir de 10 s (10 s, 20 s, 40 s, ...), um teto para o atraso (por exemplo 15 minutos) e jitter. BullMQ: `attempts: 5`, `backoff: { type: 'exponential', delay: 10000, jitter: 0.5 }`. pg-boss: `retryLimit: 5`, `retryDelay: 10`, `retryBackoff: true`, `retryDelayMax: 900`. O Graphile Worker retenta com backoff exponencial e padrão de 25 tentativas em cerca de três dias; reduza `max_attempts` para trabalho de vida curta.
17. Adicione jitter para que muitos jobs falhos não retentem no mesmo instante.
18. Retente em uma só camada. Se o job chama um cliente HTTP que já retenta, reduza as tentativas do job ou desligue as do cliente; multiplicar camadas multiplica a carga.
19. Configure uma fila dead-letter (`deadLetter` do pg-boss, conjunto de falhos do BullMQ com retenção ou uma fila DLQ separada, redrive policy do SQS com `maxReceiveCount`). A DLQ guarda o payload e o último erro, tem alerta para profundidade diferente de zero e retenção maior que o plantão.
20. Forneça um procedimento de reprocessamento documentado (redrive depois de corrigir a causa). Reprocessamento que altera dados em massa (cobrança, mensagens a pacientes) exige mostrar a contagem e obter confirmação explícita antes de rodar.
21. Trate a contrapressão: quando um downstream está falhando, pause a fila ou use um circuit breaker em vez de retentar contra a parede (veja `integracoes-webhooks`).

### Concorrência e justiça
22. Defina a concorrência por worker e por fila explicitamente. Comece baixo (5-10 para jobs de I/O, número de núcleos para CPU) e dimensione para não estourar o pool do banco nem os limites dos downstreams: a concorrência total de todos os workers deve ser menor que o pool de conexões.
23. Use filas (e workers) separados para classes diferentes de trabalho, para que uma enxurrada de relatórios não bloqueie e-mails de redefinição de senha.
24. Para trabalho pesado de CPU use processos filhos/sandbox ou deployments de worker separados, não o processo da API.
25. Em sistemas multi-tenant, evite que um tenant sufoque os outros: concorrência ou rate limit por tenant (grupos ou rate limits do BullMQ Pro, políticas singleton ou de throttling do pg-boss, ou filas particionadas).
26. Encerre os workers com elegância no SIGTERM: pare de pegar jobs, espere os ativos até um prazo, depois saia; um job que passa do prazo é retentado, portanto precisa ser idempotente.

### Jobs agendados e cron
27. Defina agendamentos em código ou configuração versionados, em UTC, a menos que a regra de negócio seja explicitamente em hora local (então guarde a zona IANA e trate o horário de verão).
28. Um agendamento deve disparar uma vez entre todas as réplicas: use o agendador da fila (`schedule` do pg-boss, job schedulers do BullMQ via `upsertJobScheduler`, crontab do Graphile Worker) em vez de cron em cada instância. Com cron simples, pegue um advisory lock do Postgres (`pg_try_advisory_lock`) ou uma linha única `(job_name, scheduled_for)` antes de rodar.
29. Torne o handler agendado seguro para rodar atrasado ou duas vezes: processe "tudo que venceu desde a última execução bem-sucedida", não "só hoje", e identifique a execução pelo horário agendado.
30. Adicione um pequeno deslocamento determinístico por job em vez de todos em `:00`, para evitar picos sincronizados.
31. Alerte sobre execução ausente (heartbeat ou "último sucesso mais antigo que N") além de falhas.

### Transactional outbox
32. Quando uma mudança no banco precisa publicar um evento ou mensagem em um broker ou outro sistema, grave a mensagem em uma tabela `outbox` na mesma transação da mudança; nunca publique no broker "depois do commit" sem o outbox, pois uma queda entre os dois perde a mensagem.
33. Linha do outbox: `id` (uuid), `aggregate_type`, `aggregate_id`, `event_type`, `payload` (jsonb), `tenant_id`, `created_at`, `published_at` nulo, `attempts`. Índice nas linhas não publicadas ordenado por `created_at`.
34. Um relay (polling publisher) seleciona linhas não publicadas com `FOR UPDATE SKIP LOCKED`, publica e então as marca como publicadas; a leitura do log (CDC, como Debezium) é a alternativa em alto volume. Apague ou arquive linhas publicadas em um agendamento.
35. O relay pode publicar duas vezes, então todo consumidor é idempotente e usa o `id` do evento como chave de deduplicação. A ordem só é preservada por agregado se o relay processar as linhas de um agregado em ordem.
36. Se a própria fila estiver no mesmo Postgres (pg-boss, Graphile Worker), enfileire direto dentro da transação de negócio; um outbox separado não é necessário para esses jobs.

### Contexto de tenant e segurança
37. Coloque `tenantId` (e o `userId` do ator quando relevante) nos metadados do job, valide-o ao iniciar e defina o mesmo contexto de tenant (por exemplo a variável de sessão do row-level security) que o caminho da requisição definiria; um job sem tenant é um bug.
38. Nunca ponha credenciais, tokens ou dados pessoais/de saúde crus em payloads ou logs; filas e Redis costumam ser menos protegidos que o banco principal. Referencie o registro e carregue-o.
39. Proteja os endpoints de Redis/fila: autenticação, TLS, rede privada, sem exposição pública; proteja dashboards (Bull Board, dashboard do pg-boss) com autenticação de administrador.

### Observabilidade
40. Emita por fila: profundidade (aguardando), idade do job mais antigo, ativos, falhos, taxa de concluídos, percentis de duração, contagem de retentativas. Alerte sobre idade do job mais antigo acima do SLA, profundidade da DLQ acima de 0 e taxa de falha acima de um limite.
41. Registre id do job, nome, número da tentativa, tenant, duração e resultado como campos estruturados; propague o id da requisição ou do trace do produtor para o job.
42. Retenha jobs concluídos e falhos por tempo limitado (por exemplo 7-14 dias; o `retentionSeconds` do pg-boss tem padrão de 14 dias para jobs em espera) para a tabela ou o Redis não crescer para sempre.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Trabalho importante em background não está em timer do processo web ou em memória | grep `setTimeout`, `setInterval`, `node-cron` no código do servidor | high |
| 2 | Jobs são enfileirados de forma atômica com a mudança de dados | Leia o produtor: mesma transação ou outbox? Teste com rollback | high |
| 3 | Handlers são idempotentes | Leia o handler; rode o mesmo job duas vezes em um teste | high |
| 4 | Jobs têm chaves de idempotência ou deduplicação | Leia as opções de enfileiramento (`jobId`, `singletonKey`, `job_key`) | medium |
| 5 | A política de retry é explícita: tentativas, backoff exponencial, jitter, teto | Leia as opções de fila/job e os padrões | high |
| 6 | Erros permanentes não são retentados | Leia a classificação de erros nos handlers | medium |
| 7 | Existe caminho dead-letter com alerta | Leia a configuração da fila; leia as regras de alerta | high |
| 8 | Há procedimento documentado de replay da DLQ | Procure runbooks/docs | medium |
| 9 | Há timeout por job | Leia opções de job e timeouts dos handlers | medium |
| 10 | Concorrência explícita e compatível com o pool do banco e limites do provedor | Leia opções do worker; compare com o tamanho do pool | high |
| 11 | Classes de trabalho diferentes usam filas diferentes | Liste filas e seus jobs | low |
| 12 | Um tenant não consegue sufocar os demais | Leia o agrupamento de rate/concorrência | medium |
| 13 | Jobs cron rodam uma vez entre réplicas | Leia a configuração do agendador; verifique lock ou agendador da fila | high |
| 14 | Agendamentos se recuperam após indisponibilidade | Leia a lógica de janela do handler | medium |
| 15 | Execuções agendadas perdidas geram alerta | Leia a configuração de monitoramento | medium |
| 16 | Persistência do Redis e noeviction configurados (BullMQ) | Leia a configuração do Redis e `maxmemory-policy` | critical |
| 17 | Payloads têm ids, não entidades, segredos ou dados de saúde | Leia produtores e um payload de exemplo | high |
| 18 | O tenant viaja no job e é definido ao iniciar | Leia o bootstrap do worker | high |
| 19 | Linhas de outbox são gravadas na transação de negócio | Leia o caminho de escrita e o esquema | high |
| 20 | O relay do outbox usa SKIP LOCKED; consumidores deduplicam por id do evento | Leia o relay e os consumidores | medium |
| 21 | Workers encerram com elegância no SIGTERM | Leia os handlers de encerramento | medium |
| 22 | Métricas de fila e idade do job mais antigo são expostas | Leia métricas/dashboards | medium |
| 23 | Jobs finalizados são podados | Leia as opções de retenção | low |
| 24 | Dashboard da fila e Redis não são acessíveis publicamente | Leia rotas, rede e configuração de autenticação | critical |
| 25 | Retentativas não se empilham entre camadas | Compare tentativas do job com a configuração de retry do cliente | medium |

Os achados seguem a escala de severidade do contrato: critical, high, medium, low, cada um com evidência.

## Plano: o que este departamento entrega
- **foundation:** decisão da ferramenta de fila e seu registro; catálogo de jobs (nome, payload, chave, timeout, tentativas); um bootstrap de worker compartilhado (contexto de tenant, logs, encerramento elegante); padrões de retry e DLQ; métricas e regras de alerta; tabela outbox ou enfileiramento transacional.
- **mvp:** primeiros jobs (e-mail/SMS transacional, lembretes, exportação de relatório) com testes de idempotência; agendamentos com proteção de execução única; runbook da DLQ; filas separadas para trabalho crítico e em massa.
- **growth:** justiça por tenant, prioridades, filas de provedor com rate limit, flows para trabalho em várias etapas, outbox baseado em CDC se o volume exigir, planejamento de capacidade a partir das métricas de fila.

Decisões que o usuário normalmente precisa tomar: ferramenta (recomendado: pg-boss ou Graphile Worker se a stack for Node + Postgres e o volume modesto; BullMQ se o Redis já existir ou o volume for alto); quais jobs são visíveis ao cliente (precisam de endpoints de status); retenção do histórico de jobs; agendamentos em hora local vs UTC.

Depende de: `modelar-banco` (tabelas de outbox e agendamento, advisory locks, row-level security), `api-design` (recursos de status 202), `integracoes-webhooks` (política de retry para chamadas a provedores), `upload-arquivos` (jobs de varredura e imagem pós-upload), departamentos de observabilidade e infraestrutura (operação de Redis/Postgres, alertas).

## Antipadrões
- Chamar `queue.add` depois do `commit` sem outbox — enfileire na transação ou use o outbox.
- Retentar para sempre sem teto — tentativas limitadas, backoff, jitter, DLQ.
- Retentar 4xx e erros de validação — classifique erros permanentes e falhe rápido.
- Entidade ou token no payload — envie ids e recarregue.
- `node-cron` na API com várias réplicas — agendador da fila ou um lock.
- Um job "diário à meia-noite" que só olha "hoje" — processe tudo que venceu desde o último sucesso.
- Uma fila para tudo — separe o crítico do em massa.
- Redis com eviction ligado como armazenamento de jobs — `noeviction` mais persistência.
- Falhas silenciosas — alerte sobre profundidade da DLQ, idade do job mais antigo, heartbeat ausente.
- Reprocessar uma DLQ às cegas — corrija a causa, mostre a contagem, confirme, depois reprocesse.

## Passagens de bastão
- `api-design`: fornece o formato de `202` + recurso de status; recebe a lista de operações longas.
- `integracoes-webhooks`: compartilha a política de retry e circuit breaker; webhooks de entrada enfileiram aqui depois do 2xx rápido.
- `upload-arquivos`: recebe jobs de varredura de vírus, thumbnail e limpeza.
- `modelar-banco`: fornece tabelas de outbox/agendamento, retenção, locks.
- Observabilidade e infra: fornecem métricas, alertas e operação de Redis/Postgres.

## Fontes
- [BullMQ: Retrying failing jobs](https://docs.bullmq.io/guide/retrying-failing-jobs) — `attempts`, backoff fixo e exponencial com sua fórmula, opção de jitter, estratégias de backoff customizadas.
- [BullMQ: Job Schedulers (página de repeatable jobs)](https://docs.bullmq.io/guide/jobs/repeatable) — schedulers substituem os repeatable jobs (removidos na v6), `upsertJobScheduler`.
- [BullMQ: Concurrency](https://docs.bullmq.io/guide/workers/concurrency) — concorrência do worker, múltiplos workers, processadores sandbox para trabalho de CPU.
- [pg-boss](https://pgboss.io/) — fila em Postgres com SKIP LOCKED, filas dead-letter, agendamento cron, políticas de fila, inserção transacional de jobs.
- [pg-boss queue options (fonte da documentação)](https://raw.githubusercontent.com/timgit/pg-boss/master/docs/api/queues.md) — `retryLimit`, `retryDelay`, `retryBackoff`, `retryDelayMax`, `expireInSeconds`, `retentionSeconds`, `deadLetter`, políticas.
- [Graphile Worker](https://worker.graphile.org/docs) — fila em Postgres, backoff exponencial, 25 tentativas por padrão, crontab, deduplicação por `job_key`.
- [microservices.io: Transactional outbox](https://microservices.io/patterns/data/transactional-outbox.html) — tabela outbox, message relay, polling vs leitura de log, consumidores idempotentes.
- [Amazon Builders' Library: Timeouts, retries and backoff with jitter](https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter) — timeouts, backoff exponencial com teto, jitter, amplificação de retentativas, idempotência, deslocamentos por host em jobs periódicos.
