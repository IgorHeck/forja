> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/emails/SKILL.md`; este texto nunca é carregado pelo Claude.

# E-mail

Este departamento é dono de todo e-mail que o produto envia: como é escrito (componentes do React Email), como é enviado (provedor, fila, novas tentativas), como chega à caixa de entrada (autenticação do domínio, reputação, bounces) e como respeita a pessoa (consentimento, descadastro, nenhum dado sensível). O resultado garantido: mensagens que renderizam bem nos principais clientes e têm uma versão em texto puro, são enviadas de forma assíncrona e uma única vez por evento de negócio, chegam de um domínio autenticado e param para quem teve bounce, reclamou ou pediu para sair.

## Quando usar
- Criar templates: boas-vindas, verificação de e-mail, redefinição de senha, convite, confirmação e lembrete de consulta, fatura, newsletter.
- Escolher e ligar um provedor (Resend por padrão), enviar a partir de uma fila, tratar webhooks do provedor.
- Configurar ou auditar o domínio de envio (SPF, DKIM, DMARC) ou consertar mensagens que caem no spam.
- Adicionar descadastro, preferências e tratamento de consentimento para e-mails não essenciais.

**Não serve para:** WhatsApp, SMS, push, alertas em chat ou rotear um evento para vários canais (`notificacoes`, `whatsapp`); os fluxos de autenticação que disparam os e-mails de verificação e redefinição (`auth`); o funcionamento interno de filas e workers (`jobs-filas`); a redação de consentimento e documentos de privacidade (`lgpd`, `documentos-legais`).

## Modos
- **build** — produz os componentes de template, a função de envio integrada à fila, o handler de webhook, a lógica de supressão e a lista de DNS
- **review** — audita código de e-mail, templates e configuração do domínio; a saída segue o Relatório de Revisão em `../diretor/references/contract.md`
- **plan** — como chefe de e-mail de um projeto novo; a saída segue o Plano de Departamento do mesmo contrato

## Princípios centrais
1. **Dois tipos de e-mail, dois conjuntos de regras.** Transacional (o usuário pediu ou precisa dele para usar o serviço: verificação, redefinição, confirmação de consulta, recibo) versus marketing e ciclo de vida (novidades, promoções, reengajamento). Diferem em consentimento, descadastro, rastreamento e domínio de envio. Nunca misture uma promoção numa mensagem transacional.
2. **Enviar é um efeito colateral de um evento de negócio, não de uma requisição HTTP.** Enfileire, envie de um worker, torne idempotente.
3. **Reputação é um ativo que se perde em uma semana.** Autentique o domínio, envie só a quem quer a mensagem, remova bounces e reclamações na hora e mantenha separados os fluxos transacional e de marketing.
4. **Dado de saúde não pertence ao e-mail.** O e-mail trafega, em muitos casos, sem criptografia entre vários servidores e vive para sempre nas caixas de entrada; leve um link e uma frase mínima, não conteúdo clínico.
5. **Use os componentes, não HTML escrito à mão.** Clientes de e-mail são um ambiente de renderização hostil; os componentes do React Email já trazem as soluções.

## Fluxo de trabalho (build)
1. Leia o Perfil do Projeto (stack, provedor, volume, público, idiomas). Liste todo e-mail que o produto enviará e classifique cada um como transacional ou marketing. Resultado: uma tabela de inventário (nome, evento disparador, tipo, destinatário, idioma, contém dados pessoais?).
2. Configure o domínio (Regras 21-28): um subdomínio de envio (por exemplo `mail.exemplo.com.br` para transacional e `news.exemplo.com.br` para marketing), SPF, DKIM, DMARC com `p=none` e relatórios. Resultado: o provedor mostra o domínio verificado.
3. Crie os templates com React Email (Regras 1-12), um componente por e-mail com props tipadas e `PreviewProps`; rode o servidor de preview e confira cada um no navegador.
4. Implemente `sendEmail(template, to, props, idempotencyKey)`, que renderiza HTML e texto puro, define headers e chama o provedor (Regras 13-20). Enfileire a partir do código de negócio (veja `jobs-filas`); nunca chame o provedor dentro de um handler de requisição.
5. Adicione o endpoint de webhook do provedor: verifique a assinatura, guarde os eventos, suprima bounces permanentes e reclamações (Regras 29-33).
6. Para e-mail de marketing adicione link de descadastro e headers de um clique, armazenamento de preferências e registro de consentimento (Regras 34-42).
7. Teste: snapshot de renderização por template, checagem do texto puro, verificador de links, um envio para uma caixa de teste e um teste com provedor falhando (nova tentativa, sem duplicata).
8. Resuma: templates criados, os registros DNS que o usuário deve adicionar (liste exatamente) e as decisões pendentes.

## Regras

### Templates (React Email)
1. Construa cada e-mail como um componente React com interface de props tipada e um objeto `PreviewProps` para o servidor de preview renderizá-lo. O comando de preview é `email dev --dir emails --port 3000` (do pacote `react-email`; crie a base com `npx create-email@latest`). Mantenha os templates numa só pasta (`emails/`) no repositório.
2. Envolva o conteúdo em `Html` (defina `lang="pt-BR"` para português), `Head`, `Body` e um único `Container` (largura máxima embutida de 37.5em). Coloque `Preview` (o texto de pré-visualização na caixa de entrada) como primeiro item dentro de `Body`. Use `Section`, `Row`, `Column` para o layout.
3. Estilize com o componente `Tailwind` e `pixelBasedPreset` (os clientes não suportam `rem`). Ponha `<Head />` dentro de `<Tailwind>`. Não use flexbox, grid, media queries de CSS ou do Tailwind, nem variantes `dark:`/`light:`: a maioria dos clientes as ignora. O layout é feito de tabelas, que os componentes geram.
4. Sempre adicione `box-border` ao `Button`, `border-solid` (ou dashed) onde houver borda, e zere os outros lados antes de uma borda de um lado só; clientes de e-mail não herdam isso.
5. Imagens: só PNG ou JPG (SVG e WEBP renderizam mal em vários clientes), URLs `https` absolutas num CDN confiável, `width` e `height` explícitos e texto `alt` significativo (`alt=""` vazio só para decoração; nunca para imagem dentro de link). Imagens locais ficam em `emails/static` para o preview e precisam de uma URL base de produção.
6. Mantenha cada mensagem abaixo de cerca de 102 KB de HTML; o Gmail corta as maiores, escondendo o rodapé e o pixel de rastreamento.
7. Escreva pensando em acessibilidade: um `h1`, texto de link descritivo ("Confirmar consulta", não "clique aqui"), contraste de texto de pelo menos 4,5:1, `role="presentation"` em tabelas de layout feitas à mão.
8. A ação principal é um botão mais a URL crua embaixo, como texto, para funcionar quando botões falham. Diga ao usuário o que fazer se ele não pediu a mensagem.
9. Sempre envie uma alternativa em texto puro. Renderize com `render(<Component {...props} />, { plainText: true })`, ou deixe o SDK Node do Resend gerar os dois a partir da opção `react`.
10. Conteúdo: a primeira linha diz o quê e por quê; assunto com até cerca de 60 caracteres, específico, sem gatilhos de spam (tudo em maiúsculas, várias exclamações); o nome do remetente é a clínica ou o produto, não "noreply" quando as respostas são úteis (defina `replyTo` com um endereço monitorado); inclua no rodapé a identificação do remetente e um jeito de falar com o suporte.
11. Nunca escreva placeholders como `{{name}}` no JSX; use props. Nunca concatene strings não confiáveis em HTML; o React escapa texto para você, mas não use `dangerouslySetInnerHTML` com entrada do usuário.
12. Localização: passe o idioma como prop e use a mesma biblioteca de i18n do app (next-intl, react-i18next e react-intl são suportadas pelo guia do React Email); formate datas e moeda com `Intl` para `pt-BR`; defina `lang` e `dir` no `Html`.

### Envio e confiabilidade
13. Envie só de um servidor com a chave de API numa variável de ambiente (`RESEND_API_KEY`); nunca a exponha ao navegador. Use uma chave restrita se o provedor oferecer chaves só de envio, e uma chave por ambiente.
14. Enfileire o envio como um job com o nome do template, destinatário, props (ids, não registros inteiros) e uma chave de idempotência construída a partir do evento de negócio (por exemplo `appointment-reminder:<appointmentId>:<date>`). Não envie de dentro de uma requisição nem de uma transação de banco.
15. Use o suporte a idempotência do provedor: o Resend aceita um header `Idempotency-Key` por requisição de envio, único por requisição, que expira em 24 horas e tem no máximo 256 caracteres. Deduplique também no seu banco (uma linha de `email_log` com chave única) para que novas tentativas depois de 24 horas não dupliquem.
16. Tente de novo só falhas transitórias: erros de rede, respostas 429 e 5xx, com backoff exponencial e jitter (por exemplo 5 tentativas em cerca de 30 minutos), respeitando `Retry-After`. Não tente de novo erros 4xx de validação; registre e alerte. O padrão do Resend é 10 requisições por segundo por equipe, devolvendo 429 acima disso, então limite a taxa dos seus workers para ficar abaixo.
17. Respeite os limites: até 50 destinatários por requisição no Resend, anexos de até 40 MB no total depois de codificados. Envie uma mensagem por destinatário em e-mails personalizados ou transacionais, para que ninguém veja os outros e um endereço ruim não derrube o resto.
18. Não espere a resposta do provedor dentro de callbacks de autenticação: um envio com `await` muda o tempo de resposta e revela se uma conta existe (veja `auth`).
19. Guarde uma linha de `email_log` por envio: id, template, hash ou id do destinatário, id da mensagem no provedor, status, horários, erro. Não guarde o corpo renderizado de mensagens com dados pessoais por mais tempo que o necessário.
20. E-mail transacional ainda deve ser enviado a um usuário que saiu do marketing, mas não a um endereço na lista de supressão por bounce permanente ou reclamação.

### Domínio e entregabilidade
21. Envie de um domínio que você possui, não de um compartilhado ou gratuito. Use um subdomínio (o Resend recomenda) para isolar a reputação de envio do domínio principal, e subdomínios separados para os fluxos transacional e de marketing.
22. SPF: um registro TXT por domínio de envio que lista só os provedores que você usa (um domínio só pode ter um registro SPF; mais de um quebra), terminando em `~all` ou `-all` e ficando abaixo de 10 consultas DNS.
23. DKIM: ative o DKIM gerado pelo provedor com chave de 2048 bits (o Google exige pelo menos 1024 e recomenda 2048 quando o provedor de DNS suporta); rotacione quando o provedor orientar.
24. DMARC: publique um registro TXT em `_dmarc.<domínio>`. Comece com `v=DMARC1; p=none; rua=mailto:<endereço monitorado>` para coletar relatórios, corrija cada fonte legítima que falha no alinhamento, depois passe para `p=quarantine` e mais tarde `p=reject`. O domínio visível em `From` deve estar alinhado com o domínio do SPF ou do DKIM.
25. Use um subdomínio de Return-Path próprio se o provedor suportar e mantenha o TLS ligado. Um IP dedicado só vale a pena com volume alto e constante; IPs compartilhados geridos por um bom provedor são melhores para um produto novo de clínicas.
26. Aqueça um domínio novo: comece com volumes pequenos para destinatários engajados e aumente aos poucos ao longo de semanas; siga o plano de aquecimento do provedor. Nunca importe uma lista comprada ou antiga.
27. As regras do Google para remetentes em massa (mais de 5.000 mensagens por dia para o Gmail; outros grandes provedores de caixa postal publicam regras parecidas, não verificadas aqui) exigem SPF, DKIM e DMARC, DNS direto e reverso válidos, TLS, descadastro de um clique para marketing e taxa de spam abaixo de 0,30% no Google Postmaster Tools (mire em menos de 0,10%). Um produto pequeno deve segui-las desde o primeiro dia.
28. Monitore: painel do provedor (taxas de bounce e reclamação), Google Postmaster Tools para o domínio, relatórios agregados do DMARC (um parser ou serviço gratuito) e alerte quando a taxa de bounce passar de cerca de 2% ou as reclamações passarem de cerca de 0,1%.

### Bounces, reclamações, webhooks
29. Registre um webhook para os eventos de entrega em que você age. Os eventos de e-mail do Resend incluem `email.sent`, `email.delivered`, `email.delivery_delayed`, `email.bounced`, `email.complained`, `email.failed`, `email.suppressed`, `email.opened`, `email.clicked`, `email.received` e `email.scheduled`.
30. Verifique a assinatura antes de confiar no payload, sobre o corpo bruto: com o SDK do Resend use `resend.webhooks.verify({ payload, headers, webhookSecret })`, que precisa dos headers `svix-id`, `svix-timestamp` e `svix-signature` e lança erro se for inválido. Converter o JSON já interpretado de volta em string quebra a verificação, então leia o corpo como texto.
31. Responda 2xx rapidamente, faça o trabalho numa fila e deduplique pelo id do evento. O provedor tenta de novo as entregas que falham até 8 vezes ao longo de cerca de um dia (5 s, 5 min, 30 min, 2 h, 5 h, 10 h, 10 h) e permite reprocessar eventos.
32. Em um bounce permanente ou uma reclamação, adicione o endereço a uma tabela `suppressions` imediatamente e consulte-a antes de todo envio. Em bounces temporários, tente algumas vezes e suprima depois de falhas repetidas. Nunca tire um endereço da supressão porque um usuário "pediu com jeito" sem confirmar que ele é o dono.
33. Mostre ao usuário uma mensagem clara no produto quando o endereço dele estiver suprimido ("não conseguimos entregar e-mails para este endereço") para que ele possa corrigir.

### Marketing, consentimento e descadastro (LGPD)
34. Decida e registre a base legal por tipo de mensagem (consentimento, legítimo interesse ou execução de contrato; veja `lgpd`). Mensagens transacionais necessárias para prestar o serviço se apoiam em contrato ou obrigação legal; newsletters e promoções normalmente exigem consentimento ou uma avaliação documentada de legítimo interesse. Isso precisa do advogado ou do encarregado.
35. O consentimento é revogável a qualquer momento por um ato simples e expresso (LGPD art. 8º, § 5º; art. 18, inciso IX). Todo e-mail de marketing leva um link de descadastro visível, e o descadastro vale sem login e sem perguntas.
36. Adicione headers de descadastro de um clique ao marketing: `List-Unsubscribe: <https://.../unsubscribe?token=...>` e `List-Unsubscribe-Post: List-Unsubscribe=One-Click` (RFC 8058), com um token assinado por destinatário, tratado por um endpoint POST sem autenticação. Processe os descadastros em até um dia e guarde o horário.
37. Mantenha uma tabela `consent_records` ou de preferências (titular, finalidade, texto exibido, data, canal, data de revogação) e uma página de preferências por tema (lembretes de agenda, novidades, cobrança). Um consentimento revogado nunca é recriado em silêncio por uma importação ou valor padrão de formulário; sem caixas pré-marcadas.
38. Pixels de rastreamento e rastreamento de cliques: desligados em mensagens transacionais (o Resend sugere deixar o rastreamento desligado em redefinições de senha e semelhantes); ligados só no marketing, e informados no aviso de privacidade. Aberturas são pouco confiáveis de qualquer forma, por causa dos recursos de privacidade de e-mail.
39. Não compre listas; não envie marketing a pacientes só porque estão na base da clínica sem uma base que a clínica consiga demonstrar.
40. Cada mensagem identifica o remetente (nome, pessoa jurídica) e como falar com o suporte ou com o contato de proteção de dados da clínica (encarregado).
41. Pergunta em aberto: esta skill não encontrou orientação da ANPD específica para e-mail marketing; pergunte ao advogado do usuário como a clínica deve tratar pacientes existentes versus prospects.
42. Sair do marketing nunca bloqueia mensagens transacionais (redefinição, verificação, recibos, mudanças de consulta), mas ofereça um jeito de desligar lembretes opcionais de consulta.

### Dados de saúde e dados pessoais
43. Assuntos e pré-visualizações não levam informação clínica (diagnóstico, tipo de exame, tratamento, especialidade que revele uma condição). O texto é mínimo ("Você tem uma consulta amanhã, às 14h, na Clínica X"), com um link para o portal autenticado para os detalhes. Se até o horário da consulta e o nome da clínica podem aparecer é uma decisão com a clínica e o encarregado.
44. Links em e-mails que abrem páginas pessoais usam tokens assinados, de uso único ou curta duração, são `https` e ainda exigem login para qualquer coisa sensível. Nunca ponha CPF, número de prontuário ou token de um registro na query da URL sem expiração.
45. Nunca ponha texto controlado pelo usuário em `From`, `To`, `Subject` ou headers customizados sem remover os caracteres CR e LF (injeção de header); valide endereços de destinatário com uma biblioteca e normalize a caixa.
46. Nunca anexe documentos clínicos. Envie um link para o portal; se um anexo for inevitável (por exemplo um recibo), ele contém só o que o destinatário precisa.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Domínio de envio verificado; SPF com um registro só; DKIM passa; DMARC publicado | `dig TXT <domínio>`, `dig TXT _dmarc.<domínio>`; painel do provedor; enviar um teste para uma conta Gmail e ver "Mostrar original" | high |
| 2 | A progressão da política DMARC está planejada (none, quarantine, reject) e os relatórios são lidos | Ler o DNS e quem é dono da caixa de relatórios | medium |
| 3 | Transacional e marketing usam subdomínios/fluxos diferentes | Ler a lista de domínios do provedor e os endereços `from` no código | medium |
| 4 | Chave de API só no servidor, uma por ambiente, fora do repo e do bundle do cliente | grep por `RESEND_API_KEY` e `re_`; inspecionar o bundle do cliente | critical |
| 5 | O envio acontece num worker/fila, não numa requisição ou transação | Ler os pontos de chamada de `sendEmail` | high |
| 6 | Idempotência: chave por evento de negócio, mais um registro único no banco | Ler `sendEmail`; forçar uma nova tentativa num teste | high |
| 7 | Novas tentativas só para 429/5xx com backoff e jitter; 4xx registrados | Ler a política de retentativas | medium |
| 8 | O webhook verifica a assinatura sobre o corpo bruto | Ler o endpoint; enviar uma requisição sem assinatura localmente | critical |
| 9 | Bounces permanentes e reclamações suprimem o endereço e são checados antes de todo envio | Ler a tabela de supressão e o caminho de envio | high |
| 10 | Todo template tem versão em texto puro | Inspecionar uma mensagem enviada ou renderizar com `plainText: true` | medium |
| 11 | Templates usam componentes, `pixelBasedPreset`, sem flexbox/grid/media queries, imagens PNG/JPG com alt | Ler os templates; abrir o preview | low |
| 12 | HTML abaixo de cerca de 102 KB | Renderizar e conferir o tamanho | low |
| 13 | Marketing tem link de descadastro visível e headers de um clique (List-Unsubscribe, List-Unsubscribe-Post) | Inspecionar os headers de uma mensagem de marketing enviada | high |
| 14 | Descadastro e consentimento guardados com data e respeitados em todas as listas | Ler a tabela de preferências e o filtro de envio | high |
| 15 | Nenhum dado clínico no assunto ou corpo; links exigem login | Ler as props e o texto de cada template | critical |
| 16 | Pixels e rastreamento de cliques desligados em mensagens transacionais | Ler as configurações do domínio ou da mensagem no provedor | medium |
| 17 | Nenhuma entrada do usuário em headers sem remover CR/LF; destinatários validados | Ler a função de envio | medium |
| 18 | Links de verificação e redefinição assinados, com expiração e de uso único | Ler o gerador de tokens (veja `auth`) | high |
| 19 | Existe `email_log`; falhas e taxa de bounce alertam alguém | Ler o log e a config de alertas | medium |
| 20 | `lang` do `Html` combina com o idioma; datas e moeda formatadas para pt-BR | Ler os templates | low |
| 21 | Ambientes local e de homologação não conseguem enviar a pacientes reais | Ler a config do provedor por ambiente (use uma caixa que recebe tudo ou um domínio de sandbox) | high |

## Plano: o que este departamento entrega
- **Fundação:** conta no provedor e subdomínio de envio verificado; SPF, DKIM, DMARC com `p=none`; pasta de templates com um layout compartilhado (cabeçalho, rodapé, cores da marca); `sendEmail` com fila e idempotência; tabelas `email_log` e `suppressions`; endpoint de webhook com checagem de assinatura; segurança da homologação (caixa que recebe tudo).
- **MVP:** templates de verificação, redefinição de senha, convite, confirmação, lembrete e cancelamento de consulta, recibo; versões em texto puro; preview e testes de snapshot; tratamento de bounces e reclamações; alerta de taxa de bounce; notificações por e-mail para a equipe quando precisar (veja `notificacoes`).
- **Crescimento:** fluxo de marketing em subdomínio próprio com descadastro, central de preferências e registros de consentimento; DMARC passando para `p=quarantine` e depois `p=reject`; monitoramento no Postmaster Tools; testes A/B de assuntos; localização além do pt-BR; editor visual opcional (`@react-email/editor`) para newsletters escritas pela clínica; failover de provedor se o volume justificar.
- **Decisões que o usuário precisa tomar:** provedor (recomendação: Resend, API simples e suporte ao React Email; alternativas via SMTP como o Amazon SES por custo em volume); subdomínios de envio e nome da marca; quais lembretes vêm ligados por padrão; se existe e-mail de marketing já no MVP (recomendação: não, só transacional); redação da base legal com um advogado. Pergunta em aberto: preços atuais do Resend, limites do plano gratuito e níveis de permissão das chaves de API não foram verificados aqui; confira a página de preços do provedor antes de se comprometer.
- **Dependências:** `auth` (gatilhos de verificação e redefinição), `jobs-filas` (fila), `lgpd` (base legal, consentimento, retenção), `documentos-legais` (texto do aviso de privacidade), `segredos-config` (chaves de API), `observabilidade` (alertas), `notificacoes` (multicanal).

## Antipadrões
- Enviar dentro da requisição HTTP e fazer o cadastro falhar quando o provedor está lento; enfileire.
- HTML de tabelas escrito à mão e colado de um blog; use a biblioteca de componentes e teste no preview.
- Um domínio e um fluxo para tudo, de modo que uma reclamação de newsletter bloqueia redefinições de senha.
- `noreply@` como único contato, sem rota de suporte e sem descadastro.
- Ignorar bounces; enviar para o mesmo endereço morto por meses destrói a reputação.
- Detalhes clínicos no assunto "para o paciente ver rápido".
- Readicionar pessoas descadastradas a partir de uma exportação antiga ou de uma sincronização de CRM.
- Renderizar um design diferente para modo escuro com classes `dark:`; não é suportado, teste com cores invertidas.
- Testar só no preview do navegador; abra também no Gmail, Outlook e num cliente de celular (confira o suporte de recursos em caniemail.com).
- Confiar num webhook sem assinatura porque "só o provedor conhece a URL".

## Handoffs
- `jobs-filas`: a fila, o worker, as retentativas e o dead-letter para envios e processamento de webhooks.
- `auth`: e-mails de verificação, redefinição e convite (esta skill os constrói; `auth` é dona dos tokens e regras).
- `notificacoes`: quando um evento vai para vários canais; o e-mail passa a ser um canal lá.
- `whatsapp`: lembretes de consulta por WhatsApp no lugar de, ou além do, e-mail.
- `lgpd`, `documentos-legais`: base legal, texto de consentimento, aviso de privacidade, retenção dos logs de e-mail.
- `segredos-config`: chaves do provedor e segredos de webhook.
- `seguranca`: revisão de injeção de header, tokens em links, verificação de webhooks.
- `observabilidade`: alertas de bounce, reclamações e atraso de fila.
- `testar-webapp`: testes ponta a ponta que leem o e-mail (captador SMTP local ou sandbox do provedor) para seguir um link de verificação.

## Fontes
- [Skill e docs do React Email (resend/react-email, MIT)](https://github.com/resend/react-email) — componentes, `pixelBasedPreset`, regras de estilo, classes obrigatórias, renderização para HTML e texto puro, envio, i18n, corte em 102 KB, acessibilidade; lidos em `skills/react-email/SKILL.md` e suas referências no clone local; reescritos com minhas palavras.
- [Resend: API de envio de e-mail](https://resend.com/docs/api-reference/emails/send-email) — 50 destinatários, anexos de 40 MB, tags, headers, Idempotency-Key (24 h, 256 caracteres).
- [Resend: Domínios](https://resend.com/docs/dashboard/domains/introduction) — recomendação de subdomínio, rastreamento por domínio, orientação sobre DMARC e BIMI.
- [Resend: tipos de eventos, verificação e novas tentativas de webhooks](https://resend.com/docs/webhooks/event-types.md) — nomes dos eventos, `resend.webhooks.verify`, headers svix, 8 tentativas.
- [Resend: limite de taxa](https://resend.com/docs/api-reference/rate-limit) — 10 requisições por segundo por equipe por padrão, 429 e Retry-After.
- [Google: diretrizes para remetentes de e-mail](https://support.google.com/a/answer/81126) — SPF, DKIM (mínimo 1024, recomendado 2048), DMARC, TLS, taxa de spam abaixo de 0,30%, headers de descadastro de um clique.
- [LGPD, Lei 13.709/2018](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm) — art. 8º § 5º (consentimento revogável a qualquer momento), art. 18 inciso IX, art. 7º inciso IX.
