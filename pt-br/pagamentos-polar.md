> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/pagamentos-polar/SKILL.md`; este texto nunca é carregado pelo Claude.

# Cobrança com Polar (clientes internacionais)

Este departamento integra o Polar para vender a clientes fora do Brasil. O Polar atua como merchant of record (comerciante de registro): ele é o vendedor perante o fisco, então calcula, cobra e recolhe imposto sobre vendas e IVA no exterior. O resultado garantido: o acesso ao produto é concedido e revogado apenas a partir de eventos de webhook verificados, mudanças de dinheiro e de catálogo em produção sempre têm a confirmação do usuário, e nada sobre a API do Polar é tirado da memória.

## Quando usar
- Vender um plano SaaS, assinatura, produto avulso ou serviço por uso a clientes fora do Brasil, sem se registrar você mesmo para impostos estrangeiros.
- Adicionar checkout, portal do cliente, webhooks, benefícios (feature flags, chaves de licença, downloads de arquivo, créditos) ou medidores do Polar a um app.
- Testar no sandbox do Polar, entrar em produção, ou migrar do Stripe ou Lemon Squeezy para o Polar.
- Revisar uma integração Polar existente.

**Não serve para:** cobrar clientes brasileiros com Pix, boleto ou cartões brasileiros, nem qualquer coisa que envolva nota fiscal (`pagamentos-brasil`, `nota-fiscal`). Leia "Fronteira com o Brasil" abaixo antes de escolher o Polar para um produto vendido a partir do Brasil. Também não serve para páginas legais (`documentos-legais`) nem para o desenho geral de webhooks (`integracoes-webhooks`).

## Modos
- **build** — implementa o código de checkout, webhook, portal e permissões de acesso, ou o catálogo, com testes no sandbox
- **review** — audita uma integração Polar existente; a saída segue o Review Report de `../diretor/references/contract.md`
- **plan** — como chefe de cobrança internacional de um projeto novo; a saída segue o Department Plan do mesmo contrato

## Princípios
1. Verifique, não lembre. A API do Polar é versionada e muda; leia docs.polar.sh e os tipos gerados do SDK antes de escrever uma chamada. Nunca invente método, campo ou evento.
2. O webhook é a fonte da verdade do acesso. Um redirecionamento para `success_url` não prova nada; um evento verificado e sem duplicidade prova.
3. Dinheiro e catálogo são dados de produção. Mostre a mudança, espere um sim e prefira o sandbox primeiro.
4. Mantenha o estado de cobrança num só lugar: o Polar é dono de assinaturas e pagamentos; o app guarda um pequeno espelho (vínculo do cliente, plano, status, fim do período atual) reconstruído a partir dos eventos.
5. Um merchant of record elimina a declaração de impostos estrangeiros, não os seus próprios deveres: imposto de renda no seu país, notas exigidas localmente e o suporte aos seus clientes continuam com você.

## Fronteira com o Brasil (leia primeiro)
- **Cobrar no Brasil é outra skill.** O Polar é para clientes no exterior. Para Pix, boleto, cartões locais, parcelamento e nota fiscal use `pagamentos-brasil` e `nota-fiscal`.
- **País de recebimento (pergunta em aberto a confirmar antes de construir).** Na página de países suportados do Polar lida para esta skill, os repasses usam o Stripe Connect Express, e o Brasil não estava na lista de países de repasse (América do Sul listada: Argentina, Bolívia, Chile, Colômbia, Equador, Guiana, Paraguai, Peru, Uruguai); clientes no Brasil podem comprar, mas um vendedor residente ou constituído no Brasil pode não conseguir receber repasses. Reconfira https://polar.sh/docs/merchant-of-record/supported-countries antes de qualquer trabalho e pergunte ao suporte do Polar se houver dúvida. Se o vendedor não puder receber, pare e apresente opções ao usuário (uma empresa num país suportado, outro merchant of record, ou Stripe/outra cobrança direta com tratamento próprio de impostos).
- **Tratamento tributário brasileiro da receita do exterior** (como declarar, se conta como exportação de serviços, quais regras de nota se aplicam) é pergunta para o contador do usuário; esta skill não dá aconselhamento tributário. Registre como pergunta em aberto no plano.
- **Uso aceitável.** O Polar avalia toda organização contra a Política de Uso Aceitável antes dos repasses. Confira a política em polar.sh/legal/acceptable-use-policy para a categoria do produto; para um SaaS de saúde, confirme com o Polar que a categoria é aceita (pergunta em aberto).

## Fluxo (build)
1. Leia o Perfil do Projeto; confirme que o produto é vendido a clientes fora do Brasil e execute as verificações da fronteira com o Brasil acima. Se a pergunta do país de recebimento estiver sem resposta, pare aqui.
2. Procure no código o uso do Polar: versão do SDK e caminho de importação, versão da API, arquivo de billing config (`polar.config.ts` ou `.json`), variáveis de ambiente. Mantenha a versão da API que o projeto já usa.
3. Decida o modelo com o usuário: avulso, assinatura (mensal/anual), plano gratuito, assentos, cobrança por uso (medidores), testes grátis, descontos. Registre numa tabela (produto, preço, intervalo, moeda, benefícios).
4. Trabalhe no sandbox (organização, token e endpoint de webhook separados). Crie produtos e benefícios (painel, API, ou billing config como código se o usuário escolher).
5. Implemente no servidor: criação do checkout, endpoint de webhook, espelho de permissões, link do portal do cliente. Use as receitas de `references/integration-recipes.md`, conferidas com a documentação atual.
6. Teste o fluxo inteiro no sandbox com cartões de teste e as ferramentas `polar webhook`; escreva testes para o handler de webhook.
7. Percorra o checklist de entrada em produção (Regras, "Entrando em produção"); catálogo, token, segredo de webhook e endpoint de produção só são criados após a confirmação explícita do usuário.
8. Entregue os itens de documentação (`documentar`) e monitoramento (`observabilidade`).

## Regras

### Verificação e disciplina com o SDK
1. Antes de escrever qualquer chamada ao Polar, abra a página relevante em docs.polar.sh (a referência da API tem uma entrada por endpoint) e os tipos do SDK instalado. Se um método ou campo não puder ser confirmado, escreva como pergunta em aberto; nunca adivinhe.
2. O SDK é versionado por data no caminho de importação (o toolkit lido para esta skill usava `@polar-sh/sdk/2026-10`, e em Python `polar.v2026_10`). Mantenha a versão que o projeto já importa; não misture versões major do SDK nem convenções antigas e novas; atualize de forma deliberada usando o guia de migração do Polar.
3. Use o SDK oficial no servidor. O SDK 1.0 ou posterior exige Node.js 22 ou mais novo (confirme no README do SDK). Não instale os adaptadores por framework descontinuados (`@polar-sh/express`, `@polar-sh/hono`, `@polar-sh/fastify` etc.); alguns outros (`@polar-sh/nextjs`, `@polar-sh/better-auth`) são mantidos, então mantenha-os se já usados.
4. No SDK, nomes de serviços e métodos são camelCase enquanto campos de requisição e resposta mantêm o snake_case da API HTTP; leia os tipos gerados de cada chamada.
5. URLs base: produção `https://api.polar.sh/v1`, sandbox `https://sandbox-api.polar.sh/v1`. Limites de taxa: 500 requisições por minuto em produção e 100 no sandbox por organização, cliente ou client; exceder retorna 429 com `Retry-After`; espere e tente de novo (`integracoes-webhooks` para o padrão).

### Segurança e segredos
6. Nunca crie, altere ou apague produtos, preços, descontos, endpoints de webhook, tokens ou billing config de produção, nunca faça reembolsos e nunca publique um catálogo sem mostrar a mudança exata e receber um sim explícito. Isso inclui `polar config publish`, `draft`, `disable` e `prune`; `validate` é somente leitura.
7. O token de acesso da organização (`POLAR_ACCESS_TOKEN`) e o segredo do webhook (`POLAR_WEBHOOK_SECRET`) ficam apenas em variáveis de ambiente do servidor ou num gerenciador de segredos (`segredos-config`). Nunca em código de cliente, apps móveis, git, logs, conversa ou texto de issue. Sandbox e produção usam tokens e segredos diferentes.
8. Dê a cada token os menores escopos de que precisa (para checkout: `checkouts:write`; portal do cliente: `customer_sessions:write`). O Polar revoga tokens de organização vazados encontrados pelo secret scanning; mesmo assim, rotacione qualquer token que foi exposto.
9. Nunca manipule dados brutos de cartão; o checkout hospedado faz isso. Nunca guarde números de cartão, tokens ou dados pessoais nos campos `metadata` do Polar.
10. Use o ID interno imutável do usuário ou tenant como `external_customer_id` do cliente no checkout, definido a partir da sessão no servidor, nunca de uma query string. Um ID externo não pode ser mudado depois de definido; não use e-mail como chave.

### Catálogo: produtos, preços, benefícios, medidores
11. Modele o que vende como produtos com preços (avulso ou recorrente mensal/anual, fixo, gratuito, pague-quanto-quiser, por assento, medido). Tire cada produto, preço, moeda e intervalo da tabela de preços do app ou do usuário; nunca os invente.
12. Benefícios são recursos independentes ligados a produtos: créditos para um medidor de uso, chaves de licença, feature flags, downloads de arquivo (até 10 GB cada), acesso a repositório do GitHub, convite do Discord, canal compartilhado do Slack. Prefira um benefício do tipo feature flag mais sua própria tabela de permissões para funcionalidades do plano.
13. Cobrança por uso: envie eventos (imutáveis depois de ingeridos) com o ID do cliente e metadados; um medidor filtra eventos por nome e agrega por cliente (contagem, soma, média, mínimo, máximo); créditos são unidades pré-pagas consumidas primeiro, com excedente cobrado quando o produto tem preço medido. Escolha com cuidado nomes e propriedades dos eventos, porque eventos não podem ser editados.
14. Se o catálogo é gerido como código (`polar.config.ts`/`.json`), uma mudança de preço é revisada como código e publicada com a CLI do Polar; o ID externo é a identidade e nunca deve ser renomeado, e uma mudança publicada pode dar um novo ID ao produto, então refira-se a produtos pelo ID externo quando a versão da API permitir. Não mova uma organização para config por conta própria; proponha e deixe o usuário decidir.
15. Guarde o mapeamento entre planos internos e IDs de produto do Polar num único módulo de configuração, por ambiente (os IDs do sandbox são diferentes dos de produção).

### Checkout
16. Crie sessões de checkout no servidor (`POST /v1/checkouts/`) e redirecione para a `url` retornada; passe `products`, `external_customer_id`, `success_url`, o endereço IP do cliente (para detectar país e moeda) e `metadata` ligando ao seu pedido se necessário. Passe `customer_email` quando conhecido.
17. `success_url` aceita o marcador `{CHECKOUT_ID}`, que o Polar substitui no redirecionamento. Use a página de sucesso só para dizer "pagamento recebido, ativando"; confirme o status do pagamento por webhook ou buscando a sessão, nunca só pelo redirecionamento.
18. Para checkout embutido, defina `embed_origin` e use o pacote de embed do Polar na página que você controla; um `client_secret` serve apenas para chamadas de checkout no cliente.
19. Redirecione para o checkout só usuários logados ou visitantes que você consiga ligar depois a uma conta por e-mail e webhook; trate explicitamente o caso "pagou antes de existir a conta".

### Webhooks e permissões de acesso
20. Verifique todo webhook com `validateEvent` do SDK (ou o algoritmo Standard Webhooks) contra o corpo bruto da requisição e os cabeçalhos `webhook-id`, `webhook-timestamp` e `webhook-signature`. Rejeite assinaturas inválidas com 403 e horários com mais de 5 minutos de diferença. Fazer o parse do JSON antes de verificar quebra a assinatura.
21. Retorne 2xx rápido. O Polar espera até 10 segundos, conta não-2xx, timeouts e redirecionamentos como falhas, tenta de novo com espera exponencial (limitada a 20 minutos) até 10 tentativas e desativa o endpoint após 10 eventos consecutivos com falha. Persista ou enfileire o evento, responda e faça o trabalho lento num job (`jobs-filas`). Mire bem abaixo de 2 segundos.
22. Mantenha a rota do webhook pública e fora de middleware de autenticação e de redirecionamentos; a assinatura é a autenticação. Responda 202 a eventos assinados de um tipo que a versão do seu SDK não conhece, para o Polar não repeti-los.
23. Torne os handlers idempotentes: guarde o `webhook-id` com restrição de unicidade e ignore repetições. Não deduplique por `data.id`, que é compartilhado por eventos diferentes sobre o mesmo recurso. Eventos costumam chegar em ordem, mas nem sempre; compare horários e status do payload antes de sobrescrever o estado.
24. Regras de acesso (orientação do Polar): conceda em `subscription.created`/`subscription.active` (e `subscription.resumed`); revogue em `subscription.revoked` (e `subscription.paused` até retomar); não revogue em `subscription.canceled` (o cliente mantém o acesso até o fim do período) nem em `subscription.past_due` (ele pode se recuperar atualizando a forma de pagamento). Use `customer.state_changed` para reconciliar o estado completo. Decida a política de reembolso para `order.refunded` e escreva-a.
25. Inscreva o endpoint apenas nos eventos que você trata. Depois de uma indisponibilidade, reative um endpoint desativado (Settings, Webhooks) e reenvie os eventos pulados; os registros e payloads de entrega ficam 90 dias, então reenvie antes disso.
26. Aplique as permissões no seu código de servidor a partir do espelho local (plano, status, fim do período), não chamando o Polar a cada requisição e nunca pelo cliente. Reconcilie periodicamente com `customer.state_changed` ou pela API.

### Assinaturas e portal do cliente
27. Status de assinatura: `active` e `trialing` mantêm os benefícios; `past_due` significa que uma renovação falhou e a recuperação de pagamento do Polar está rodando; `unpaid` significa que a recuperação falhou e os benefícios são revogados (opcionalmente após um período de carência); `canceled` significa encerrada. Cancelar no fim do período mantém o acesso até `current_period_end` e pode ser desfeito antes disso; a revogação imediata não pode ser desfeita.
28. Dê autoatendimento aos clientes pelo portal do cliente hospedado: crie uma sessão de cliente no servidor (`customerSessions.create` com `external_customer_id` ou `customer_id`, `return_url` opcional) e redirecione para `customer_portal_url`. Somente para o cliente do próprio usuário autenticado; nunca aceite um ID de cliente vindo da requisição.
29. Upgrades e downgrades, testes grátis e proporcionalidade (proration) seguem as configurações do Polar; leia as páginas de Subscriptions, Trials e Proration antes de prometer comportamento aos clientes.

### Impostos, notas, reembolsos e disputas (merchant of record)
30. Como merchant of record, o Polar usa o Stripe Tax para calcular e cobrar imposto sobre vendas ou IVA no checkout, registra-se onde necessário, declara e paga; consumidores em regiões tributadas pagam o imposto por cima, e empresas com número de IVA válido podem ser tratadas por reverse charge. O vendedor ainda deve imposto de renda no próprio país e não pode deduzir o IVA pago pelos clientes. Mostre os preços aos clientes com a expectativa certa (imposto somado no checkout).
31. Apresente preços e termos com clareza: moeda, intervalo de cobrança, duração do teste, renovação, cancelamento e política de reembolso, na página de preços e antes do checkout. Publique termos, política de privacidade e política de reembolso (`documentos-legais`).
32. Taxas (confirme os números atuais antes de citar): a página de preços lida para esta skill lista planos do Starter (grátis, 5% + 50 centavos por transação) ao Scale ($400/mês, 3,4% + 30 centavos), mais 1,5% em cartões internacionais, $15 por disputa e as taxas de repasse do Stripe. Trate como valores da data da leitura; mostre a página ao usuário e deixe-o decidir o plano (`custos-cloud`).
33. Disputas e chargebacks prejudicam a conta: uma taxa de chargeback acima de 0,4% dispara medidas crescentes, e conversas de suporte sem resposta por 48 horas podem levar a reembolsos e descredenciamento. Responda rápido aos clientes e mantenha a taxa de disputa baixa.
34. Não faça compras de teste com cartões reais em produção; o Polar as marca como teste de cartão (card testing). Use o sandbox.

### Testes
35. Use uma organização sandbox separada (sandbox.polar.sh, API em `sandbox-api.polar.sh`) com token, endpoint de webhook e segredo próprios. Os cartões de teste seguem os do Stripe: 4242 4242 4242 4242 aprova, 4000 0000 0000 0002 recusa, 4000 0000 0000 9995 saldo insuficiente, 4000 0027 6000 3184 exige 3D Secure; qualquer validade futura e qualquer CVC.
36. O sandbox envia e-mails de clientes apenas a membros da sua organização, rejeita endereços do tipo `@example.com` e limita a API a 100 requisições por minuto.
37. Localmente, encaminhe webhooks com a CLI do Polar (`polar webhook listen <porta>/<caminho>`, `polar webhook trigger <evento>`); confirme as flags com a ajuda da CLI na versão instalada. Faça commit de fixtures de webhook e teste o handler com fixtures assinadas e um segredo de teste.
38. Teste: compra bem-sucedida, recusa, 3D Secure, entrega duplicada, entrega fora de ordem, cancelamento no fim do período, revogação, inadimplência (past due), reembolso, link do portal e um webhook com assinatura inválida (deve ser rejeitado).

### Entrando em produção
39. Conclua a análise de conta da organização no painel (produto e checkout configurados, verificação de identidade do dono, conta de repasse, descrição do produto, site acessível, e-mail de suporte verificado) e espere a aprovação antes de aceitar pagamentos.
40. Crie o catálogo de produção, o token de produção e o endpoint de webhook (com segredo próprio e a mesma versão de API do SDK) só depois da confirmação do usuário; guarde os segredos no gerenciador de segredos de produção; atualize o mapa plano-produto com os IDs de produção.
41. A primeira compra em produção é feita pelo usuário (ou com um código de desconto de 100%, se o Polar permitir para a conta; pergunta em aberto), não pelo agente, e reembolsada se for real.
42. Monitore falhas de entrega de webhook, endpoints desativados (um e-mail é enviado aos membros da organização), chargebacks e renovações com falha (`observabilidade`, `incidentes`).
43. Migrando do Stripe ou Lemon Squeezy: siga a migração assistida do Polar em Settings, Migrations depois que o usuário aprovar um plano escrito; nunca escreva um script próprio de virada que cancele a assinatura antiga, nunca crie pedidos no Polar para pagamentos passados e decida qual sistema é dono da próxima renovação de cada assinatura.

## Checklist de revisão
| # | Verificação | Como verificar | Gravidade se falhar |
| --- | --- | --- | --- |
| 1 | O handler de webhook verifica a assinatura sobre o corpo bruto | Ler o handler; enviar uma requisição com assinatura inválida | crítica |
| 2 | O acesso é concedido só por eventos verificados ou pelo espelho local verificado, não pelo `success_url` | Ler a página de sucesso e o código de permissões | crítica |
| 3 | Token de acesso e segredo do webhook ficam só no servidor e fora do git | Buscar no repositório e nos bundles do cliente por `polar_oat`, `POLAR_`; conferir o ignore do `.env` | crítica |
| 4 | O handler de webhook é idempotente pelo `webhook-id` | Procurar restrição de unicidade e um teste de duplicidade | alta |
| 5 | O handler responde rápido e faz o trabalho lento num job | Ler o handler; conferir tempos no registro de entregas do Polar | alta |
| 6 | A rota do webhook é pública e não está atrás de middleware de autenticação que redireciona | Ler a config do middleware; conferir 3xx no registro de entregas | alta |
| 7 | O cancelamento não revoga cedo; a revogação ocorre em `subscription.revoked` | Ler o switch de eventos | alta |
| 8 | `external_customer_id` é o ID interno da sessão do servidor | Ler o código de checkout e portal | alta |
| 9 | O link do portal é criado só para o cliente do usuário autenticado | Ler o endpoint do portal | crítica |
| 10 | Credenciais, IDs e endpoints de sandbox e produção estão separados | Ler os arquivos de ambiente e o mapa de IDs | alta |
| 11 | A versão do SDK combina com a versão de API do endpoint de webhook | Comparar o caminho de importação com a configuração do endpoint no painel | média |
| 12 | Sem adaptadores descontinuados nem convenções misturadas do SDK | Ler `package.json` e imports | baixa |
| 13 | Há política de reembolso e disputa escrita e tratada no código | Procurar o tratamento de `order.refunded` e a página da política | média |
| 14 | Preços, moeda, intervalo, teste e renovação são mostrados antes do checkout | Ler a página de preços | média |
| 15 | Falhas de webhook e endpoints desativados são monitorados | Procurar alertas ou um runbook | média |
| 16 | Permissões são aplicadas no servidor a partir do espelho | Ler as checagens de autorização em funcionalidades pagas | alta |
| 17 | Sem dados de cartão nem segredos em `metadata` ou logs | Buscar nos campos de metadata e nos comandos de log | alta |
| 18 | País de recebimento e adequação ao uso aceitável foram confirmados para este vendedor | Procurar a decisão em `docs/decisoes/` | alta |
| 19 | Existem testes do handler com fixtures assinadas | Procurar os testes | média |
| 20 | Limite de taxa (429) e erros da API são tratados com nova tentativa e espera | Ler o wrapper do cliente da API | baixa |

## Plano: o que este departamento entrega
- **foundation:** registro de decisão sobre Polar vs alternativas incluindo país de recebimento e confirmação de uso aceitável; tabela do modelo de preços; organização sandbox; tratamento de variáveis de ambiente e segredos; mapa interno plano-produto; desenho da tabela de permissões.
- **mvp:** endpoint de checkout, endpoint de webhook assinado e idempotente com fila de jobs, espelho de permissões e aplicação no servidor, link do portal do cliente, testes no sandbox do ciclo de vida completo, páginas de termos e política de reembolso, análise de conta enviada, checklist de entrada em produção executado uma vez com confirmação.
- **growth:** medidores de uso e créditos, descontos e testes grátis, planos anuais, job de reconciliação com `customer.state_changed`, comunicação de cobrança e pagamento falho, análise de MRR e churn (`analytics-produto`), billing config como código se o catálogo crescer.

Decisões que o usuário costuma ter de tomar: se o Polar é mesmo o provedor certo (só clientes internacionais; país de recebimento; adequação ao uso aceitável); faixa de plano do Polar por volume; plano gratuito e duração do teste (recomendo teste de 14 dias só se a capacidade de suporte permitir); política de reembolso; o que acontece com o acesso numa renovação falha (recomendo seguir o status `unpaid` do Polar com uma carência curta); catálogo pelo painel ou como código (recomendo painel primeiro). Depende de `pagamentos-brasil` (clientes brasileiros), `nota-fiscal` e o contador do usuário (tratamento tributário interno), `integracoes-webhooks`, `jobs-filas`, `segredos-config`, `auth` (identidade do cliente), `multi-tenant` (quem é o cliente: usuário ou organização), `lgpd` e `documentos-legais`.

## Anti-padrões
- Conceder acesso no redirecionamento de sucesso; espere o webhook.
- Fazer o parse do JSON do webhook antes de verificar; verifique primeiro o corpo bruto.
- Deduplicar por `data.id`; use `webhook-id`.
- Revogar em `subscription.canceled`; o cliente pagou até o fim do período.
- Um único token para sandbox e produção, ou o token num bundle do cliente.
- Escrever chamadas do SDK de memória ou de um tutorial antigo; leia os tipos e a documentação.
- Usar o Polar para cobrar clientes brasileiros em reais com Pix ou boleto; use `pagamentos-brasil`.
- Montar um script próprio de virada numa migração de cobrança; use a migração assistida do Polar.
- Chamar a API do Polar a cada requisição para conferir um plano; mantenha um espelho e reconcilie.
- Achar que "merchant of record" significa nenhum dever tributário; o imposto de renda continua com o vendedor.

## Passagens de bastão
- Para `pagamentos-brasil`: qualquer cliente brasileiro, Pix, boleto, parcelamento; a escolha de provedor por mercado.
- Para `nota-fiscal` e o contador do usuário: tratamento fiscal local da receita do exterior (pergunta em aberto).
- Para `integracoes-webhooks` e `jobs-filas`: entrega, novas tentativas, idempotência e padrões de fila.
- Para `segredos-config`: guarda e rotação do token e do segredo do webhook.
- Para `auth` e `multi-tenant`: a identidade do cliente (`external_customer_id`) e quem é dono de uma assinatura.
- Para `documentos-legais` e `lgpd`: termos, política de reembolso, aviso de privacidade informando que o Polar processa dados de clientes.
- Para `lancar`: os passos e confirmações de entrada em produção; para `observabilidade` e `incidentes`: alertas de falha de webhook e runbooks.
- Para `testar-webapp` e `tdd`: testes do ciclo de vida no sandbox.

## Fontes
- [Documentação do Polar: Merchant of Record](https://polar.sh/docs/merchant-of-record/introduction) e [impostos](https://polar.sh/docs/merchant-of-record/tax) — o que o Polar cobra e recolhe, deveres de imposto de renda do vendedor.
- [Documentação do Polar: países suportados](https://polar.sh/docs/merchant-of-record/supported-countries.md) — países de repasse via Stripe Connect Express, Brasil não listado, países sancionados (reverificar).
- [Documentação do Polar: taxas](https://polar.sh/docs/merchant-of-record/fees) — faixas de plano, sobretaxa de cartão internacional, taxas de disputa e repasse (na data da leitura).
- [Documentação do Polar: análise de conta](https://polar.sh/docs/merchant-of-record/account-reviews) — checklist de análise, limite de chargeback, tempo de resposta ao suporte.
- [Documentação do Polar: entrega de webhooks](https://polar.sh/docs/integrate/webhooks/delivery) e [eventos](https://polar.sh/docs/integrate/webhooks/events) — cabeçalhos de assinatura, timeouts, novas tentativas, desativação, idempotência, quais eventos concedem ou revogam acesso.
- [Documentação do Polar: introdução da API](https://polar.sh/docs/api-reference/introduction) — URLs base, tokens, limites de taxa, versões por data.
- [Documentação do Polar: assinaturas](https://polar.sh/docs/features/subscriptions/introduction), [benefícios](https://polar.sh/docs/features/benefits/introduction), [cobrança por uso](https://polar.sh/docs/features/usage-based-billing/introduction), [sessões de checkout](https://polar.sh/docs/features/checkout/session) — ciclo de vida, tipos de benefício, medidores e créditos, campos da sessão.
- Adaptado com atribuição (MIT): as skills do toolkit de agentes do Polar `polar-integration`, `polar-testing`, `polar-config`, `polar-migration` e `setup-polar` (polarsource/agent-toolkit) e a skill `polar-python-sdk` (polarsource/polar); regras de checkout, webhook, cartões de teste e migração foram parafraseadas e combinadas, e detalhes que conflitavam com docs.polar.sh foram resolvidos a favor da documentação (por exemplo, o timeout do webhook é de 10 segundos na documentação).

---

# Referências (tradução de `references/integration-recipes.md`)

## Receitas de integração com o Polar

Ler quando: escrever o código de checkout, webhook, portal ou permissões, ou os checklists de teste e de entrada em produção. Estas receitas foram parafraseadas do toolkit de agentes do Polar (MIT) e conferidas com docs.polar.sh na data da escrita. Antes de usar qualquer chamada, confirme os nomes de métodos e campos nos tipos do SDK instalado e na referência da API; a versão da API no caminho de importação (`2026-10` no toolkit lido para esta skill) pode ter avançado. Mantenha a versão que o projeto já usa.

### 1. Ambiente e cliente (módulo somente de servidor)

Variáveis de ambiente: `POLAR_ACCESS_TOKEN` (token de acesso da organização, só servidor), `POLAR_WEBHOOK_SECRET`, `POLAR_ENVIRONMENT` (`sandbox` em desenvolvimento e homologação; `production` ou ausente em produção), `APP_URL`.

```ts
// src/server/polar.ts  (nunca importe isto em código de cliente)
import { createPolar, type Environment } from "@polar-sh/sdk/2026-10"; // mantenha a versão que o projeto já usa

const accessToken = process.env.POLAR_ACCESS_TOKEN;
if (!accessToken) throw new Error("POLAR_ACCESS_TOKEN is required");

export const polar = createPolar({
  accessToken,
  environment: (process.env.POLAR_ENVIRONMENT as Environment | undefined) ?? "production",
});
```

Convenções: métodos são camelCase (`polar.checkouts.create`), campos são snake_case, listas são consumidas com `for await` nos métodos `iter*`. Node.js 22+ para o SDK 1.0 e posteriores.

### 2. Mapa de planos (por ambiente)

```ts
// src/server/billing/plans.ts
// Os IDs de produto diferem entre sandbox e produção. Nunca os escreva fixos nos componentes.
export const PLAN_PRODUCTS = {
  pro_monthly: process.env.POLAR_PRODUCT_PRO_MONTHLY!,
  pro_yearly: process.env.POLAR_PRODUCT_PRO_YEARLY!,
} as const;
```

### 3. Endpoint de checkout

Cria uma sessão no servidor e redireciona. Pegue o usuário da sessão autenticada, nunca da query.

```ts
// app/api/checkout/route.ts (exemplo Next.js App Router; adapte ao framework)
import { polar } from "@/server/polar";
import { PLAN_PRODUCTS } from "@/server/billing/plans";
import { getSessionUser } from "@/server/auth"; // seu helper de autenticação

export async function GET(request: Request) {
  const user = await getSessionUser(request);
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const plan = new URL(request.url).searchParams.get("plan") as keyof typeof PLAN_PRODUCTS | null;
  if (!plan || !(plan in PLAN_PRODUCTS)) return Response.json({ error: "Unknown plan" }, { status: 400 });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim(); // configure seu proxy para definir isto com segurança

  const checkout = await polar.checkouts.create({
    products: [PLAN_PRODUCTS[plan]],
    external_customer_id: user.id,
    customer_email: user.email,
    customer_ip_address: ip,
    success_url: `${process.env.APP_URL}/billing/success?checkout_id={CHECKOUT_ID}`,
    metadata: { internal_user_id: user.id },
  });
  return Response.redirect(checkout.url, 302);
}
```

A página de sucesso diz "pagamento recebido, ativando seu plano" e consulta a sua própria API para saber a permissão. Ela não libera nada por si só.

### 4. Endpoint do portal do cliente

```ts
export async function GET(request: Request) {
  const user = await getSessionUser(request);
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const session = await polar.customerSessions.create({
    external_customer_id: user.id,
    return_url: `${process.env.APP_URL}/billing`,
  });
  return Response.redirect(session.customer_portal_url, 302);
}
```

### 5. Tabelas do webhook (exemplo Prisma)

```prisma
model BillingEvent {
  webhookId  String   @id @map("webhook_id")      // cabeçalho webhook-id: único por evento, reaproveitado nas novas tentativas
  type       String
  receivedAt DateTime @default(now()) @map("received_at") @db.Timestamptz
  processedAt DateTime? @map("processed_at") @db.Timestamptz
  @@map("billing_events")
}

model Subscription {
  id               String   @id                    // ID da assinatura no Polar
  userId           String   @map("user_id")
  productId        String   @map("product_id")
  status           String                          // espelho do status do Polar
  currentPeriodEnd DateTime? @map("current_period_end") @db.Timestamptz
  updatedFromEventAt DateTime @map("updated_from_event_at") @db.Timestamptz // ignorar eventos mais antigos
  @@index([userId])
  @@map("subscriptions")
}
```

### 6. Endpoint de webhook

```ts
// app/api/polar/webhook/route.ts
import { webhooks } from "@polar-sh/sdk/2026-10"; // mesma versão da API do endpoint
import { enqueue } from "@/server/jobs";
import { db } from "@/server/db";

const secret = process.env.POLAR_WEBHOOK_SECRET;
if (!secret) throw new Error("POLAR_WEBHOOK_SECRET is required");

export async function POST(request: Request) {
  const body = await request.text();                 // corpo bruto, nunca request.json() antes
  const headers = {
    "webhook-id": request.headers.get("webhook-id") ?? "",
    "webhook-timestamp": request.headers.get("webhook-timestamp") ?? "",
    "webhook-signature": request.headers.get("webhook-signature") ?? "",
  };

  let event: webhooks.WebhookPayload;
  try {
    event = await webhooks.validateEvent(body, headers, secret);
  } catch (error) {
    if (error instanceof webhooks.PolarWebhookVerificationError) return Response.json({ received: false }, { status: 403 });
    if (error instanceof webhooks.PolarWebhookUnknownTypeError) return Response.json({ received: true }, { status: 202 });
    if (error instanceof webhooks.PolarWebhookError) return Response.json({ received: false }, { status: 400 });
    throw error;
  }

  // Idempotência: o insert falha num webhook-id repetido.
  try {
    await db.billingEvent.create({ data: { webhookId: headers["webhook-id"], type: event.type } });
  } catch {
    return Response.json({ received: true, duplicate: true }, { status: 202 });
  }

  await enqueue("polar-event", { webhookId: headers["webhook-id"], payload: body }); // o trabalho lento acontece no job
  return Response.json({ received: true }, { status: 202 });
}
```

Se for possível persistir o evento mas falhar ao enfileirar, faça os dois numa transação ou deixe o executor de jobs pegar as linhas de `billing_events` não processadas.

### 7. Job do evento (regras de acesso)

```ts
// Roda no worker. Aplique só se o evento for mais novo do que o que o espelho já tem.
switch (event.type) {
  case "subscription.created":
  case "subscription.active":
  case "subscription.resumed":
  case "subscription.updated":
    // upsert do espelho: status, produto, fim do período atual; a permissão segue o status active/trialing
    break;
  case "subscription.revoked":
  case "subscription.paused":
    // permissão desligada
    break;
  case "subscription.canceled":
    // manter o acesso até current_period_end; registrar a data do cancelamento e mostrar na interface
    break;
  case "subscription.past_due":
    // manter o acesso; avisar o cliente para atualizar a forma de pagamento
    break;
  case "order.paid":
    // compras avulsas: conceder; renovações de assinatura: registrar o pagamento
    break;
  case "order.refunded":
    // aplicar a política de reembolso escrita
    break;
  case "customer.state_changed":
    // reconciliar: assinaturas ativas e benefícios concedidos estão no payload
    break;
}
```

Confira cada nome de evento na página de eventos antes de usar; inscreva o endpoint só nos eventos que você trata.

### 8. Verificação de permissão (no servidor)

```ts
export async function hasPlan(userId: string, minPlan: "pro") {
  const sub = await db.subscription.findFirst({ where: { userId, status: { in: ["active", "trialing"] } } });
  return Boolean(sub); // mapeie productId para as funcionalidades do plano em um só lugar
}
```

Aplique na camada de API e em server components; esconder a interface no cliente é só por conveniência.

### 9. Desenvolvimento local e testes

- Instale a CLI do Polar (`npm install -g @polar-sh/cli`), entre no sandbox (`polar auth login --sandbox`, que abre um navegador, então quem executa é o usuário) e encaminhe eventos: `polar webhook listen 3000/api/polar/webhook`. `polar webhook listen --print-secret` imprime o segredo de assinatura local para o `POLAR_WEBHOOK_SECRET`; não o repita na conversa. `polar webhook trigger order.paid` envia um evento de teste. Confirme as flags com `polar webhook --help`.
- Testes do handler: assine fixtures com um segredo de teste usando o helper de assinatura do SDK ou do Standard Webhooks; teste válido, assinatura inválida, horário vencido, tipo desconhecido, entrega duplicada, eventos fora de ordem.
- Testes de compra no sandbox com cartões de teste do Stripe: sucesso `4242 4242 4242 4242`, recusa `4000 0000 0000 0002`, saldo insuficiente `4000 0000 0000 9995`, 3D Secure `4000 0027 6000 3184`; qualquer validade futura e qualquer CVC. E-mails de clientes precisam ser de um domínio real que receba mensagens.

### 10. Checklist de testes antes de entrar em produção

- [ ] O checkout conclui; o webhook chega; a permissão é ligada.
- [ ] Os caminhos de recusa e 3D Secure se comportam bem.
- [ ] Webhooks duplicados e fora de ordem deixam o espelho correto.
- [ ] Cancelar no fim do período mantém o acesso até a data final e depois revoga.
- [ ] A revogação imediata remove o acesso.
- [ ] Renovação com falha vai para past due, depois se recupera ou vira unpaid, com mensagens ao cliente.
- [ ] O caminho de reembolso segue a política escrita.
- [ ] O portal do cliente abre só para o cliente do usuário logado.
- [ ] Assinatura inválida é rejeitada com 403.
- [ ] Os logs não contêm tokens, segredos nem dados de cartão.

### 11. Checklist de entrada em produção (cada item precisa da confirmação do usuário antes de mudar a produção)

1. País de recebimento e adequação ao uso aceitável confirmados com o Polar (veja a Fronteira com o Brasil).
2. Checklist de análise de conta completo: produto e checkout configurados, identidade do dono verificada, conta de repasse, descrição do produto, site acessível, e-mail de suporte verificado; espere a aprovação.
3. Catálogo de produção criado (painel, API ou billing config publicada) a partir da tabela de preços aprovada.
4. Token de acesso de produção com escopos mínimos guardado no gerenciador de segredos; `POLAR_ENVIRONMENT` definido para produção.
5. Endpoint de webhook de produção criado com a versão de API e a lista de eventos certas; segredo guardado; endpoint acessível sem redirecionamentos.
6. Mapa plano-produto atualizado com os IDs de produção.
7. Termos, privacidade e política de reembolso publicados; e-mail de suporte monitorado (respostas em até 48 horas).
8. Alertas de falha de webhook, endpoint desativado e chargebacks; runbook escrito (`documentar`).
9. Primeira compra real feita pelo usuário e verificada de ponta a ponta; reembolsada se foi um teste.
10. Rollback: como tirar produtos de venda ou desativar rapidamente a rota de checkout (feature flag).
