> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/notificacoes/SKILL.md`; este texto nunca é carregado pelo Claude.

# Notificações

Este departamento é dono da camada entre "algo aconteceu" e "a pessoa certa ficou sabendo no canal certo". O resultado garantido: toda notificação é disparada por um evento nomeado, roteada pelas preferências e pelo consentimento do destinatário, enviada uma única vez, repetida com segurança em caso de falha, renderizada para o seu canal com o mínimo de dados pessoais e visível num log de entrega; e os operadores recebem alertas nas ferramentas de chat que já usam, sem segredos no git.

## Quando usar
- Definir quais eventos notificam quem (lembretes de consulta, mudanças de agenda, falhas de pagamento, nova mensagem de paciente, alertas do sistema).
- Desenhar preferências, horário de silêncio, fallback entre canais (por exemplo WhatsApp, depois SMS, depois e-mail) e uma caixa de notificações dentro do app.
- Enviar alertas para operadores ou para a equipe em Telegram, Discord, Slack, e-mail e similares com o Apprise.
- Revisar código de notificações atrás de duplicatas, envios perdidos, spam ou vazamento de dados.

**Não serve para:** os templates de e-mail, SPF/DKIM/DMARC e detalhes do provedor (`emails`); a API do WhatsApp Business, aprovação de templates e regras de opt-in (`whatsapp`); a implementação de fila e worker (`jobs-filas`); limites de monitoramento e desenho de plantão (`observabilidade`, `incidentes`).

## Modos
- **build** — produz o catálogo de eventos, o modelo de preferências, a função de roteamento, os adaptadores de canal, os templates, o log de entrega e a configuração do Apprise para alertas de operadores
- **review** — audita um sistema de notificações existente; a saída segue o Relatório de Revisão em `../diretor/references/contract.md`
- **plan** — como chefe de notificações de um projeto novo; a saída segue o Plano de Departamento do mesmo contrato

## Princípios centrais
1. **Eventos, não mensagens.** O código de negócio emite um evento nomeado (`appointment.reminder_due`); a camada de notificações decide quem ouve o quê e onde. O código de negócio nunca escolhe canal.
2. **Escolha do destinatário e consentimento vêm primeiro.** Preferências e consentimento por canal são entradas do roteamento, não detalhes de depois; algumas mensagens (segurança, cobrança) são obrigatórias, o resto é opcional.
3. **Entrega "ao menos uma vez" exige idempotência.** Filas repetem; a camada de notificações precisa garantir que uma repetição nunca gere uma segunda mensagem.
4. **Menos é mais.** Cada notificação a mais ensina as pessoas a ignorar a próxima. Agrupe, faça resumos e limite a taxa.
5. **Canais são diferentes.** Um template de WhatsApp, um e-mail e uma notificação push são artefatos diferentes, com limites e regras diferentes; compartilhe o evento e os dados, não o texto.

## Fluxo de trabalho (build)
1. Leia o Perfil do Projeto (canais disponíveis, volume, público: pacientes, equipe da clínica, operadores). Liste os eventos que notificam e classifique cada um: obrigatório ou opcional, urgente ou não, público, canais padrão. Resultado: a tabela do catálogo de eventos (nome, gatilho, público, categoria, prioridade, canais, ids de template, contém dados pessoais?).
2. Modele preferências e consentimento (Regras 6-12): categorias, canais, horário de silêncio, fuso horário, registros de opt-in por canal.
3. Escreva o dispatcher (Regras 13-22): `notify(event, recipient, data, idempotencyKey)` resolve as preferências, escolhe os canais e enfileira um job por canal (veja `jobs-filas`). Resultado: uma função que o código de negócio chama.
4. Escreva um adaptador por canal atrás de uma interface comum `send({to, template, data, locale}) -> {providerId}` (Regras 23-28). O e-mail passa pela skill `emails`, o WhatsApp por `whatsapp`, o in-app grava numa tabela.
5. Adicione o log de entrega, os callbacks de status e as regras de nova tentativa ou fallback (Regras 29-33).
6. Adicione os alertas de operadores com o Apprise (Regras 34-44).
7. Teste: matriz de preferências, horário de silêncio ao longo do fuso e das mudanças de horário de verão, evento duplicado, falha do provedor com fallback, descadastro no meio do caminho.
8. Resuma: eventos ligados, canais no ar, itens que faltam decidir.

## Regras

### Eventos e catálogo
1. Nomeie eventos como `<domínio>.<fato passado ou devido>` (`appointment.created`, `appointment.reminder_due`, `invoice.payment_failed`, `message.received`). Cada evento tem um dono, um schema de payload e um público documentado.
2. Classifique toda notificação: **obrigatória** (alertas de segurança, mudanças de senha e e-mail, falha de cobrança, consulta cancelada pela clínica) ou **opcional** (lembretes, novidades, dicas). As obrigatórias ignoram descadastro de marketing mas ainda respeitam a validade do canal e devem usar o canal disponível mais seguro.
3. Dê a cada evento uma prioridade (`critical`, `high`, `normal`, `low`) que controla fallback, exceção ao horário de silêncio e agrupamento. Só segurança e mudanças iminentes de atendimento podem passar por cima do horário de silêncio.
4. Os payloads levam ids e o mínimo de campos necessários, não registros inteiros. O template não busca nada; o dispatcher resolve os dados uma vez.
5. Mantenha um template por evento, por canal, por idioma (padrão `pt-BR`), versionado no repositório, com uma lista tipada de variáveis validada antes do envio (variável faltando falha o job, nunca envia "Olá undefined").

### Preferências, consentimento, horário de silêncio
6. Guarde preferências por usuário, por categoria, por canal (`notification_preferences`: usuário, categoria, canal, habilitado, updated_at). Ofereça padrões por tipo de usuário, uma página de preferências e um caminho de descadastro em toda mensagem opcional.
7. Guarde o consentimento por canal como um registro separado (canal, finalidade, texto exibido, data e hora, origem, revoked_at); WhatsApp e SMS para marketing e lembretes exigem opt-in documentado (veja `whatsapp`, `lgpd`). Sem registro de consentimento, sem mensagem opcional naquele canal.
8. Respeite descadastros na hora e entre canais quando o usuário pediu ("PARAR" no WhatsApp desativa o WhatsApp para aquela categoria imediatamente); mantenha uma lista de supressão que o roteamento consulta primeiro.
9. O horário de silêncio é por destinatário, no fuso horário dele (padrão `America/Sao_Paulo`, guarde o fuso, nunca um deslocamento), por exemplo 21:00-08:00 para mensagens opcionais. Mensagens retidas são entregues no fim da janela de silêncio, não descartadas, a menos que expirem (um lembrete de consulta que já passou é descartado).
10. Verifique os endereços de canal antes de usar (e-mail confirmado, telefone confirmado por código); mantenha um marcador `last_failure` para que endereços ruins deixem de ser usados e o usuário seja convidado a atualizá-los.
11. Limite a taxa por destinatário e categoria (por exemplo no máximo 3 mensagens opcionais por dia) e agrupe ou resuma itens de baixa prioridade; nunca envie o mesmo lembrete em dois canais ao mesmo tempo, a menos que a prioridade exija.
12. Usuários da equipe decidem os próprios canais para alertas operacionais; os administradores da clínica definem padrões para a clínica toda, mas as preferências de contato dos pacientes pertencem ao paciente.

### Roteamento e despacho
13. Um único ponto de entrada: `notify(event, recipientId, data, { idempotencyKey })`. Construa a chave a partir do fato de negócio (por exemplo `appointment.reminder_due:<appointmentId>:<scheduledFor>`) e imponha-a com uma constraint única numa tabela `notifications`, de modo que um evento duplicado não faça nada.
14. O roteamento é uma função pura e testável de (evento, preferências do destinatário, consentimento, saúde do canal, hora): devolve a lista ordenada de canais e o horário mais cedo de envio. Mantenha-a sem I/O para poder testá-la com uma tabela de casos.
15. Cadeia de fallback por evento, por exemplo lembretes: WhatsApp, depois SMS, depois e-mail; segurança: e-mail mais in-app. Passe ao próximo canal só diante de falha permanente ou de um timeout de entrega definido (por exemplo sem confirmação de entrega em 15 minutos para itens urgentes), nunca por causa de um descadastro do usuário.
16. Persista antes de enviar: grave uma linha em `notifications` (status `queued`) e uma linha em `notification_deliveries` por tentativa de canal, depois enfileire. O job de envio lê o estado, então uma queda não perde nem duplica trabalho.
17. Envie de forma assíncrona a partir de workers; transações de negócio não podem esperar um provedor (veja `jobs-filas`). Emita eventos depois do commit da transação do banco (padrão outbox), para que um rollback nunca envie mensagem sobre algo que não aconteceu.
18. Notificações agendadas (lembretes 24 h e 2 h antes) são calculadas a partir do horário da consulta na hora do envio; se a consulta mudou ou foi cancelada, reverifique e cancele o job pendente.
19. Tente de novo falhas transitórias (rede, 429, 5xx) com backoff exponencial e jitter, limite de cerca de 5 tentativas, respeitando o `Retry-After` do provedor; não tente de novo erros permanentes (número inválido, bloqueado, descadastrado). Mande os jobs esgotados para uma fila de mensagens mortas (DLQ) e alerte.
20. Limite os envios à taxa do provedor; a queda de um provedor não pode travar os outros canais (filas ou concorrência separadas por canal).
21. Nunca trave o fluxo do usuário porque uma notificação falhou; registre, tente de novo e mostre as falhas à equipe numa tela administrativa de "notificações".
22. Torne as operações reexecutáveis: uma entrega que falhou pode ser reenviada pelo id com a mesma chave de idempotência, e o log mostra quem fez isso.

### Canais e templates
23. Interface de adaptador comum e uma implementação por canal; adicionar um canal não deve mudar o código de negócio nem a assinatura da função de roteamento.
24. In-app: uma tabela `notifications` é a fonte da verdade (lida, não lida, arquivada), entregue ao vivo por SSE ou WebSocket com polling de reserva; o canal in-app é o único com disponibilidade garantida, então use-o como fallback final para itens importantes.
25. E-mail: delegue a `emails` (fila, templates, supressão); WhatsApp: delegue a `whatsapp` (templates aprovados, opt-in, regras da janela de 24 horas); SMS e push: adaptadores de provedor com seus próprios limites de tamanho (texto simples, sem conteúdo clínico pessoal).
26. Mantenha o texto curto e acionável: o quê, quando, um link ou opção de resposta. Inclua o nome da clínica para o paciente reconhecer o remetente.
27. Nunca inclua informação clínica (diagnóstico, exame, tratamento) em nenhum push, SMS, WhatsApp ou pré-visualização de tela bloqueada; envie "Você tem uma nova mensagem da Clínica X" com um link para a área autenticada. Se a data da consulta e o nome do médico podem aparecer é uma decisão com a clínica e o encarregado (veja `lgpd`).
28. Links em mensagens são `https`, de curta duração ou assinados, e levam a um login para qualquer coisa sensível; não use encurtadores de URL de terceiros para links pessoais.

### Log de entrega e observabilidade
29. Registre cada tentativa: id da notificação, canal, provedor, id da mensagem no provedor, status (`queued`, `sent`, `delivered`, `read`, `failed`, `suppressed`), código de erro, horários. Não guarde corpos completos de mensagens com dados pessoais por mais tempo que o necessário.
30. Consuma os callbacks de status dos provedores (recibos de entrega, bounces) por webhooks verificados (veja `integracoes-webhooks`) e atualize a linha de entrega; eles orientam as decisões de fallback.
31. Acompanhe por canal: taxa de envio, de entrega, de falha, atraso de fila, tamanho da DLQ, taxa de descadastro. Alerte sobre quedas na taxa de entrega e filas crescendo (veja `observabilidade`).
32. Ofereça uma tela de suporte para responder "o paciente recebeu o lembrete?" a partir do log, com o canal e a hora, sem expor corpos de mensagens além do que a equipe pode ver.
33. A retenção dos logs de entrega é uma decisão com `lgpd` (guardam telefones e e-mails); defina uma limpeza automática.

### Alertas de operadores e da equipe com o Apprise
34. Use o Apprise para alertas a quem opera o sistema (erros, jobs com falha, deploys, falhas de webhooks de pagamento, status de backup), não como motor de notificações para pacientes: mensagens a pacientes precisam de consentimento por paciente, templates e recibos de entrega, que o dispatcher acima fornece. O Apprise (BSD-2) é uma biblioteca Python e CLI; a partir de um backend TypeScript rode o contêiner Apprise API (`caronc/apprise`, porta 8000) e chame-o por HTTP, ou chame a CLI `apprise` em scripts.
35. O Apprise descreve cada destino como uma URL (por exemplo `tgram://<token do bot>/<id do chat>`, `mailto://...`), então adicionar Telegram, Discord ou Slack é mudança de configuração, não de código. Procure o formato de URL de cada serviço na lista de serviços do Apprise; não o adivinhe.
36. Mantenha as URLs de destino num arquivo de configuração ou em variáveis de ambiente fora do git; elas contêm tokens. Use a seção `template:` da configuração YAML com placeholders `${NOME}` para os segredos e preencha-os pelo ambiente (`APPRISE_TEMPLATE_<NOME>`) ou por chamada, para que o arquivo em si possa ser versionado com segurança.
37. Agrupe destinos com tags na configuração (por exemplo `ops`, `critical`, `billing`, `product`) e notifique por tag. Várias tags na opção `-g` da CLI são OU (união); vírgula entre tags é E (interseção); a tag reservada `all` notifica tudo. Tags podem ter um prefixo de prioridade para escalonamento (`1:alerts`, `5:alerts`): notificar `alerts` tenta primeiro a prioridade 1 e só escala ao próximo grupo se o primeiro falhar.
38. Uma tag pode levar uma contagem de novas tentativas por chamada (por exemplo `alerts:3` tenta de novo cada serviço casado até 3 vezes), mas mantenha também seu próprio tratamento de nova tentativa e dead-letter em volta da chamada HTTP.
39. Uso por REST com a Apprise API: `POST /notify/{KEY}` envia por uma configuração salva e `tag` seleciona os destinos; `POST /notify` é sem estado e recebe `urls` na requisição. Os campos JSON são `body` (obrigatório), `title`, `type` (`info`, `success`, `warning`, `failure`), `format` (`text`, `markdown`, `html`) e `tag`. Envie `Content-Type: application/json`. Uma chave de configuração inexistente devolve 404.
40. Proteja a Apprise API: ela não tem autenticação por padrão, então defina `APPRISE_AUTH_REQUIRED=yes`, deixe-a só na rede privada (nunca publique a porta 8000 na internet), monte `/config` como volume e prefira a implantação endurecida (não-root, sistema de arquivos somente leitura, capabilities removidas). Trate o modo sem estado como perigoso quando os chamadores não são totalmente confiáveis: ele envia para qualquer URL que receber.
41. Nunca aceite uma URL do Apprise ou um valor de template de um usuário final. Uma URL pode apontar para hosts internos (server-side request forgery) e valores de template podem alterar qualquer parte de uma URL, inclusive o host; para chamadores menos confiáveis desative os templates (`APPRISE_ALLOW_TEMPLATES=no` ou `AppriseAsset(allow_templates=False)`) ou use apenas configurações nomeadas, e defina `STRICT_MODE=yes` para rotas conhecidas e limites de taxa mais apertados.
42. Alertas devem ser deduplicados e ter a taxa limitada antes de chegar ao Apprise (um loop de crash enviando 1.000 mensagens é um incidente por si só): agrupe por fingerprint, envie o primeiro na hora e depois um resumo a cada poucos minutos.
43. O texto do alerta não deve conter segredos, dados de pacientes nem stack traces completos com dados pessoais; inclua o serviço, o ambiente, o que falhou, um link para o painel e um id de requisição.
44. Conheça os modos de falha: o Apprise informa o sucesso por serviço; se um serviço cai, os outros ainda enviam. Uma variável de template obrigatória e ausente faz esse serviço ser pulado e a CLI sair com status 4; use `--dry-run` para checar a configuração sem enviar.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | O código de negócio chama um único ponto `notify`; nenhum canal escolhido na lógica de negócio | grep de SDKs de provedor e chamadas de canal fora dos adaptadores | medium |
| 2 | Toda notificação tem chave de idempotência com constraint única | Ler o schema; repetir um evento duas vezes num teste | high |
| 3 | Eventos são emitidos depois do commit (outbox) | Ler onde `notify` é chamado em relação à transação | high |
| 4 | Existem preferências por categoria e canal e o roteamento as checa | Ler a função de roteamento e os testes | high |
| 5 | Existem registros de consentimento por canal para WhatsApp e SMS; sem registro, sem mensagem opcional | Ler a tabela de consentimento e o roteamento | critical |
| 6 | O descadastro vale imediatamente para mensagens já na fila | Descadastrar com um job pendente; confirmar que é suprimido | high |
| 7 | Horário de silêncio usa o fuso do destinatário, não um deslocamento fixo; mensagens retidas são enviadas ou expiram | Ler o código de tempo; testar na virada de horário de verão e à meia-noite | medium |
| 8 | Obrigatório versus opcional é explícito; só itens urgentes passam por cima do silêncio | Ler o catálogo de eventos | medium |
| 9 | O roteamento é uma função pura com testes em tabela | Ler os testes | low |
| 10 | O fallback ocorre por falha permanente ou timeout, não por descadastro | Ler a lógica de fallback | medium |
| 11 | Novas tentativas limitadas com backoff e jitter; erros permanentes não são repetidos; existe dead-letter | Ler a config dos jobs | high |
| 12 | A queda de um provedor não trava os outros canais | Ler a separação de filas e concorrência | medium |
| 13 | Nenhum dado clínico em push, SMS, texto de WhatsApp ou assuntos de e-mail | Ler os templates | critical |
| 14 | Links de mensagens são https, assinados ou de curta duração, e exigem login para páginas sensíveis | Ler a geração de links | high |
| 15 | O log de entrega cobre cada tentativa com status e id do provedor; recibos o atualizam | Ler o schema e o handler de webhook | medium |
| 16 | Callbacks de webhook verificam assinaturas | Ler os handlers (veja `integracoes-webhooks`) | high |
| 17 | Limites de taxa por destinatário e resumo para itens de baixa prioridade | Ler a lógica de limite | medium |
| 18 | Lembretes agendados reverificam o estado e cancelam quando a consulta mudou | Mudar uma consulta num teste; confirmar que o job antigo é cancelado | high |
| 19 | Retenção e limpeza do log de entrega definidas | Ler o job de retenção e a política | medium |
| 20 | Apprise (se usado): API em rede privada com autenticação exigida; não exposta publicamente | Ler o compose ou a configuração de implantação | critical |
| 21 | URLs de destino e tokens do Apprise fora do git (ambiente ou cofre de segredos) | grep no repo por `tgram://`, `discord://`, `slack://`, `mailto://` com credenciais | critical |
| 22 | Nenhuma URL do Apprise ou valor de template fornecido por usuário; templates desativados onde os chamadores não são confiáveis | Ler os pontos de chamada | high |
| 23 | Alertas de operadores deduplicados e com taxa limitada; sem segredos nem dados de pacientes | Ler o helper de alertas | medium |

## Plano: o que este departamento entrega
- **Fundação:** catálogo de eventos; tabelas `notifications` e `notification_deliveries` com idempotência; o dispatcher `notify` com roteamento puro; canal in-app; tabela de preferências com padrões sensatos; Apprise API (rede privada, autenticação exigida) com as tags `critical` e `ops` ligadas ao Telegram, Discord ou Slack da equipe para alertas de erro e falha de jobs.
- **MVP:** canal de e-mail via `emails`; canal de WhatsApp via `whatsapp` para confirmação e lembretes de consulta com captura de consentimento; horário de silêncio; cadeia de fallback; recibos de entrega e webhooks; página de preferências; cancelamento de lembretes quando algo muda; tela de suporte com o status de entrega.
- **Crescimento:** canais de SMS e push; resumos e agrupamento; configurações e marca de notificações por clínica; editor de templates com aprovação; análise de notificações (taxas de entrega, leitura e descadastro); testes A/B do horário dos lembretes para reduzir faltas; acompanhamento do custo por canal (veja `custos-cloud`).
- **Decisões que o usuário precisa tomar:** quais canais os pacientes têm no MVP (recomendação: WhatsApp mais e-mail, in-app para a equipe); padrões de horário de silêncio (recomendação: 21:00-08:00 local, exceto itens urgentes); ordem e timeouts do fallback; se os pacientes escolhem categorias ou só ligam e desligam; que detalhes de consulta podem aparecer numa mensagem (com o encarregado); se os alertas de operadores vão para Telegram, Discord ou Slack.
- **Dependências:** `jobs-filas` (filas e agendamentos), `emails`, `whatsapp`, `lgpd` (consentimento e dados nas mensagens), `integracoes-webhooks` (recibos), `observabilidade` (métricas e alertas), `auth` (avisos de segurança), `segredos-config` (tokens).

## Antipadrões
- Chamar o SDK de e-mail ou de WhatsApp direto de um controller, de modo que todo canal novo mexe no código de negócio.
- Enviar dentro da transação do banco e notificar sobre um registro que depois sofreu rollback.
- Sem chave de idempotência: um job repetido envia o lembrete duas vezes e os pacientes reclamam.
- Tratar o Apprise como o sistema de notificações de pacientes; ele não tem noção de consentimento por paciente nem de recibos de entrega.
- Versionar URLs `tgram://token/chat` no repositório, ou expor a porta da Apprise API na internet sem autenticação.
- Passar ao Apprise uma URL digitada por um usuário "para ele configurar o próprio Slack".
- Horário de silêncio calculado com deslocamento UTC em vez de fuso horário, quebrando duas vezes por ano.
- Colocar o diagnóstico ou o nome do exame no texto do push para o paciente "ver na hora".
- Fallback que reenvia por um canal do qual o usuário se descadastrou.
- Alertas sem deduplicação: um loop de crash inunda o canal da equipe e esconde o problema real.

## Handoffs
- `jobs-filas`: envios atrasados, agendados e repetidos; fila de mensagens mortas; concorrência por canal.
- `emails`: o canal de e-mail (templates, domínio, supressão, descadastro).
- `whatsapp`: o canal de WhatsApp (opt-in, templates aprovados, janela de conversa, webhooks de status).
- `integracoes-webhooks`: endpoints verificados de recibos de entrega dos provedores.
- `lgpd`, `trilha-auditoria`: registros de consentimento, retenção dos logs de entrega, auditoria de reenvios manuais.
- `observabilidade`, `incidentes`: métricas de entrega, roteamento de alertas e plantão, onde os alertas do Apprise são consumidos.
- `segredos-config`: URLs do Apprise, tokens de bots e chaves de API.
- `seguranca`: revisão de SSRF em todo lugar que aceita uma URL; exposição da Apprise API.
- `auth`: avisos de segurança (novo dispositivo, troca de senha) como notificações obrigatórias.

## Fontes
- [Apprise (caronc/apprise, BSD 2-Clause)](https://github.com/caronc/apprise) — modelo de uma URL por serviço, tags com lógica OU e E, prefixos de prioridade e novas tentativas por chamada nas tags, configuração YAML com placeholders `template:` e `APPRISE_TEMPLATE_<NOME>`, API Python (`notify`, tags, anexos), status de saída 4 e `--dry-run`, notas de segurança sobre templates; lidos no README e em `apprise/apprise.py` do clone local, escritos com minhas palavras.
- [Apprise API (caronc/apprise-api)](https://github.com/caronc/apprise-api) — `POST /notify` e `POST /notify/{KEY}`, campos JSON (`body`, `title`, `type`, `format`, `tag`, `template`), porta 8000, volume `/config`, `APPRISE_AUTH_REQUIRED`, `APPRISE_ALLOW_TEMPLATES`, `STRICT_MODE`, orientação de implantação endurecida. Lido na página do GitHub; só os primeiros 100.000 caracteres, então algumas variáveis de ambiente podem faltar aqui.
- [Site de documentação do Apprise](https://appriseit.com/getting-started/) — referenciado pelo README para os formatos de URL dos serviços (não aberto individualmente; consulte cada serviço lá).
- [LGPD, Lei 13.709/2018](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm) — art. 8º § 5º e art. 18 inciso IX sobre revogação do consentimento; relevante para o descadastro por canal.
- Padrões (outbox, chaves de idempotência, nova tentativa com jitter, fila de mensagens mortas): prática geral de engenharia, não tirada de uma única fonte.
