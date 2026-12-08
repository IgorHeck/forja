> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/pagamentos-brasil/SKILL.md`; este arquivo nunca é carregado pelo Claude.

# Pagamentos Brasil

Este departamento cuida de como um produto brasileiro recebe dinheiro: formas de pagamento (Pix, boleto, cartão, recorrência), escolha do provedor e o backend que transforma eventos do provedor em um registro de pagamentos confiável. Resultado garantido: cada cobrança tem uma única fonte da verdade, nenhum pagamento se perde nem é contado duas vezes, e dados de cartão nunca passam pelos seus servidores.

## Quando usar
- Um produto precisa cobrar em reais (avulso, parcelado ou assinatura).
- Escolher ou trocar de provedor de pagamento brasileiro.
- Escrever ou auditar webhooks, conciliação, estornos e régua de cobrança.
- Cenários de marketplace ou clínica que dividem o dinheiro entre partes.

**Não é para:** venda internacional de produtos digitais com a Polar como merchant of record (veja `pagamentos-polar`: atende outro caso, em que a plataforma cuida dos impostos); emissão da nota de serviço após o pagamento (veja `nota-fiscal`); segredos e controle de acesso em geral (veja `seguranca-conformidade`).

## Modos
- **build** — projeta e implementa o fluxo de pagamento: integração com o provedor, tabelas, webhook, job de conciliação, estorno e régua de cobrança, testes em sandbox.
- **review** — audita pagamentos em um sistema existente; a saída segue o Review Report de `../diretor/references/contract.md`
- **plan** — como chefe de pagamentos em um projeto novo; a saída segue o Department Plan do mesmo contrato

## Princípios centrais
1. **O webhook (ou uma leitura confirmada na API) é a verdade, nunca o redirecionamento do navegador.** O cliente que volta à página de "sucesso" ainda não pagou nada.
2. **Todo evento é "pelo menos uma vez" e sem ordem garantida.** Faça handlers idempotentes e tolerantes a eventos fora de ordem.
3. **Seu banco guarda um livro-razão; o provedor guarda o dinheiro.** Concilie periodicamente, porque eles vão divergir.
4. **Fique no menor escopo de PCI possível.** Deixe o provedor coletar o cartão (página hospedada, iframe ou tokenização).
5. **A forma de pagamento brasileira deve combinar com o caso de uso.** Pix para avulso instantâneo, Pix Automático ou cartão para recorrência, boleto para quem não tem cartão nem Pix, cartão para parcelamento.
6. **Tarifas, limites e datas mudam.** Nunca fixe no código; linke a página atual do provedor e mantenha valores em configuração.

## Fluxo de trabalho (build)
1. Leia o Project Profile; liste o que é vendido, quem paga (PF ou PJ), ticket, avulso ou recorrente, marketplace ou não. Resultado: um brief de pagamentos de uma página.
2. Escolha as formas de pagamento por caso com a tabela das Regras (Escolha de formas) e o provedor com `references/providers.md`. Resultado: decisão registrada, com a página de preços atual do provedor linkada e conferida pelo usuário.
3. Crie a conta sandbox e as credenciais de teste; guarde as chaves como segredos (veja `seguranca-conformidade`). Resultado: uma chamada ao sandbox funciona a partir do CI.
4. Crie o esquema de `references/schema.md` (clientes, cobranças, pagamentos, provider_events, estornos, lançamentos). Resultado: migration aplicada.
5. Implemente a criação de cobrança com chave de idempotência e um `charge_id` interno enviado ao provedor como referência externa. Resultado: chamar duas vezes cria uma cobrança.
6. Implemente o endpoint de webhook: verificar autenticidade, guardar o evento bruto, responder 2xx rápido, processar de forma assíncrona e atualizar a máquina de estados. Resultado: reenviar o mesmo evento 5 vezes não muda nada.
7. Implemente o job diário de conciliação comparando a listagem do provedor com suas cobranças. Resultado: um relatório de divergências, mesmo vazio.
8. Implemente estorno, entrada de chargeback/MED e régua de cobrança para recorrência. Resultado: cada um tem estado, responsável e teste.
9. Rode a matriz de testes em sandbox (Regras, Testes). Resultado: todos os cenários passam.
10. Mostre ao usuário a lista de virada para produção (chaves, URL do webhook, aprovação da conta, página de tarifas) e espere confirmação explícita antes de operar com dinheiro real.

## Regras

### Escolha de formas de pagamento
1. Use **Pix** para pagamentos avulsos: a confirmação é quase instantânea e o provedor pode enviar um QR dinâmico (cobrança com identificador próprio). Use uma cobrança dinâmica por pedido, nunca um QR estático único para vários pedidos, para que cada pagamento corresponda a um pedido.
2. Em cobranças Pix que expiram, defina a expiração no provedor e trate a cobrança expirada como terminal; crie outra em vez de reutilizar.
3. Use **Pix Automático** para débitos recorrentes fixos ou variáveis quando o provedor documentar suporte. O guia do BCB define o modelo: o recebedor deve ser pessoa jurídica (CNPJ, incluindo MEI e EI), o pagador autoriza uma vez no app do banco, opcionalmente com valor máximo, e cada cobrança é enviada ao banco do pagador de 2 a 10 dias antes do vencimento. Entrou em operação em 16 de junho de 2025 (Agência Brasil). Confirme o suporte atual na página do provedor.
4. Modele o Pix Automático como **autorização (recorrência) + cobranças**: os estados da autorização (pendente, ativa, cancelada, rejeitada) são separados do estado de cada cobrança. Trate o cancelamento da autorização pelo pagador ou pelo banco a qualquer momento.
5. Reenvios do Pix Automático: o guia do BCB admite até três novas datas em até 7 dias após uma tentativa falha quando a recorrência permitir, sempre com o mesmo valor, e uma nova tentativa obrigatória no mesmo dia na janela da noite. Não implemente tentativas extras de débito por conta própria; mostre o estado do provedor.
6. Use **cartão de crédito** para parcelamento e para recorrência quando o Pix Automático não estiver disponível ou o cliente preferir. Parcelas com ou sem juros são recurso do provedor/adquirente: guarde o número de parcelas e o total, e nunca calcule juros sem a tabela do provedor.
7. Use **boleto** para clientes sem cartão ou Pix, aceitando que a confirmação não é instantânea (a compensação pode levar dias). Nunca libere o produto na emissão do boleto, só na confirmação do pagamento.
8. Uma assinatura do tipo "Pix" em um provedor não é necessariamente Pix Automático: na documentação do Asaas, uma assinatura com forma de cobrança Pix ainda exige que o pagador pague cada cobrança manualmente. Sempre confira qual dos dois produtos você está contratando.
9. Mostre os preços em reais ao cliente com o total e o número de parcelas antes do pagamento; nunca deixe o navegador calcular o valor enviado ao provedor. O servidor calcula a partir do catálogo.

### Escolha do provedor
10. Compare provedores apenas por capacidades documentadas e pelas necessidades do usuário (formas de pagamento, Pix Automático, assinaturas, split, sandbox, webhooks, idempotência, prazo de repasse, tempo de KYC, categorias de negócio aceitas). Comece por `references/providers.md`.
11. Verifique as restrições de categoria de negócio antes de se comprometer: a página de Pix da Stripe lista serviços médicos, hospitais e laboratórios médicos entre os MCCs proibidos para Pix, o que importa para produtos de clínica. Peça ao provedor, por escrito, a resposta para a sua atividade exata.
12. Nunca fixe tarifas, prazos de liquidação, limites ou valores mínimos. Linke a página de preços atual do provedor e peça ao usuário para confirmar os valores antes do lançamento.
13. Encapsule o provedor atrás de uma interface própria (`createCharge`, `getCharge`, `refund`, `parseWebhook`) para que trocar de provedor mexa em um só módulo. Guarde o payload bruto do provedor em `provider_events`.
14. A Polar (veja `pagamentos-polar`) é um modelo de merchant of record para vendas digitais internacionais. Não a use como substituta dos fluxos Pix/boleto para clientes brasileiros sem conferir o suporte atual ao Brasil e as consequências fiscais com o contador.

### Dados de cartão e PCI DSS
15. Nunca receba, registre em log nem armazene o número do cartão (PAN), o CVV ou dados completos da tarja nos seus servidores. Use o checkout hospedado do provedor, campos em iframe ou tokenização no cliente (por exemplo, um JS do provedor que devolve um token do cartão).
16. Guarde apenas o token, a bandeira, os quatro últimos dígitos e a validade, como devolvidos pelo provedor.
17. O PCI DSS é mantido pelo PCI Security Standards Council; quem decide se você precisa validar e como é o seu adquirente ou a bandeira. Com página totalmente hospedada ou iframe, normalmente responde-se o questionário de autoavaliação mais curto (SAQ A); confirme com o provedor. Desde 1º de abril de 2025 o SAQ A exige confirmar que sua página não está exposta a ataques por scripts (técnicas dos requisitos 6.4.3 e 11.6.1 do PCI DSS, ou confirmação do provedor).
18. Mantenha a página de checkout mínima: fixe scripts de terceiros, use Content-Security-Policy estrita e nunca carregue analytics ou gerenciadores de tags na etapa de pagamento sem revisão.
19. Nunca registre em log corpos de requisições de pagamento sem um filtro que oculte campos de cartão, CPF/CNPJ e tokens.

### Máquina de estados do pagamento
20. Use estes estados internos para uma cobrança: `created` -> `pending` -> `paid` | `expired` | `failed` | `cancelled`; a partir de `paid`: `refunded` (total ou parcial) e `disputed` -> `dispute_lost` | `dispute_won`. Proíba transições fora desse grafo e registre as recusadas.
21. Somente o handler de webhook (ou o job de conciliação) move uma cobrança para `paid`. A resposta da API de "criar cobrança" só pode resultar em `pending`.
22. Nunca regrida `paid` para `pending` porque um evento antigo chegou atrasado. Compare o horário do evento do provedor ou um campo de sequência com o armazenado e ignore eventos defasados.
23. Libere acesso ou entregue o produto em um único lugar: uma função de domínio `onPaymentConfirmed(chargeId)` chamada dentro da mesma transação que marca a cobrança como `paid`. Ela também deve ser idempotente.
24. Mantenha uma tabela `ledger_entries` somente de inclusão (cobrança, tipo, valor em centavos inteiros, moeda, tarifa do provedor quando informada, occurred_at). Nunca atualize nem apague linhas; corrija com um novo lançamento.
25. Guarde dinheiro como centavos inteiros (ou numeric com escala fixa), nunca ponto flutuante.

### Webhooks e idempotência
26. Autentique todo webhook com o que o provedor documentar (cabeçalho com token compartilhado, assinatura HMAC, ou mTLS para callbacks da API Pix). Rejeite chamadas não autenticadas com 401 e nunca confie no valor do payload sem cruzar com a sua cobrança.
27. Persista primeiro o evento bruto com seu id único (constraint unique), responda 2xx em poucos segundos e processe de forma assíncrona. O Asaas documenta exatamente esse fluxo: identificar, persistir o id, devolver 200, processar depois.
28. Trate a entrega como "pelo menos uma vez": um id de evento duplicado é confirmado e ignorado. Processe por `(provedor, event_id)` e também por `(charge_id, event_type)` quando o provedor reutilizar ids.
29. Depois que um webhook disser "pago", consulte a cobrança na API do provedor uma vez para confirmar status e valor antes de liberar valor, quando o provedor oferecer isso; protege contra eventos forjados ou defasados.
30. Envie chave de idempotência em toda chamada de escrita ao provedor que a suporte (criar cobrança, estornar). Derive-a do seu id (`charge:<uuid>`), nunca aleatória a cada tentativa. A Stripe documenta o cabeçalho `Idempotency-Key`; para os outros provedores, confira a documentação do endpoint e trate a ausência como pergunta em aberto.
31. Torne o endpoint resiliente a pausas do provedor: alguns provedores pausam a fila de webhooks após falhas repetidas. Alerte quando o endpoint devolver não-2xx mais que algumas vezes e quando nenhum evento chegar na janela esperada.
32. API Pix (padrão do BCB): o identificador da cobrança `txid` tem de 26 a 35 caracteres alfanuméricos; gere-o você mesmo a partir do id interno (por exemplo, um UUID sem hífens) para que o pagamento Pix volte ao pedido. Os callbacks da API Pix são protegidos por mTLS segundo a especificação do BCB.

### Conciliação
33. Rode um job diário que lista cobranças/pagamentos do provedor dos últimos N dias (padrão 7) e compara status e valor com a sua tabela. Gere um relatório com três listas: faltando aqui, faltando lá, divergentes.
34. Concilie também a liquidação: compare os extratos de repasse do provedor com a soma das cobranças pagas menos tarifas e estornos. Diferenças vão para uma fila humana, nunca para correção silenciosa.
35. Corrija automaticamente só o caso seguro (provedor diz pago, você diz pendente); todo o resto vira ticket.
36. Guarde extratos/exportações do provedor para a contabilidade e para a conciliação com `nota-fiscal`.

### Estornos, chargebacks e MED do Pix
37. Estorne pela API do provedor, nunca transferindo dinheiro manualmente. Registre o estorno como linha própria com estado (`requested`, `done`, `failed`) e um lançamento no razão.
38. Os prazos de estorno do Pix e do cartão dependem do provedor. A Stripe documenta 90 dias para estorno de Pix; confirme o prazo na documentação do seu provedor e no contrato.
39. Chargebacks de cartão: guarde a disputa, o prazo para enviar evidências (informado pelo provedor) e o pacote de evidências (pedido, logs de entrega ou acesso, termos aceitos). Atribua um responsável; perder o prazo significa perder a disputa.
40. O Pix tem o MED (Mecanismo Especial de Devolução) para casos de fraude. Conforme reportagem da Agência Brasil de 1º de setembro de 2026, o prazo para o recebedor contestar uma devolução por MED passou de 30 para 80 dias, pela Instrução Normativa BCB 766; confirme a regra vigente em bcb.gov.br. Alguns provedores não deixam você contestar por eles (a Stripe afirma que disputas de Pix não podem ser contestadas pela Stripe), então mantenha de qualquer forma suas próprias evidências.
41. O direito de arrependimento e os termos de cancelamento em vendas online devem ser revisados por um advogado; não codifique prazo de estorno de cabeça.

### Cobrança recorrente e régua de cobrança
42. Modele assinatura separada de pagamento: `subscriptions` (plano, status, período atual, referência no provedor) e `charges` por ciclo.
43. Régua padrão para cartão: tentativas guiadas pelas retentativas inteligentes do provedor quando houver; senão dias 1, 3, 7, 14 e então suspender. Avise o cliente por e-mail (e por WhatsApp quando a skill `whatsapp` estiver implantada) a cada falha, com link para atualizar o cartão.
44. Dê um período de carência antes de cortar o acesso (padrão 7 dias, decisão de produto) e mantenha os dados; nunca apague dados do cliente por inadimplência.
45. No Pix Automático, um débito que falha segue as regras de nova tentativa do banco; ofereça também uma cobrança Pix manual de reserva para o mesmo ciclo.
46. Dê ao cliente um caminho claro de cancelamento; uma autorização ou assinatura cancelada deve parar imediatamente as cobranças futuras no seu sistema.

### Split e marketplaces
47. Use o recurso de split do provedor (Asaas, recebedores da Pagar.me, Iugu, Efí e Stripe Connect documentam split ou modelos de marketplace); nunca receba tudo e repasse manualmente de uma conta pessoal.
48. Defina quem responde por estornos e chargebacks no split e quem emite nota para quem (veja `nota-fiscal`); faça o contador validar, porque o tratamento fiscal de fluxos de marketplace não é decisão de desenvolvedor.
49. Guarde o status de cadastro de cada recebedor e bloqueie repasses a recebedores não verificados.

### Testes
50. Matriz de testes em sandbox: Pix pago, Pix expirado, boleto pago, boleto vencido, cartão aprovado, cartão recusado, cartão parcelado, estorno total e parcial, chargeback, webhook duplicado, webhook fora de ordem, webhook com assinatura errada, timeout do provedor ao criar (retentativa idempotente), falha na renovação de assinatura.
51. Nunca teste com cartões reais nem CPFs reais de clientes; use dados de teste do provedor e CPF/CNPJ falsos com formato válido.
52. Mantenha um teste de contrato que reexecuta payloads gravados do provedor contra o seu handler a cada deploy.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Número do cartão/CVV nunca chega ao backend | Procurar `card`, `cvv`, `number` em rotas e logs; inspecionar chamadas de rede do checkout | critical |
| 2 | "Pago" só é definido por webhook ou leitura no provedor | Achar todo código que escreve `status = paid` | critical |
| 3 | Webhook autenticado | Ler o handler; enviar chamada sem token | critical |
| 4 | Webhook idempotente | Constraint unique no id do evento; teste de reenvio | high |
| 5 | Valor vem do catálogo no servidor | Ler o código de criação de cobrança | critical |
| 6 | Chave de idempotência em criar/estornar | Ler o cliente do provedor | high |
| 7 | Eventos defasados não regridem o estado | Procurar comparação de timestamp/sequência | medium |
| 8 | Dinheiro em centavos inteiros | Inspecionar tipos do esquema | high |
| 9 | Eventos brutos do provedor guardados | Tabela `provider_events` existe e recebe escrita | medium |
| 10 | Job de conciliação existe e alerta | Achar agendador, última execução, relatório | high |
| 11 | Estorno pela API do provedor com registro | Ler código e tabela de estornos | high |
| 12 | Entrada de chargeback/MED tem responsável e prazo | Ler runbook ou código | high |
| 13 | Acesso liberado em uma função idempotente | Procurar lógica de liberação duplicada | high |
| 14 | Régua e carência definidas | Ler config/jobs | medium |
| 15 | Chaves do provedor são segredos; sandbox e produção separados | Verificar env e CI | critical |
| 16 | Provedor atrás de uma interface | Contar imports do SDK do provedor | low |
| 17 | Tarifas/limites não fixados no código | Procurar percentuais ou dias de liquidação | medium |
| 18 | Logs de cartão com máscara | Verificar config do logger | high |
| 19 | Scripts da página de checkout fixados, CSP presente | Inspecionar cabeçalhos e tags | medium |
| 20 | Matriz de testes de sandbox no CI | Ler os testes | medium |
| 21 | Categoria de negócio aceita pelo provedor | Perguntar ao provedor; ver aprovação escrita | high |
| 22 | txid do Pix gerado por você e ligado ao pedido | Ler código de criação do Pix | medium |
| 23 | Boleto nunca libera produto antes do pagamento | Ler a lógica de liberação | high |
| 24 | Endpoint de webhook monitorado (não-2xx e silêncio) | Verificar config de alertas | medium |

## Plan: o que este departamento entrega
- **foundation:** brief de pagamentos; decisão de provedor; conta sandbox; esquema (`references/schema.md`); segredos; máquina de estados; endpoint de webhook com armazenamento de eventos.
- **mvp:** Pix avulso e cartão (e boleto se necessário) ponta a ponta em sandbox e depois em produção; função de liberação de acesso; estorno; conciliação diária; e-mails básicos de régua; matriz de testes.
- **growth:** Pix Automático ou assinaturas no cartão com régua; split e cadastro de recebedores; runbook de chargeback/MED; conciliação de liquidação com a contabilidade; segundo provedor atrás da mesma interface.

Decisões que o usuário costuma tomar: provedor (recomendação: o que cobre suas formas de pagamento, o sandbox e a sua categoria de negócio por escrito), Pix Automático ou cartão para recorrência, período de carência, quem paga as tarifas do gateway, responsabilidade no marketplace. Dependências: `nota-fiscal` (emitir nota em `paid`), `whatsapp` (lembretes de pagamento), `seguranca-conformidade` (segredos, logs), `modelar-banco` (esquema), departamento infra-operacao (alertas).

## Antipadrões
- Marcar o pedido como pago no retorno do checkout. Use o webhook mais uma leitura no provedor.
- Um QR Pix estático para todos os pedidos. Use uma cobrança dinâmica por pedido.
- Calcular juros de parcelamento no seu código. Use a tabela do provedor.
- Valores em ponto flutuante. Use centavos inteiros.
- Tratar webhooks na própria requisição com lógica lenta, causando timeouts e pausa da fila. Guarde, confirme, processe de forma assíncrona.
- Repetir uma criação de cobrança que falhou sem chave de idempotência, gerando cobranças duplicadas.
- Liberar acesso tanto no webhook quanto na página de sucesso.
- Copiar tabelas de tarifas para o código ou documentação como fatos. Linke a página do provedor.
- Repasses manuais em marketplace. Use o split do provedor.

## Passagens de bastão (handoffs)
- `nota-fiscal`: recebe eventos `paid` e dados da cobrança para emitir a nota.
- `whatsapp`: recebe as mensagens de régua e de confirmação de pagamento para enviar.
- `seguranca-conformidade`: segredos, máscara de logs, LGPD para CPF/CNPJ de clientes.
- `modelar-banco`: revisa o esquema do razão e os índices.
- `pagamentos-polar`: a alternativa para vendas digitais internacionais.

## Fontes
- [Guia do Pix Automático (BCB, v1.0)](https://www.bcb.gov.br/content/estabilidadefinanceira/pix/guia_pix_automatico.pdf) — papéis, jornadas de autorização, agendamento de 2 a 10 dias, regras de nova tentativa e cancelamento.
- [Bancos passam a oferecer Pix Automático (Agência Brasil, 2025-06)](https://agenciabrasil.ebc.com.br/economia/noticia/2025-06/bancos-passam-oferecer-pix-automatico-partir-desta-segunda) — início em 16 de junho de 2025, pagador autoriza uma vez.
- [Nova regra do Pix amplia prazo para contestar golpe (Agência Brasil, 2026-09)](https://agenciabrasil.ebc.com.br/economia/noticia/2026-09/nova-regra-do-pix-amplia-prazo-para-contestar-golpe) — prazo de contestação do MED de 30 para 80 dias a partir de 1º/9/2026, IN BCB 766.
- [API Pix (BCB, OpenAPI)](https://github.com/bacen/pix-api) — endpoints cob, cobv, rec, webhook, txid de 26 a 35 alfanuméricos, nota sobre mTLS.
- [Stripe: Pix payments](https://docs.stripe.com/payments/pix) — mandatos do Pix Automático, prazo de estorno, disputas, MCCs proibidos, nota sobre IOF.
- [Asaas: visão geral](https://docs.asaas.com/docs/visao-geral), [eventos de webhooks](https://docs.asaas.com/docs/eventos-de-webhooks), [Pix Automático vs Assinaturas](https://docs.asaas.com/docs/diferen%C3%A7a-entre-pix-autom%C3%A1tico-e-assinaturas) — capacidades, entrega "pelo menos uma vez", fluxo persistir-id-e-devolver-200.
- [Pagar.me docs](https://docs.pagar.me/docs/overview-principal) — formas de pagamento, recorrência, split, tokenizecard.js.
- [Mercado Pago: Checkout API Orders](https://www.mercadopago.com.br/developers/pt/docs/checkout-api-orders/overview) — formas de pagamento, notificações, etapas de integração.
- [iugu: introduction](https://dev.iugu.com/docs/introduction-to-iugu) — formas de pagamento, assinaturas, split, gatilhos.
- [Efí: API Pix](https://dev.efipay.com.br/docs/api-pix/) — Pix cob/cobv, boleto, assinaturas, split.
- [PCI SSC: about](https://www.pcisecuritystandards.org/about_us/) — quem mantém o PCI DSS e quem fiscaliza.
- [Blog do PCI SSC: FAQ sobre elegibilidade do SAQ A](https://blog.pcisecuritystandards.org/faq-clarifies-new-saq-a-eligibility-criteria-for-e-commerce-merchants) — iframe vs redirecionamento, exigência contra ataques por scripts, 1º de abril de 2025.

## Perguntas em aberto (não confirmadas em páginas oficiais)
- Se cada provedor oferece hoje Pix Automático em produção, e a tarifa: conferir a página de cada um.
- Nomes e semântica do cabeçalho de idempotência no Mercado Pago, Pagar.me, Iugu e Efí.
- Suporte a parcelamento no cartão pela Stripe no Brasil (a página não pôde ser aberta).
- Se um pagador pessoa jurídica pode usar o Pix Automático (uma reportagem diz que só pessoas físicas; o guia do BCB não é conclusivo neste ponto).
- Obrigações de arrependimento e estorno ao consumidor: exigem revisão de advogado.

---

# Referência: comparação de provedores (somente capacidades)

Leia quando: escolher ou trocar de provedor de pagamento brasileiro. Cada célula vem da documentação oficial do provedor lida durante a pesquisa; "?" significa que a página aberta não confirmou (confira antes de decidir). Preços, tarifas e prazos de liquidação não aparecem de propósito: mudam, então abra a página de preços atual de cada provedor e peça ao usuário para confirmar.

| Capacidade | Asaas | Mercado Pago | Pagar.me | Stripe (Brasil) | iugu | Efí |
| --- | --- | --- | --- | --- | --- | --- |
| Pix (cobrança dinâmica) | sim | sim (exige chaves Pix cadastradas) | sim | sim (via parceiro Ebanx; alguns MCCs proibidos) | sim | sim (cob e cobv) |
| Pix Automático | documentado (páginas próprias, dois modos de criação) | ? | ? (não consta na visão geral) | sim (mandatos, aviso prévio de 3 dias) | ? | ? |
| Boleto | sim | sim | sim | sim (docs listam para BR) | sim | sim (boleto, carnê) |
| Cartão de crédito | sim | sim | sim | sim | sim | sim (links de pagamento, checkout) |
| Parcelamento | ? (conferir) | sim (docs citam parcelas nas formas de pagamento) | ? (não consta na visão geral) | ? (página não aberta) | sim | ? |
| Assinaturas | sim | ? | sim (planos, pré e pós-pago) | sim (Billing, com Pix Automático no Checkout em modo assinatura) | sim (com proporcional) | sim |
| Split / marketplace | sim | sim (marketplace) | sim (recebedores, pedidos com split) | sim (Connect; convite no Brasil) | sim | sim (inclusive Split Pix) |
| Tokenização / campos hospedados | ? (conferir) | sim (coleta segura do cartão) | sim (tokenizecard.js) | sim (Elements, Checkout) | ? | ? |
| Webhooks | sim (pelo menos uma vez, id do evento) | sim | sim | sim | sim ("gatilhos") | ? |
| Sandbox | sim | sim (modo de teste) | sim (simuladores) | sim (modo de teste) | ? | ? |
| Idempotência documentada | guia de webhooks | ? | listada como recurso | sim (Idempotency-Key) | ? | ? |
| Apoio a nota (NFS-e) | sim (notas fiscais) | ? | ? | não | ? | ? |

## Como escolher
1. Liste as formas de pagamento de que você realmente precisa no mês 1 (Pix, cartão, boleto) e no mês 6 (recorrência, split).
2. Elimine provedores que não aceitam a sua categoria de negócio. Produtos de clínica ou saúde: a página de Pix da Stripe lista serviços médicos, hospitais e laboratórios médicos como proibidos para Pix. Obtenha resposta por escrito de cada candidato.
3. Prefira o provedor cujo modelo de recorrência combina com o seu: assinaturas no cartão, ou Pix Automático (autorização + cobranças).
4. Avalie a qualidade do sandbox: dá para simular eventos de pago, expirado, estornado e chargeback?
5. Confira o prazo de repasse e o tempo de KYC na página do provedor; peça ao usuário para confirmar os números.
6. Mantenha a integração atrás de uma interface própria para poder trocar depois.

## Notas por provedor
- **Asaas:** Assinatura com forma de cobrança Pix não é Pix Automático. O Pix Automático tem os modos de criação `MANUAL` (sua aplicação cria cada cobrança) e `SUBSCRIPTION`. Webhooks podem chegar mais de uma vez: persista o id do evento, devolva 200 e processe depois.
- **Mercado Pago:** A Orders API (Checkout Transparente) lista cartão de crédito, Pix, boleto e cartão de débito virtual Caixa no Brasil; o Pix exige chaves cadastradas.
- **Pagar.me:** A documentação v5 lista recorrência (planos, assinaturas, faturas), recebedores e split, webhooks, simuladores, tokenizecard.js e 3DS.
- **Stripe:** O Pix liquida conforme o país da conta; prazo de estorno e regras de disputa estão na página de Pix; consumidores brasileiros pagam IOF em Pix internacional conforme a Stripe (a alíquota é definida pelas autoridades, confira).
- **iugu:** Pix, boleto, cartão e parcelamento; assinaturas com proporcional; split; webhooks chamados de gatilhos.
- **Efí:** API Pix (cob, cobv), iniciação de pagamento por Open Finance, boleto, carnê, assinaturas, split.

## Fontes
- https://docs.asaas.com/docs/visao-geral
- https://docs.asaas.com/docs/diferen%C3%A7a-entre-pix-autom%C3%A1tico-e-assinaturas
- https://www.mercadopago.com.br/developers/pt/docs/checkout-api-orders/overview
- https://docs.pagar.me/docs/overview-principal
- https://docs.stripe.com/payments/pix
- https://docs.stripe.com/payments/payment-methods/payment-method-support
- https://dev.iugu.com/docs/introduction-to-iugu
- https://dev.efipay.com.br/docs/api-pix/

---

# Referência: esquema (PostgreSQL)

Leia quando: criar as tabelas de pagamento ou revisá-las. Os nomes são exemplos; mantenha a forma.

```sql
-- Dinheiro em centavos inteiros. Eventos do provedor são guardados brutos e deduplicados.
create table charges (
  id              uuid primary key,
  order_id        uuid not null,
  method          text not null check (method in ('pix','boleto','card','pix_automatico')),
  status          text not null check (status in
                  ('created','pending','paid','expired','failed','cancelled','refunded','partially_refunded','disputed','dispute_lost','dispute_won')),
  amount_cents    bigint not null check (amount_cents > 0),
  currency        char(3) not null default 'BRL',
  installments    smallint not null default 1 check (installments between 1 and 24),
  provider        text not null,
  provider_charge_id text,
  idempotency_key text not null unique,
  paid_at         timestamptz,
  last_event_at   timestamptz,          -- usado para ignorar eventos defasados
  created_at      timestamptz not null default now(),
  unique (provider, provider_charge_id)
);

create table provider_events (
  id              bigserial primary key,
  provider        text not null,
  event_id        text not null,
  event_type      text not null,
  payload         jsonb not null,
  received_at     timestamptz not null default now(),
  processed_at    timestamptz,
  error           text,
  unique (provider, event_id)           -- entrega duplicada não faz nada
);

create table refunds (
  id uuid primary key, charge_id uuid not null references charges(id),
  amount_cents bigint not null check (amount_cents > 0),
  status text not null check (status in ('requested','done','failed')),
  provider_refund_id text, reason text, created_at timestamptz not null default now()
);

create table ledger_entries (            -- somente inclusão
  id bigserial primary key, charge_id uuid not null references charges(id),
  kind text not null,                    -- charge_paid, fee, refund, chargeback, adjustment
  amount_cents bigint not null, occurred_at timestamptz not null, note text
);

create table subscriptions (
  id uuid primary key, customer_id uuid not null, plan text not null,
  status text not null check (status in ('trialing','active','past_due','suspended','cancelled')),
  current_period_end timestamptz, provider_ref text, authorization_status text
);

create index on charges (order_id);
create index on charges (status, created_at);
create index on provider_events (processed_at) where processed_at is null;
```

## Esqueleto do handler de webhook
1. Autentique (token, HMAC ou mTLS conforme o provedor documenta).
2. `insert into provider_events ... on conflict (provider, event_id) do nothing`; se nada foi inserido, devolva 200.
3. Devolva 200 imediatamente; um worker lê os eventos não processados.
4. Worker: trave a linha da cobrança (`select ... for update`), compare o horário do evento com `last_event_at`, aplique uma transição permitida, grave um lançamento no razão, chame `onPaymentConfirmed` na mesma transação ao mover para `paid` e marque o evento como processado.
