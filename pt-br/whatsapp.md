> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/whatsapp/SKILL.md`; este arquivo nunca é carregado pelo Claude.

# WhatsApp (Business Platform oficial)

Este departamento cuida de toda mensagem que um produto envia ou recebe pelo WhatsApp: configuração da conta, templates, consentimento, webhooks, limites e alternativas. Resultado garantido: as mensagens são entregues pela Cloud API oficial, só para quem deu opt-in, todo status é acompanhado e o número da empresa fica protegido contra banimento.

## Quando usar
- Enviar lembretes de consulta, confirmações, avisos de pagamento, respostas de suporte ou códigos pelo WhatsApp.
- Escolher entre a Cloud API direta e um Business Solution Provider (BSP).
- Auditar templates, registros de consentimento, tratamento de webhooks e qualidade.

**Não é para:** projetar agentes conversacionais de IA; cobrar clientes (veja `pagamentos-brasil`); desenho de SMS ou e-mail em si, exceto como alternativa; aconselhamento jurídico sobre consentimento.

## Modos
- **build** — configura e implementa a integração: checklist da conta, catálogo de templates, serviço de envio, handler de webhook, base de consentimento, alternativas.
- **review** — audita o uso do WhatsApp em um sistema existente; a saída segue o Review Report de `../diretor/references/contract.md`
- **plan** — como chefe de mensageria em um projeto novo; a saída segue o Department Plan do mesmo contrato

## Princípios centrais
1. **Somente o canal oficial.** Os termos e a fiscalização da plataforma podem remover o acesso; um cliente não oficial põe em risco o número e o negócio.
2. **Consentimento primeiro.** Nenhuma mensagem sem opt-in registrado, e o opt-out é respeitado imediatamente em todos os canais.
3. **Templates são a superfície do produto.** Fora da janela de 24 horas só se enviam templates aprovados, então desenho, categoria e redação são trabalho de engenharia.
4. **Status são eventos, não fatos.** Status de entrega e leitura chegam atrasados, duplicados e às vezes nunca; o sistema deve funcionar sem eles.
5. **Qualidade é capacidade.** Bloqueios e denúncias reduzem limites e podem pausar templates; envie menos, envie o que é relevante.
6. **Regras, preços e limites da Meta mudam.** Linke a página oficial; nunca fixe no código.

## Fluxo de trabalho (build)
1. Leia o Project Profile; liste os tipos de mensagem (lembrete, confirmação, pagamento, suporte), idiomas, volume por dia e quem é o remetente (clínica, SaaS). Resultado: catálogo de mensagens com palpite de categoria para cada uma.
2. Decida a rota com `references/setup-and-routes.md` (Cloud API direta vs BSP). Resultado: decisão registrada; dono do portfólio Meta Business nomeado.
3. Conclua os pré-requisitos da conta: portfólio Meta Business, verificação do negócio quando necessária, conta WhatsApp Business, número de telefone e nome de exibição. Resultado: checklist de `references/setup-and-routes.md` marcado.
4. Crie o modelo de consentimento (`references/consent-and-templates.md`): `contact_consents`, `opt_out`. Resultado: nenhuma função de envio funciona sem consulta de consentimento.
5. Crie e submeta os templates; guarde `template_name`, idioma, categoria, status. Resultado: todos os templates necessários `APPROVED` na conta de teste.
6. Implemente o serviço de envio: uma função por tipo de mensagem, montando o payload do template, com idempotência do seu lado e um `wamid` guardado por mensagem. Resultado: um envio cria uma linha em `outbound_messages`.
7. Implemente o endpoint de webhook: handshake de verificação, checagem de assinatura, guardar evento bruto, responder 200, processar de forma assíncrona, atualizar status, tratar mensagens recebidas e opt-outs. Resultado: reenviar um evento é inofensivo.
8. Implemente as alternativas (e-mail ou SMS) e as regras de falha. Resultado: um envio de template que falha aciona a alternativa dentro do atraso definido.
9. Monitore qualidade e limites; alerte em pausa de template, mudança de faixa e picos de erro. Resultado: existe painel ou alerta.
10. Mostre ao usuário a lista de go-live (negócio verificado, token permanente no cofre de segredos, URL do webhook, templates aprovados, texto de consentimento) e espere confirmação explícita antes de mandar mensagens a pessoas reais.

## Regras

### Plataforma oficial e banimentos
1. Use somente a WhatsApp Business Platform (Cloud API) ou um BSP construído sobre ela. Nunca use bibliotecas não oficiais nem automação do app comum ou do WhatsApp Web (por exemplo, bibliotecas que emulam uma sessão por QR code): a política de mensagens permite que o WhatsApp limite ou remova o acesso por violações, e o número e seu histórico podem ser perdidos. A página da política não cita clientes não oficiais explicitamente; a regra é a leitura conservadora e o usuário precisa aceitá-la.
2. Nunca envie mensagens em massa não solicitadas; nunca compre nem raspe listas de contatos.
3. A plataforma de negócios proíbe compartilhar informações de conversas de clientes com outros clientes e compartilhar números completos de cartão de pagamento ou identificadores sensíveis semelhantes em mensagens. Nunca coloque dados de cartão nem números de documentos em uma mensagem.
4. A Meta pode alterar a política sem aviso; revise a página da política a cada release importante.

### Configuração da conta
5. Crie um app Meta e use um token de acesso permanente de um **usuário do sistema** (system user) com as permissões `business_management`, `whatsapp_business_messaging` e `whatsapp_business_management`, como descreve o guia de primeiros passos. Nunca use o token temporário em produção e nunca commite tokens.
6. A verificação do negócio afeta a capacidade: segundo a página de limites de mensagens, é um dos caminhos para sair dos 250 iniciais para 2.000 destinatários por 24 horas. Comece a verificação cedo (documentos da empresa coerentes com os dados do CNPJ).
7. Mantenha um número por finalidade clara quando possível; os limites são compartilhados no nível do portfólio, então uma rajada de marketing em um número pode consumir a capacidade dos lembretes de consulta em outro.
8. Cadastre o nome de exibição que corresponde à clínica ou empresa; o limite de templates é maior para portfólios verificados com nome de exibição aprovado (visão geral de templates).
9. Guarde `phone_number_id`, id da WABA e o app secret no cofre de segredos; o app secret assina os webhooks.

### Templates e categorias
10. Escolha a categoria pela finalidade: **utility** (utilidade) acompanha uma ação ou pedido do usuário e não pode ser promocional; **marketing** cobre promoção e construção de relacionamento (conteúdo misto ou pouco claro é tratado como marketing); **authentication** (autenticação) serve só para senhas de uso único, com regras específicas de botão. A Meta pode recategorizar templates; você é avisado por webhook e pode pedir revisão dentro de uma janela limitada.
11. Lembretes e confirmações de consulta: a página de categorização não os menciona explicitamente; espera-se que sejam utility se o texto for transacional (paciente, data, hora, local, confirmar ou remarcar) e sem promoção. Trate a categoria como pergunta em aberto até a Meta aprovar, e nunca coloque ofertas em um lembrete.
12. Escreva templates com variáveis para nome, data, hora, local e uma ação curta; evite detalhes sensíveis de saúde no corpo (veja as regras de LGPD); prefira texto neutro como "sua consulta em 12/03 às 14:00".
13. Os templates passam por revisão automática; os valores de status incluem `APPROVED`, `REJECTED`, `PAUSED`; baixa qualidade ou baixa taxa de leitura podem pausar ou desativar um template. Assine os webhooks `message_template_status_update` e `template_category_update` e alerte sobre eles.
14. Mantenha um catálogo de templates no repositório (nome, idioma, categoria, corpo, variáveis, finalidade, responsável). Versione os templates por sufixo no nome; edições voltam para revisão.
15. Limites: portfólios não verificados podem ter 250 templates, verificados até 6.000; a criação tem limite por hora (visão geral de templates). Não gere templates dinamicamente por cliente.
16. Um template enviado fora da janela deve ser enviado como mensagem de template; um template pode ser enviado a qualquer momento, uma mensagem de texto livre só dentro da janela.

### Janela de 24 horas e conversas
17. A janela de atendimento ao cliente abre quando o usuário escreve ou liga e dura 24 horas, reiniciando a cada nova mensagem do usuário. Dentro dela você pode enviar mensagens livres; fora, somente templates.
18. Registre `window_expires_at` por contato a partir das mensagens recebidas. Antes de enviar texto livre, confira; caso contrário envie um template que convide o usuário a responder.
19. Automação dentro da janela é permitida, mas deve oferecer um caminho rápido e claro até um humano (transferência, telefone, e-mail ou suporte web), como exige a política.
20. Anúncios Click-to-WhatsApp abrem uma janela de entrada gratuita mais longa conforme a página de preços da Meta; confira os termos atuais antes de construir sobre isso.
21. A cobrança é por mensagem entregue, por categoria e país do destinatário, desde 1º de julho de 2025; as tarifas só mudam no primeiro dia de janeiro, abril, julho e outubro. Nunca fixe tarifas; leia a tabela de preços atual da Meta e peça ao usuário para confirmar o orçamento.

### Opt-in, opt-out e LGPD
22. Mande mensagens somente a pessoas que forneceram o número e concordaram em receber mensagens do seu negócio; o opt-in deve nomear o negócio e deixar claro que mensagens virão. Os métodos podem ser formulário web, SMS, URA ou formulário em papel assinado.
23. Registre para cada consentimento: contato, canal, categorias de mensagem, versão do texto, timestamp, origem (URL do formulário, user agent ou usuário da equipe) e evidência. Guarde em `contact_consents`; nunca presuma consentimento a partir de um número encontrado no banco.
24. Peça consentimento separado para marketing e para transacional; um paciente que agendou uma consulta pode razoavelmente esperar lembretes, mas marketing precisa de opt-in próprio.
25. Respeite pedidos de opt-out feitos dentro ou fora do WhatsApp: ofereça um jeito claro (palavra-chave ou botão como PARAR/STOP, ou o canal da clínica) e bloqueie imediatamente todo envio posterior, inclusive templates. Processe as palavras-chave recebidas no handler de webhook.
26. A base legal da LGPD (Lei 13.709/2018) é escolhida com um advogado: consentimento ou outra base para mensagens transacionais. Informação de saúde é dado pessoal sensível; mantenha o texto das mensagens mínimo e evite diagnósticos, procedimentos ou resultados em templates. Nota de pergunta em aberto: não consegui abrir o texto da lei nesta pesquisa; verifique os artigos em planalto.gov.br.
27. Mantenha uma política de retenção para conversas e payloads de webhook; atenda requisições de titulares (acesso, eliminação) em `outbound_messages`, `inbound_messages` e eventos brutos.
28. Nunca envie mensagens a números que retornaram como inválidos repetidamente (linhas de erro); sinalize-os e peça ao cliente para atualizar.

### Webhooks
29. Verificação: a Meta chama seu endpoint com `hub.mode=subscribe`, `hub.verify_token` (a string que você escolheu) e `hub.challenge`; responda 200 com o challenge somente se o token conferir.
30. Todo POST traz `X-Hub-Signature-256` (`sha256=<hash>`): calcule o HMAC-SHA256 do corpo bruto com o app secret e compare em tempo constante; rejeite com 4xx caso contrário. Use os bytes brutos, não o JSON reserializado.
31. Devolva 200 rápido e processe de forma assíncrona. Entregas que falham são reenviadas com frequência decrescente por até 7 dias, e duplicatas podem ocorrer; deduplique por id da mensagem mais status.
32. Valores de status das mensagens: `sent`, `delivered`, `read`, `failed` (e `played` para áudio). Uma leitura pode chegar sem o evento delivered se o usuário estava no chat. Nunca exija ordem estrita; só avance o status.
33. Em `failed`, guarde `errors[].code`, título e detalhes; mapeie os códigos para ações (reenviar, alternativa, marcar número inválido, problema de template). Não reenvie às cegas.
34. Os números de telefone podem estar ausentes nos webhooks se o usuário adotar um nome de usuário; a Meta recomenda identificar usuários pelo id de usuário do escopo do negócio (`user_id`). Guarde ambos e não use o telefone como única chave.
35. Espere payloads de até 3 MB e vários apps inscritos recebendo os mesmos eventos.
36. Assine o mínimo de campos: `messages`, `message_template_status_update`, `template_category_update` e alertas da conta.

### Limites e qualidade
37. Portfólios novos começam em 250 destinatários únicos por 24 horas móveis fora das janelas de atendimento; as faixas vão a 2.000, 10.000, 100.000 e ilimitado com escalonamento automático quando você usa pelo menos metade do limite e mantém alta qualidade (segundo a página de limites de mensagens). Leia o valor atual no campo da API `whatsapp_business_manager_messaging_limit` ou no WhatsApp Manager.
38. Planeje o volume diário contra o limite; distribua os envios e priorize mensagens utility sobre marketing.
39. Observe os sinais de qualidade (bloqueios, denúncias, baixa taxa de leitura): reduza a frequência, restrinja o público, corrija os templates. Os limiares da classificação de qualidade e os números de throughput devem ser lidos na documentação atual da Meta (pergunta em aberto: não confirmado aqui).
40. Adicione um teto de envios por contato (padrão: no máximo 3 mensagens de template por dia, decisão de produto) para proteger a qualidade.

### Alternativas
41. Se uma mensagem falhar ou ficar sem leitura além de um limite (padrão: sem `delivered` em 30 min para um lembrete que vence em menos de 24 h), envie a mesma informação por e-mail ou SMS se o consentimento cobrir esse canal.
42. Para confirmações de consulta, defina o ciclo completo: lembrete em T-24 h e T-3 h (decisão da clínica), tratamento da resposta (confirmar, cancelar, remarcar) e uma tarefa humana quando o paciente não responde.
43. Guarde a preferência de canal por contato; interrompa a alternativa quando o usuário der opt-out daquele canal.

### BSP vs direta
44. Padrão para um SaaS pequeno com desenvolvedores que conhecem a Meta: Cloud API direta (menos camadas, controle direto). Escolha um BSP quando precisar de ajuda no onboarding de muitos negócios clientes (embedded signup), uma interface de caixa de entrada compartilhada ou suporte local. Compare: transparência de preço, margem sobre as tarifas da Meta, acesso a templates e webhooks, propriedade e exportação de dados, portabilidade do número, suporte em português. O guia de primeiros passos lista o onboarding de Tech Provider e soluções de parceiros sem detalhes; leia-os antes de construir onboarding multi-tenant.
45. Se clínicas são seus clientes e cada uma precisa de seu número e negócio verificado, trate o onboarding como funcionalidade do produto e decida cedo quem é dono de cada conta (você ou a clínica). Recomendação: a clínica é dona do seu portfólio e número.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Somente a API oficial é usada (nenhuma biblioteca não oficial) | Procurar nas dependências bibliotecas de WhatsApp por sessão/QR | critical |
| 2 | Consentimento registrado antes de qualquer envio | Ler o caminho de envio; consultar `contact_consents` | critical |
| 3 | Opt-out bloqueia todos os envios | Testar o fluxo PARAR de ponta a ponta | critical |
| 4 | Assinatura do webhook validada sobre o corpo bruto | Ler o handler; enviar assinatura inválida | critical |
| 5 | Handshake do verify token implementado | Executar a verificação GET | high |
| 6 | Tokens e app secret no cofre de segredos | Procurar no repo e env | critical |
| 7 | Token permanente de usuário do sistema, não o temporário | Verificar a origem do token | high |
| 8 | Templates catalogados com categoria e status | Ler o catálogo e a lista da API | medium |
| 9 | Webhooks de status/categoria de template tratados | Ler o handler | medium |
| 10 | Janela de 24 horas rastreada antes de envios livres | Ler o serviço de envio | high |
| 11 | Webhook idempotente e assíncrono | Teste de reenvio | high |
| 12 | Atualizações de status só avançam | Ler a lógica de status | medium |
| 13 | Códigos de falha mapeados a ações, alternativa existe | Ler o tratamento de erros | high |
| 14 | Texto sem dados sensíveis de saúde ou cartão | Ler os templates | high |
| 15 | Limite de mensagens e qualidade monitorados | Achar alerta/painel | medium |
| 16 | Teto de envios por contato | Ler a config | low |
| 17 | Usuários identificados por BSUID quando disponível | Ler o modelo de contato | medium |
| 18 | Retenção e eliminação de mensagens | Ler política e jobs | medium |
| 19 | Tarifas e limites não fixados no código | Procurar valores | low |
| 20 | Verificação do negócio feita ou planejada | Perguntar ao responsável | medium |

## Plan: o que este departamento entrega
- **foundation:** catálogo de casos de uso; decisão de rota (direta vs BSP); portfólio Meta e verificação iniciados; modelo e texto de consentimento; segredos.
- **mvp:** templates aprovados; serviço de envio; endpoint de webhook; ciclo de lembrete e confirmação; tratamento de opt-out; alternativa por e-mail; painel básico.
- **growth:** monitoramento de qualidade e limites; alternativa por SMS; tratamento de conversas recebidas com transferência para humano; onboarding de várias clínicas; análise da taxa de confirmação.

Decisões que o usuário toma: direta vs BSP (recomendação: Cloud API direta no primeiro release), quem é dono do número, horário dos lembretes, orçamento do SMS de reserva, base legal e texto de consentimento (com um advogado). Dependências: `pagamentos-brasil` (mensagens de pagamento), um departamento de agendador/jobs, `seguranca-conformidade` (LGPD), `nota-fiscal` (link da nota).

## Antipadrões
- Usar uma biblioteca por sessão QR "só para testar". Use o número de teste da Cloud API.
- Colocar marketing num template utility para economizar um template. Ele é reclassificado e prejudica a qualidade.
- Tratar `delivered` como garantido na lógica de negócio. Use apenas como informação.
- Colocar diagnósticos ou resultados no texto da mensagem. Envie um lembrete neutro e um link atrás de login.
- Disparar para toda a base no primeiro dia. Respeite as faixas de limite e aumente aos poucos.
- Verificar webhooks contra o JSON já interpretado. Use o corpo bruto.
- Guardar opt-outs apenas no WhatsApp. Compartilhe a lista de bloqueio entre canais.

## Passagens de bastão (handoffs)
- `pagamentos-brasil`: mensagens de régua de cobrança e de confirmação de pagamento.
- `nota-fiscal`: entrega da nota após a autorização.
- `seguranca-conformidade`: base da LGPD, retenção, segredos.
- Uma skill de agendador/fila: horário e reenvios dos lembretes.

## Fontes
- [Pricing on the WhatsApp Business Platform](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing) — cobrança por mensagem desde 1º/7/2025, categorias, datas de mudança de tarifa, janela gratuita de entrada.
- [Send messages](https://developers.facebook.com/documentation/business-messaging/whatsapp/messages/send-messages) — janela de atendimento, texto livre vs template, opt-in.
- [Templates overview](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/overview) — status, qualidade, limites.
- [Template categorization](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/template-categorization) — definições de categoria e recategorização.
- [Webhooks overview](https://developers.facebook.com/documentation/business-messaging/whatsapp/webhooks/overview) — reenvios por até 7 dias, campos do payload, BSUID.
- [Create a webhook endpoint](https://developers.facebook.com/documentation/business-messaging/whatsapp/webhooks/create-webhook-endpoint) — handshake de verificação e X-Hub-Signature-256.
- [Message status webhook reference](https://developers.facebook.com/documentation/business-messaging/whatsapp/webhooks/reference/messages/status) — valores de status e erros.
- [Messaging limits](https://developers.facebook.com/documentation/business-messaging/whatsapp/messaging-limits) — faixas, escalonamento, caminho da verificação.
- [Get opt-in](https://developers.facebook.com/documentation/business-messaging/whatsapp/getting-opt-in) — requisitos de opt-in e opt-out.
- [Get started](https://developers.facebook.com/documentation/business-messaging/whatsapp/get-started) — permissões do token de usuário do sistema, número de teste.
- [WhatsApp Business Messaging Policy](https://whatsappbusiness.com/policy/) — opt-in, conteúdo proibido, automação e escalonamento, fiscalização.
- [Lei 13.709/2018 (LGPD)](https://www.planalto.gov.br/ccivil_03/leis/l13709.htm) — citada pelo arcabouço de consentimento e dados sensíveis; o texto não pôde ser aberto nesta pesquisa.

## Perguntas em aberto
- Se a Meta classifica lembretes de consulta como utility na prática: confirmar na aprovação do template.
- Limiares da classificação de qualidade, limites de throughput e documentos exigidos para a verificação do negócio: não confirmados nas páginas abertas.
- Se clientes não oficiais são citados nos termos: a página da política aberta não os citou; a regra de banimento é uma escolha conservadora.
- Exigências da LGPD no nível de artigo para mensagens de WhatsApp: validar com advogado ou orientações da ANPD.
- Detalhes dos programas de BSP e do onboarding de Tech Provider: ler as páginas de parceiros antes de escolher.

---

# Referência: configuração da conta e rota (direta vs BSP)

Leia quando: iniciar a conta, escolher uma rota ou fazer o onboarding de uma nova clínica.

## Checklist de configuração
1. Portfólio Meta Business de propriedade da empresa (não um perfil pessoal de funcionário).
2. Verificação do negócio iniciada com documentos da empresa coerentes com o CNPJ.
3. App de desenvolvedor Meta com o produto WhatsApp adicionado (confirme o tipo de app no guia de primeiros passos vigente); app secret guardado no gerenciador de segredos.
4. Conta WhatsApp Business (chamada de Messaging account na documentação) conectada ao app.
5. Número de telefone e nome de exibição aprovado. Se um número já usado no app do WhatsApp pode ser migrado: conferir a documentação atual da Meta (não confirmado nesta pesquisa).
6. Usuário do sistema com token permanente e permissões `business_management`, `whatsapp_business_messaging`, `whatsapp_business_management`.
7. URL do webhook (HTTPS), verify token e assinatura dos campos.
8. Configuração de cobrança na conta Meta (conferir os requisitos atuais da Meta).
9. Teste com o número de teste fornecido antes de usar o real.

## Cloud API direta vs BSP
| Critério | Cloud API direta | BSP / parceiro |
| --- | --- | --- |
| Controle e dados | Total | Depende do contrato |
| Esforço | Você constrói webhooks, templates, monitoramento | Algumas peças prontas (caixa de entrada, fluxos) |
| Custo | Tarifas da Meta | Tarifas da Meta mais taxa do provedor (conferir página) |
| Onboarding de várias clínicas | Você constrói fluxos embutidos (caminho Tech Provider) | Frequentemente suportado |
| Risco | Seu time cuida de política e qualidade | Compartilhado; verifique dependência e portabilidade do número |

Perguntas a qualquer BSP: margem sobre as tarifas da Meta, quem é dono da WABA e do número, exportação de dados, acesso à API de templates, webhooks para o seu sistema, idioma do suporte, processo de saída.

## Fontes
- https://developers.facebook.com/documentation/business-messaging/whatsapp/get-started
- https://developers.facebook.com/documentation/business-messaging/whatsapp/messaging-limits

---

# Referência: modelo de consentimento e catálogo de templates

Leia quando: projetar o armazenamento de consentimento ou escrever templates.

```sql
create table contact_consents (
  id uuid primary key, contact_id uuid not null,
  channel text not null check (channel in ('whatsapp','sms','email')),
  category text not null check (category in ('transactional','marketing','authentication')),
  granted_at timestamptz not null, wording_version text not null,
  source text not null, evidence jsonb,       -- url do formulário, ip, usuário da equipe, id do formulário em papel
  revoked_at timestamptz
);
create index on contact_consents (contact_id, channel, category) where revoked_at is null;

create table outbound_messages (
  id uuid primary key, contact_id uuid not null, wamid text unique,
  template_name text, category text, status text not null,   -- queued, sent, delivered, read, failed
  error_code text, request_key text not null unique, created_at timestamptz not null default now()
);
```

Regra de envio: `send()` falha de forma fechada se não houver consentimento ativo para (contato, canal, categoria) ou se o contato deu opt-out.

## Catálogo de templates (linhas de exemplo)
| Nome | Categoria (esperada) | Finalidade | Variáveis | Notas |
| --- | --- | --- | --- | --- |
| appointment_reminder | utility | Lembrar data e hora | nome, data, hora, local | sem promoção; botões confirmar/remarcar |
| appointment_confirmation_request | utility | Pedir confirmação | nome, data, hora | tratar respostas no webhook |
| payment_pending | utility | Pagamento pendente | nome, valor, link | link para pagamento hospedado |
| login_code | authentication | Código de uso único | código | usar o formato da biblioteca de templates |
| recall_campaign | marketing | Campanha de retorno | nome | exige opt-in de marketing |

As categorias esperadas são palpites até a Meta aprovar; registre a categoria aprovada.

Texto do opt-in (adaptar com um advogado): nomeia o negócio, diz que as mensagens chegarão pelo WhatsApp, lista as categorias, explica como parar.
