> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/integracoes-webhooks/SKILL.md`; este arquivo nunca é carregado pelo Claude.

# Integrações e Webhooks

Este departamento cuida de toda fronteira em que seu sistema conversa com o de outra pessoa: chamadas que você faz, eventos que eles enviam a você e eventos que você envia aos seus clientes. O resultado garantido é que uma indisponibilidade, duplicata, replay, falsificação ou resposta lenta do outro lado degrada seu sistema com elegância, em vez de corromper dados ou derrubar você, e que toda integração é documentada, observável e substituível.

## Quando usar
- Chamar uma API de terceiros (pagamentos, WhatsApp/SMS, e-mail, emissão de NF-e, ERP, laboratório, serviços governamentais).
- Receber webhooks ou callbacks de um provedor.
- Enviar webhooks a clientes ou parceiros.
- Revisar timeouts, retentativas, segredos e tratamento de falhas de qualquer integração.

**Não é para:** o formato da sua própria API pública (`api-design`); mecânica de filas e cron (`jobs-filas`, da qual esta skill depende); pipelines de transferência de arquivos (`upload-arquivos`); armazenamento de credenciais na infraestrutura (gestão de segredos nos departamentos de infra/segurança).

## Modos
- **build** — implementa o wrapper cliente, o receptor de webhook, o armazenamento de eventos, a ferramenta de replay e a entrada do registro para uma integração.
- **review** — audita integrações de um sistema existente; a saída segue o Review Report em `../diretor/references/contract.md`
- **plan** — como chefe de integrações de um projeto novo; a saída segue o Department Plan do mesmo contrato

Sem modo informado: código existente mais "verificar/auditar" é review; algo a construir mais "planejar" é plan; caso contrário, build. Leia o Project Profile primeiro.

## Princípios centrais
1. **A rede não é confiável e os parceiros são mais lentos do que você pensa.** Toda chamada de saída tem timeout, orçamento de retentativas e caminho de falha.
2. **Nunca confie em uma requisição de entrada até a assinatura ser verificada**, sobre os bytes exatos recebidos.
3. **Confirme rápido, processe depois.** Guarde o evento, responda 2xx, trabalhe de forma assíncrona.
4. **Eventos chegam duas vezes, atrasados e fora de ordem.** Deduplique pelo id do evento; reconcilie buscando o estado atual quando a ordem importa.
5. **Isole o parceiro.** Um adaptador por provedor, mapeado para o seu modelo de domínio, para que uma mudança ou queda do provedor fique contida.
6. **Tudo é reprocessável.** Persista eventos crus e resultados para inspecionar e reprocessar falhas sem pedir ao parceiro.

## Fluxo (build)
1. Crie ou atualize a entrada do provedor no registro (Regras: Registro de integrações). Resultado: responsável, endpoints, autenticação, limites, sandbox e contatos registrados.
2. Leia a documentação do provedor sobre autenticação, rate limits, suporte a idempotência, semântica de erros, assinatura de webhooks e agenda de retentativas. Resultado: notas no registro.
3. Escreva o adaptador (cliente) atrás de uma interface: métodos tipados, timeouts, política de retry, mapeamento de erros, redação de segredos nos logs. Resultado: testes unitários com um servidor falso.
4. Para webhooks de entrada, construa o receptor: captura do corpo cru, checagem de assinatura e timestamp, inserção no armazenamento de eventos, 2xx, enfileiramento. Resultado: uma requisição forjada é rejeitada com 400/401 e nada é guardado como válido.
5. Construa o processador: idempotente pelo id do evento, tolerante a ordem, com status por evento. Resultado: entregar o mesmo evento duas vezes altera os dados uma só vez.
6. Adicione observabilidade e replay: painéis, alertas, um comando ou ação administrativa para reprocessar eventos. Resultado: runbook.
7. Adicione testes de contrato contra o sandbox ou fixtures gravadas. Resultado: job de CI.
8. Planeje a rotação de segredos e teste uma vez. Resultado: a verificação com dois segredos funciona.

## Regras

### Chamadas de saída
1. Defina um timeout de conexão (1-3 s) e um timeout total da requisição em toda chamada; nunca dependa dos padrões, que muitas vezes são infinitos. Escolha o total a partir do p99 observado do provedor mais margem (tipicamente 5-15 s; mais só com motivo documentado). O `fetch` do Node precisa de `AbortSignal.timeout(ms)`; o axios precisa de `timeout`.
2. Retente só operações idempotentes, e as não idempotentes só quando o provedor suporta chave de idempotência; envie a mesma chave em toda tentativa da mesma operação. Leituras são seguras de retentar.
3. Retente apenas falhas transitórias: erros de rede, timeouts, `408`, `429` (respeite `Retry-After`), `500`, `502`, `503`, `504`. Nunca retente outros `4xx`.
4. Use backoff exponencial com jitter e teto: até 3 tentativas inline (por exemplo 200 ms, 400 ms, 800 ms com jitter aleatório) em fluxos voltados ao usuário; agendas mais longas pertencem a jobs em background (`jobs-filas`).
5. Limite retentativas entre camadas: retente em um lugar só (o adaptador ou o job), porque as tentativas se multiplicam em camadas empilhadas. Adicione um orçamento de retentativas (por exemplo um token bucket que permite retentativas em até cerca de 10% das chamadas) para um parceiro com falha não receber uma tempestade de retentativas.
6. Coloque um circuit breaker em volta de cada provedor: abra após um limite de falhas numa janela (por exemplo 50% de falhas em 20 chamadas, ou 5 consecutivas), falhe rápido enquanto aberto, teste com poucas requisições em half-open e feche após sucessos. Enquanto aberto, devolva um fallback (enfileire o trabalho, degrade a funcionalidade) em vez de erro, quando possível. As retentativas devem parar quando o breaker abre.
7. Use um bulkhead: um pool de conexões ou limite de concorrência separado por provedor, para que um parceiro lento não esgote todos os seus workers.
8. Respeite os rate limits do provedor com um limitador no cliente e trate `429` como sinal para desacelerar.
9. Nunca chame um parceiro de forma síncrona dentro de uma transação de banco ou segurando um lock; faça depois do commit ou em um job.
10. Nunca siga redirecionamentos com credenciais; e se uma URL vier de entrada do usuário (destino de webhook configurado pelo cliente), defenda-se de SSRF: resolva o host, rejeite endereços privados, loopback, link-local e de metadados (por exemplo `169.254.169.254`), fixe a conexão no IP validado e desative redirecionamentos.
11. Mantenha segredos (chaves de API, client secrets) no gerenciador de segredos ou no ambiente, nunca em código ou logs; oculte cabeçalhos `Authorization` e corpos sensíveis nos logs; rotacione em um cronograma.
12. Mapeie erros do provedor para os seus tipos de erro; nunca repasse mensagens cruas ou stack traces do provedor aos usuários finais.
13. Guarde o id de requisição/correlação do provedor em cada chamada para o suporte poder citá-lo.

### Webhooks de entrada: verificar
14. Exponha uma rota por provedor (`POST /webhooks/<provider>`), só HTTPS, isenta de CSRF e de autenticação por sessão, protegida pela assinatura.
15. Verifique a assinatura sobre os bytes crus do corpo da requisição, antes de fazer parse e antes de qualquer processamento; frameworks que reserializam o JSON quebram a verificação, então configure a captura do corpo cru nessa rota.
16. Em esquemas HMAC-SHA256, recalcule a assinatura sobre exatamente o que o provedor documenta (por exemplo timestamp + `.` + corpo) com o segredo do endpoint e compare com uma função de tempo constante (`crypto.timingSafeEqual`), depois de checar que os tamanhos coincidem.
17. Rejeite requisições com timestamp fora de uma janela de tolerância (padrão 5 minutos) para barrar replay de requisições capturadas; nunca defina a tolerância como zero nem desative a checagem; mantenha os relógios dos servidores no NTP.
18. Aceite várias assinaturas em um cabeçalho (provedores enviam várias durante a rotação de segredos) e passe se qualquer uma válida bater; ignore esquemas de assinatura e entradas de cabeçalho desconhecidos em vez de falhar.
19. Se o provedor oferecer faixas de IP, use-as em lista de permissão como camada extra, nunca como única checagem.
20. Em assinatura inválida, devolva `400` ou `401` sem detalhes, registre a tentativa (sem o corpo) e alerte sobre picos. Para provedores sem assinatura, use um segredo aleatório longo no caminho da URL ou em cabeçalho mais lista de IPs, e verifique buscando o evento na API do provedor antes de agir.
21. Limite o tamanho do corpo (por exemplo 1 MB) e faça parse de forma defensiva; tipos de evento desconhecidos são confirmados e ignorados, nunca são erro.

### Webhooks de entrada: confirmar e processar
22. Persista o evento verificado em uma tabela `webhook_events` (provedor, id do evento, tipo, corpo cru, received_at, status, tentativas, last_error) com constraint única `(provider, event_id)`, então enfileire o processamento e devolva `2xx` imediatamente; responda antes de qualquer trabalho lento, pois provedores dão timeout e depois retentam.
23. Responda `2xx` quando o evento estiver guardado, mesmo que seja duplicata; responda `5xx` só quando falhou em guardá-lo, para o provedor retentar. Nunca devolva `3xx`; provedores tratam redirecionamentos como falha.
24. Deduplique pelo id do evento do provedor com a constraint única; quando dois eventos distintos descrevem o mesmo objeto, deduplique também no handler por id do objeto mais tipo.
25. Não presuma ordem. Use versão, sequência ou data de criação do evento só como dica; quando a ordem importa, busque o objeto atual na API do provedor e reconcilie com esse estado, ou ignore eventos mais antigos que a versão guardada.
26. Torne os handlers idempotentes e retomáveis: status por evento (`received`, `processing`, `processed`, `failed`, `ignored`), um contador de tentativas e retentativas pela fila com backoff; ao esgotar o limite, marque `failed` e alerte.
27. Trate explicitamente a resolução do tenant (id da conta ou metadados no evento para tenant) e defina o contexto do tenant antes de tocar nos dados; um evento de conta desconhecida é guardado como `ignored` com um motivo.
28. Guarde corpos crus por retenção limitada (por exemplo 30-90 dias), criptografados se contiverem dados pessoais ou de saúde, e depois expurgue.

### Logs, replay, reconciliação
29. Registre por evento: provedor, id do evento, tipo, tenant, resultado e duração, com o id da requisição; nunca registre segredos nem corpos completos com dados pessoais.
30. Construa uma ferramenta de replay: reexecute eventos `failed` ou selecionados a partir do payload cru guardado, pelo mesmo handler. Replay em massa de eventos que movimentam dinheiro ou enviam mensagens a clientes deve mostrar a contagem e uma amostra e obter confirmação explícita antes.
31. Rode um job periódico de reconciliação que lista objetos recentes na API do provedor e compara com o seu estado, porque webhooks podem se perder; alerte sobre divergência.
32. Forneça uma visão de operador: eventos recentes por status, com busca por id do evento.

### Rotação de segredos
33. Suporte dois segredos ativos por endpoint durante a rotação: verifique contra todos os segredos ativos, implante o novo e aposente o antigo após a sobreposição (provedores costumam permitir até uma semana; a Stripe permite até 7 dias).
34. Rotacione em um cronograma (por exemplo a cada 90 dias) e imediatamente diante de suspeita de vazamento; guarde o id do segredo e a data da rotação no registro; ensaie a rotação no sandbox.

### Enviando seus próprios webhooks
35. Assine cada entrega com HMAC-SHA256 sobre `id.timestamp.body`, enviando cabeçalhos de id, timestamp e assinatura (a convenção Standard Webhooks usa `webhook-id`, `webhook-timestamp`, `webhook-signature`); o id do evento é idêntico entre as retentativas.
36. Dê a cada endpoint de cliente seu próprio segredo, suporte dois segredos durante a rotação, exija HTTPS e aplique as regras de SSRF acima às URLs deles.
37. Entregue a partir de uma fila com backoff exponencial e jitter ao longo de cerca de três dias, trate `2xx` como sucesso, `3xx` e outros `4xx` como falha, desacelere em `429`, `502`, `504`, respeite `Retry-After`, desative o endpoint em `410` ou após falha prolongada com notificação, e exponha aos clientes logs de entrega e reenvio manual.
38. Envie payloads enxutos e versionados (`type`, `id`, `created`, `data`), documente os tipos de evento e ressalvas de ordenação, e nunca inclua segredos.

### Registro de integrações e testes
39. Mantenha um registro `integrations` (uma tabela ou um `docs/integrations.md` versionado) com, por provedor: finalidade, responsável, ambientes e URLs base, método de autenticação, nomes dos segredos e data de rotação, rate limits, política de timeout e retry, suporte a idempotência, rota de webhook e eventos tratados, dados enviados (com dados pessoais/de saúde sinalizados para a LGPD), situação de contrato/DPA, acesso ao sandbox, página de status e contato de suporte, comportamento de fallback.
40. Use o sandbox do provedor em desenvolvimento e CI; faça a URL base e as credenciais serem configuração, nunca ramificações no código. Grave respostas reais como fixtures para testes de contrato e atualize-as em um cronograma ou quando o provedor anunciar uma mudança.
41. Teste os modos de falha explicitamente: timeout, `429`, `500`, corpo malformado, evento duplicado, eventos fora de ordem, assinatura inválida, timestamp antigo. Um servidor falso (por exemplo MSW ou WireMock) torna isso repetível.
42. Acompanhe changelogs e depreciações de API dos provedores (cabeçalhos `Deprecation`/`Sunset`); agende a migração antes da data.
43. Antes de trocar uma integração de credenciais de sandbox para produção, ou de reprocessar eventos em produção, mostre a mudança e obtenha confirmação explícita.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Toda chamada de saída tem timeout de conexão e total | grep no uso do cliente HTTP; leia a configuração do cliente | high |
| 2 | Retentativas só em erros transitórios, com teto e jitter | Leia o código de retry | high |
| 3 | POSTs retentados levam chave de idempotência | Leia o adaptador nas operações de dinheiro/mensagem | high |
| 4 | Sem retentativas empilhadas entre camadas | Compare retry do cliente, do adaptador e do job | medium |
| 5 | Circuit breaker ou fail-fast equivalente por provedor | Leia o adaptador; procure breaker/limitador | medium |
| 6 | Limite de concorrência por provedor (bulkhead) | Leia a configuração de pool/limitador | medium |
| 7 | Nenhuma chamada a parceiro dentro de transação de banco aberta | Leia os blocos de transação | high |
| 8 | A rota de webhook verifica a assinatura sobre o corpo cru | Leia a rota e o middleware de corpo cru | critical |
| 9 | Comparação em tempo constante | grep por `===` em assinaturas vs `timingSafeEqual` | high |
| 10 | Tolerância de timestamp aplicada (nem zero, nem desativada) | Leia o código de verificação | high |
| 11 | A verificação aceita vários segredos ativos | Leia a verificação e a configuração | medium |
| 12 | O webhook devolve 2xx rápido e processa de forma assíncrona | Leia o handler e o uso da fila | high |
| 13 | Eventos guardados com constraint única provedor/id do evento | Leia o esquema | high |
| 14 | Processamento idempotente e tolerante a reordenação | Leia o handler; reaplique um evento em um teste | high |
| 15 | Eventos falhos têm status, tentativas e alerta | Leia o esquema e os alertas | medium |
| 16 | Existe mecanismo de replay documentado | Procure ferramentas e runbooks | medium |
| 17 | Um job de reconciliação compara com o provedor | Procure jobs agendados | medium |
| 18 | Segredos fora do código, dos logs e do repositório | grep por chaves; leia a redação do logger | critical |
| 19 | O procedimento de rotação é documentado e testado | Leia registro/runbook | medium |
| 20 | URLs fornecidas pelo usuário protegidas contra SSRF | Leia a validação de URL de saída | critical |
| 21 | Payloads crus têm retenção limitada e criptografia | Leia o esquema e o job de expurgo | medium |
| 22 | Existe registro de integrações e está atualizado | Leia `docs/integrations.md` ou a tabela | medium |
| 23 | Há sandbox/fixtures e testes de contrato no CI | Leia o CI e os diretórios de testes | medium |
| 24 | Há testes de modos de falha (timeout, 429, duplicata, assinatura inválida) | Leia os testes | medium |
| 25 | Webhooks de saída próprios são assinados, retentados e têm logs de entrega | Leia o código de envio | high |
| 26 | A rota de webhook é só HTTPS, isenta de CSRF e cookies | Leia a configuração da rota | medium |
| 27 | Dados pessoais/de saúde enviados a parceiros são justificados e listados | Leia a coluna de fluxo de dados do registro | high |

Os achados seguem a escala de severidade do contrato: critical, high, medium, low, cada um com evidência.

## Plano: o que este departamento entrega
- **foundation:** registro de integrações; padrão de adaptador e cliente HTTP compartilhado (timeouts, retry, redação); decisão sobre tratamento de segredos; tabela `webhook_events`; helper de verificação de assinatura sobre corpo cru; proteção contra SSRF.
- **mvp:** adaptadores de cada integração do lançamento com configuração de sandbox e testes de contrato; receptores de webhook com confirmar-e-processar; handlers idempotentes; alertas sobre eventos falhos e breakers abertos; comando de replay.
- **growth:** jobs de reconciliação; painéis de circuit breaker; webhooks de saída para clientes com logs de entrega; automação de rotação; provedores de fallback para caminhos críticos (por exemplo um segundo provedor de SMS ou e-mail); acompanhamento de custo por provedor.

Decisões que o usuário normalmente precisa tomar: quais provedores e sandboxes; comprar vs construir em pagamentos e mensageria; comportamento quando um provedor está fora (enfileirar e retentar, degradar, bloquear); retenção dos eventos crus; se os clientes precisam de webhooks de saída; quem é responsável por cada integração.

Depende de: `jobs-filas` (processamento assíncrono, retentativas, outbox), `api-design` (convenções de idempotência e erros), `modelar-banco` (tabelas de eventos, mapeamento de tenant), departamentos de segurança (gestão de segredos, revisão de compartilhamento de dados), `seguranca-conformidade` (contratos de operador com provedores para dados pessoais e de saúde), observabilidade.

## Antipadrões
- Processar o evento dentro da requisição do webhook — guarde, confirme, enfileire.
- Fazer parse do JSON e verificar a assinatura sobre o corpo reserializado — verifique os bytes crus.
- `signature === expected` — comparação em tempo constante.
- Timeouts padrão infinitos — timeouts explícitos de conexão e total.
- Retentar tudo, imediatamente, em três camadas — só transitórios, backoff, jitter, uma camada.
- Presumir entrega exactly-once e em ordem — deduplique por id e reconcilie.
- Descartar tipos de evento desconhecidos com 4xx — confirme e ignore.
- Um segredo compartilhado entre ambientes e clientes — um por endpoint, rotacionado, dois ativos durante a sobreposição.
- Tipos do SDK do provedor vazando para o domínio — adaptador e mapeamento.
- Chaves do provedor em `.env` commitado no git — gerenciador de segredos.
- Nenhum registro do que o provedor enviou — persista eventos crus com retenção limitada.

## Passagens de bastão
- `jobs-filas`: recebe jobs de processamento e entrega; fornece a mecânica de retry/DLQ/outbox da qual esta skill depende.
- `api-design`: fornece o formato de erro e as convenções do cabeçalho de idempotência; recebe requisitos de endpoints de callback.
- `modelar-banco`: fornece as estruturas `webhook_events` e `integrations`.
- `seguranca-conformidade` / `brasil`: recebem a coluna de fluxo de dados do registro (quais dados pessoais saem do sistema, para quem).
- Departamentos de infra/segurança: fornecem armazenamento de segredos, controles de egress e monitoramento.

## Fontes
- [Stripe: Receive Stripe events in your webhook endpoint](https://docs.stripe.com/webhooks) — verificação sobre corpo cru, esquema de assinatura `t`/`v1`, tolerância padrão de 5 minutos, 2xx rápido, tratamento de duplicatas por id do evento, sem garantia de ordem, filas assíncronas, rotação de segredo com sobreposição de até 7 dias, retentativas por até três dias.
- [Stripe API: Idempotent requests](https://docs.stripe.com/api/idempotent_requests) — chaves de idempotência para retentativa segura de POSTs.
- [Standard Webhooks specification](https://raw.githubusercontent.com/standard-webhooks/standard-webhooks/main/spec/standard-webhooks.md) — `webhook-id`, `webhook-timestamp`, `webhook-signature`, conteúdo assinado, assinaturas duplas para rotação, agenda de retentativas, tratamento de códigos de resposta.
- [Amazon Builders' Library: Timeouts, retries and backoff with jitter](https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter) — timeouts por chamada, backoff exponencial com teto, jitter, amplificação de retentativas, orçamentos de retry com token bucket, requisito de idempotência; também sua ressalva de que circuit breakers adicionam comportamento modal difícil de testar.
- [Azure Architecture Center: Circuit Breaker pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker) — estados fechado, aberto e half-open, relação com retry, quando não usar.
- [OWASP SSRF Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html) — checagens de resolução de DNS, bloqueio de faixas privadas, sem redirecionamentos, fixação de IP.
- [microservices.io: Transactional outbox](https://microservices.io/patterns/data/transactional-outbox.html) — consumidores idempotentes ao publicar a partir do banco.
- [OWASP API Security Top 10 (2023)](https://api-security.owasp.org/editions/2023/en/0x11-t10/) — SSRF e consumo inseguro de APIs como riscos nomeados.
