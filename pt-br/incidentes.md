> Esta é a versão de leitura em português. A skill em si é o arquivo em inglês `skills/incidentes/SKILL.md`; este arquivo nunca é carregado pelo Claude.

# Resposta a Incidentes

Este departamento garante que, quando a produção quebrar, uma equipe pequena saiba quem decide, como restaurar o serviço rápido, o que dizer aos clientes e como aprender com o ocorrido sem culpar ninguém. Também cobre o dever legal de comunicar a ANPD e os titulares quando um incidente envolve dados pessoais.

## Quando usar
- A produção está fora do ar, degradada, vazando ou perdendo dados agora.
- Criar o processo de incidentes: severidades, papéis, modelos, plantão, página de status.
- Escrever ou revisar um postmortem; acompanhar suas ações.
- Suspeita de violação de dados pessoais (decidir se ANPD e titulares precisam ser avisados).

**Não é para:** desenhar alertas e dashboards (`observabilidade`); o procedimento de restauração em si (`backup-recuperacao`); profundidade de investigação de segurança e forense (`seguranca-conformidade`); créditos contratuais de SLA (jurídico).

## Modos
- **build** — cria o processo de incidentes: tabela de severidade, papéis, pasta de runbooks, página de status, modelos, escala de plantão, modelo de postmortem; ou, durante um incidente ao vivo, conduz a resposta passo a passo e escreve a linha do tempo.
- **review** — audita a prontidão para incidentes de um sistema existente; a saída segue o Review Report de `../diretor/references/contract.md`
- **plan** — como chefe de prontidão para incidentes de um projeto novo; a saída segue o Department Plan do mesmo contrato

Sem modo explícito: uma queda ao vivo é build (resposta ao vivo, ver Resposta ao vivo abaixo); "auditar/estamos prontos?" é review; descrição de produto novo é plan. Leia o Project Profile primeiro.

## Princípios centrais
1. **Mitigue primeiro, entenda depois.** Restaure o serviço (rollback, desligar uma funcionalidade, failover) antes de caçar a causa raiz; preserve as evidências enquanto isso.
2. **Uma pessoa decide.** Um comandante do incidente coordena; os demais trabalham em papéis definidos. Um único responsável elimina a discussão.
3. **Declare cedo.** Um incidente desnecessário custa minutos; um tardio custa horas e confiança.
4. **Diga algo rápido e continue dizendo.** Clientes perdoam mais uma queda do que o silêncio.
5. **Sem culpados, mas não sem consequências para o sistema.** Pergunte o que permitiu o erro; todo postmortem termina em ações com responsável e prazo.

## Fluxo de trabalho (build)
1. Leia o Project Profile. Identifique quem pode ficar de plantão, o provedor da página de status, os canais de clientes e os dados pessoais mantidos. Resultado: escala e lista de contatos.
2. Defina níveis de severidade (Regras, Severidade) e grave-os na pasta de runbooks. Resultado: `docs/incidents/severity.md`.
3. Monte uma página de status em infraestrutura separada do produto e uma convenção de canal interno de incidente (`#inc-AAAAMMDD-nome-curto`). Resultado: a página acessível quando o produto está fora.
4. Escreva os modelos de mensagem e o modelo de postmortem a partir de `references/templates.md`. Resultado: modelos guardados no repositório.
5. Defina a escala de plantão, o caminho de escalonamento e uma ferramenta de acionamento; faça uma página de teste. Resultado: página de teste confirmada em menos de 5 minutos.
6. Ensaie um game day (incidente falso, 30 minutos). Resultado: lacunas dos runbooks corrigidas.
7. Após todo SEV1/SEV2, execute o processo de postmortem (Regras, Postmortem). Resultado: postmortem publicado e ações no rastreador.

## Resposta ao vivo (o que fazer quando está pegando fogo)
1. Declare: escolha uma severidade (na dúvida, a maior), abra o canal do incidente e um documento de linha do tempo, nomeie o comandante.
2. Atribua: comandante, um líder de operações que sozinho altera a produção, um responsável por comunicação. Em uma equipe de duas pessoas, uma é comandante+comunicação e a outra é operações.
3. Publique a primeira atualização de status em até 15 minutos para SEV1/SEV2 (reconhecimento, impacto, horário da próxima atualização).
4. Mitigue: verifique primeiro o último deploy e as flags; faça rollback ou desative antes de depurar. Registre toda ação e horário na linha do tempo.
5. Atualize a cada 30 minutos (SEV1) ou 60 minutos (SEV2) mesmo sem novidades, e informe o horário da próxima atualização.
6. Resolva: confirme com métricas e uma checagem no nível do usuário, publique a resolução, agende o postmortem.
7. A cada 30 minutos pergunte: pode ser um incidente com dados pessoais? Se sim, inicie em paralelo a avaliação da ANPD (Regras, ANPD).

## Regras

### Severidade e declaração
1. Use quatro níveis e escreva os critérios. Padrão para um SaaS pequeno: SEV1 = produto fora do ar, ou perda/exposição de dados para muitos clientes, ou violação de segurança de dados pessoais; SEV2 = funcionalidade principal quebrada ou degradação severa para parcela significativa de clientes; SEV3 = impacto parcial ou menor com alternativa; SEV4 = cosmético ou sem impacto no cliente, tratado como ticket.
2. Na dúvida entre dois níveis, escolha o mais alto e reavalie no postmortem.
3. Declare um incidente se qualquer uma ocorrer: clientes veem o problema, é preciso uma segunda pessoa para corrigir, ou uma hora de trabalho focado não resolveu.
4. Qualquer suspeita de exposição, perda ou acesso não autorizado a dados pessoais é pelo menos SEV2 até ser avaliada, e sempre dispara a avaliação da ANPD.

### Papéis
5. Nomeie um comandante do incidente (IC) para todo SEV1/SEV2. O IC mantém o quadro geral, atribui tarefas, decide e remove bloqueios; o IC não digita comandos em produção. Qualquer pessoa treinada pode ser IC; o papel rotaciona.
6. Nomeie um líder de operações; só operações altera o sistema durante o incidente, para que mudanças nunca sejam simultâneas e sem registro.
7. Nomeie um responsável por comunicação que escreve a página de status, as mensagens a clientes e as atualizações internas, e pode também manter a linha do tempo. Em equipe de 2-3 pessoas, combine papéis, mas nunca combine o IC com quem está depurando.
8. Passe o papel de IC de forma explícita ("você é o IC agora", aguarde confirmação) e informe a pessoa que entra; anuncie as trocas no canal.
9. Quem está travado ou inseguro escala; nunca espere sozinho mais de 15 minutos em SEV1.

### Linha do tempo e mitigação
10. Mantenha um documento de linha do tempo desde o minuto um com horários em UTC: detecção, declaração, cada ação e quem a fez, cada hipótese e resultado, cada atualização a clientes, resolução.
11. Prefira mitigações reversíveis nesta ordem: rollback do último deploy, desligar feature flag, escalar ou reiniciar, failover, restaurar dados. Nunca faça mudanças irreversíveis (apagar dados, edições manuais em produção) durante um incidente sem aprovação explícita do IC, um rollback declarado e um comando registrado.
12. Preserve evidências antes de limpar: tire snapshots de logs, banco e instâncias, guarde cópias de requisições maliciosas; não apague um host suspeito de comprometimento antes de capturá-lo.
13. Mantenha o canal do incidente só para quem responde; conversas paralelas vão para outro lugar.

### Comunicação
14. Mantenha uma página de status hospedada de forma independente do produto, com assinantes e os estados Investigating, Identified, Monitoring, Resolved; linke-a no app e no e-mail de suporte.
15. Primeira mensagem pública em até 15 minutos após declarar SEV1/SEV2: reconheça, descreva o impacto visível ao usuário em linguagem simples, diga o que está sendo feito, informe o horário da próxima atualização. Não especule sobre a causa.
16. Atualize pelo menos a cada 30 minutos em SEV1 e a cada 60 minutos em SEV2 enquanto houver clientes afetados, mesmo com "sem mudanças"; sempre informe o horário da próxima atualização.
17. Avise diretamente os clientes-chave (B2B/clínicas) por e-mail ou telefone em SEV1; dê um contato de suporte. Use texto simples; sem culpar fornecedores em texto público.
18. Envolva o jurídico ou o encarregado (DPO) cedo em qualquer incidente que possa envolver perda ou exposição de dados; não atrase a comunicação aos clientes por isso, mas peça que revisem o texto que menciona dados pessoais.
19. Nunca prometa prazo de correção que você não controla; prometa o horário da próxima atualização.

### Postmortem
20. Escreva um postmortem para todo SEV1 e SEV2, toda perda de dados, todo incidente que exigiu rollback ou intervenção manual e todo incidente descoberto por um cliente antes do monitoramento. Qualquer pessoa pode pedir um.
21. Faça a reunião de revisão em 1-2 dias úteis após a resolução e publique o rascunho em até 5 dias úteis; use o modelo de `references/templates.md`.
22. Mantenha-o sem culpados: descreva as decisões com o que as pessoas sabiam na hora e pergunte o que no sistema permitiu ou escondeu a falha; nunca aponte um indivíduo como causa.
23. Use os "cinco porquês" para chegar às causas contribuintes, em geral várias, e não a uma única causa raiz. Inclua detecção (quanto tempo até sabermos), resposta e o que funcionou bem.
24. Toda ação tem um responsável nomeado, um prazo, uma prioridade e um link no rastreador; distinga ações de prevenir, detectar e mitigar. Revise itens abertos toda semana até concluir; postmortem sem revisão não vale nada.
25. Guarde os postmortems em local pesquisável e exclua dados pessoais de clientes.

### Plantão (equipe pequena)
26. Faça rodízio semanal com um titular e um reserva; o turno do reserva deve seguir o do titular para a passagem carregar contexto. Com menos de três pessoas, alterne semanalmente, defina um limite claro de páginas noturnas e compense com folga.
27. Escale para o reserva se o titular não confirmar em 5 minutos; comece com push e depois ligação/SMS repetindo a cada minuto.
28. A ferramenta de acionamento deve furar o Não Perturbe; o plantonista precisa de notebook, conexão, acesso e credenciais testadas antes do turno.
29. Passe o turno com um resumo curto: pendências, alertas instáveis, repetições prováveis. Um incidente que começa no seu turno é seu até ser passado com concordância.
30. Gere página só para problemas acionáveis, urgentes e visíveis ao usuário; o resto é ticket (ver `observabilidade`). Plantão não é "consertar tudo sozinho": escalar é esperado.

### LGPD / ANPD
31. Um incidente de segurança que possa acarretar risco ou dano relevante aos titulares deve ser comunicado à ANPD e aos titulares afetados (LGPD art. 48; Resolução CD/ANPD nº 15, de 24/04/2024, Regulamento de Comunicação de Incidente de Segurança). Segundo a página oficial da ANPD sobre incidentes, o prazo para ambos é de três dias úteis, contado a partir do momento em que o controlador toma conhecimento de que o incidente afetou dados pessoais, salvo legislação específica que fixe outro prazo. Confirme o texto vigente na página da ANPD antes de comunicar, pois o regulamento pode ser revisado.
32. A comunicação é obrigatória quando o incidente é confirmado, envolve dados pessoais da LGPD e pode acarretar risco ou dano relevante. Trate dados de saúde (sensíveis), de crianças, financeiros, de autenticação e em larga escala como fortes indícios de relevância; o controlador avalia contexto, volume, tipo de dado, potencial de dano, se os dados estavam protegidos (por exemplo criptografados) e a mitigação.
33. Comunicação aos titulares: linguagem simples, direta sempre que possível, com a natureza dos dados, riscos e impactos, medidas adotadas ou previstas, a data em que o incidente foi conhecido, um contato (e o encarregado) e os motivos de eventual atraso.
34. Registre todo incidente de segurança, comunicado ou não, com a avaliação de risco e o motivo de não comunicar; o regulamento (conforme reproduzido em um espelho de texto consolidado, ainda não conferido no Diário Oficial) pede guarda desses registros por no mínimo cinco anos.
35. Questões em aberto a confirmar com o encarregado ou a assessoria jurídica antes de se apoiar nelas: se agentes de tratamento de pequeno porte têm prazos em dobro no regulamento e se a empresa se enquadra; a janela de 20 dias úteis para informações complementares; se a empresa é controladora ou operadora de cada conjunto de dados afetado (o operador deve avisar o controlador prontamente e o contrato pode fixar prazos menores); o canal e o formulário atuais de envio à ANPD.
36. Se um cliente clínica é o controlador e você é o operador, avise o cliente imediatamente com os fatos que tiver; o controlador então decide e protocola na ANPD, e seu contrato deve fixar esse prazo.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Níveis de severidade escritos com critérios | Procurar `docs/incidents/` ou equivalente | high |
| 2 | Um comandante do incidente e um reserva nomeados para cada turno | Escala / ferramenta de plantão | high |
| 3 | Ferramenta de acionamento chega a uma pessoa fora do expediente, testada nos últimos 3 meses | Config da ferramenta e registro de teste | critical se a produção não tem como ser acionada |
| 4 | Há escalonamento se o titular não responder (5 min) | Política de escalonamento | high |
| 5 | Existe página de status em infraestrutura separada | Abri-la com o app fora (ou checar hospedagem) | high |
| 6 | Existem modelos de mensagem a clientes | Pasta de modelos | medium |
| 7 | Existe modelo de documento de incidente/linha do tempo | Pasta de modelos | medium |
| 8 | Existem runbooks para os principais alertas e eles estão linkados | Regras de alerta e docs | high |
| 9 | Rollback é uma ação única, documentada e testada | Docs de deploy, último rollback | high |
| 10 | Existem modelo de postmortem e política sem culpados | Pasta de modelos | medium |
| 11 | Incidentes SEV1/SEV2 passados têm postmortem | Pasta de postmortems vs lista de incidentes | medium |
| 12 | Ações têm responsável, prazo e link no rastreador, e são concluídas | Rastreador | high |
| 13 | Há procedimento documentado para incidentes com dados pessoais com o prazo de 3 dias úteis | Docs | critical quando o sistema guarda dados pessoais ou de saúde |
| 14 | Contatos de encarregado (DPO), jurídico e clientes-chave estão no runbook | Docs | high |
| 15 | Um registro de incidentes (inclusive os não comunicados) é mantido | Arquivo de registro | medium |
| 16 | Contratos com operadores definem prazos de aviso de violação ao controlador | Contratos/DPA | high |
| 17 | Um game day ou simulado de incidente ocorreu nos últimos 12 meses | Relatório | medium |
| 18 | A carga de plantão é sustentável (páginas por semana revisadas) | Estatísticas de acionamento | medium |
| 19 | O acesso à produção durante incidentes está disponível a quem responde e é registrado | Revisão de IAM | medium |
| 20 | Existem passos de preservação de evidências para incidentes de segurança | Runbook | high |

## Plano: o que este departamento entrega
- **foundation:** tabela de severidade; pessoa de plantão nomeada com rota de alerta que chega ao celular; página de status; procedimento de rollback; checklist de incidente com dados pessoais com o prazo da ANPD; lista de contatos.
- **mvp:** papéis e runbooks para os principais alertas; modelos de mensagem e de postmortem; convenção de canal de incidente; postmortem para cada SEV1/SEV2; registro de incidentes.
- **growth:** rodízio titular+reserva com política de escalonamento; game days trimestrais; revisão semanal das ações; métricas de incidentes (tempo para detectar, mitigar, resolver); postmortems públicos para incidentes grandes.

Decisões que o usuário costuma tomar: quem fica de plantão e com qual compensação; fornecedor da página de status; critérios de SEV1 e cadência de atualização; quem é o encarregado (DPO) e quem pode falar com clientes; se a empresa é controladora ou operadora de cada conjunto de dados.

Dependências: `observabilidade` (alertas, runbooks, dashboards), `backup-recuperacao` (procedimentos de restauração), `seguranca-conformidade` (forense, contenção, DPO), skills `brasil` (LGPD, formulários da ANPD), `deploy`/CI (rollback).

## Anti-padrões
- Depurar para achar a causa raiz enquanto o site segue fora: faça rollback ou desative primeiro.
- Todos consertando ao mesmo tempo sem comandante: mudanças conflitantes e sem registro. Nomeie um IC.
- Silêncio até a correção: atualize em cadência, mesmo "sem mudanças".
- Postmortem que cita uma pessoa: conserte o sistema; pergunte por que foi possível.
- Ações "melhorar o monitoramento" sem responsável nem prazo: torne-as específicas, com dono e data.
- Página de status na mesma infraestrutura do app: hospede em outro lugar.
- Esperar ter certeza para decidir sobre a ANPD: os três dias úteis contam do conhecimento; comece a avaliação na suspeita.

## Handoffs
- `observabilidade`: as prioridades de alerta viram severidades; toda página linka um runbook.
- `backup-recuperacao`: incidentes com perda de dados acionam o runbook de restauração.
- `seguranca-conformidade`: contenção, rotação de credenciais, forense, papel do encarregado.
- skills `brasil`: detalhes da LGPD e do envio à ANPD.
- Veja `references/templates.md` (abaixo) para mensagens de status, o registro da linha do tempo e o modelo de postmortem.

## Fontes
- [Google SRE Book, Managing Incidents](https://sre.google/sre-book/managing-incidents/) — papéis, declarar cedo, documento vivo do incidente, passagens de comando.
- [Google SRE Book, Postmortem Culture](https://sre.google/sre-book/postmortem-culture/) — princípios sem culpados, gatilhos, revisão, acompanhamento.
- [Atlassian, Incident management handbook](https://www.atlassian.com/incident-management/handbook) — papel de gerente do incidente, sala de chat, rastreamento.
- [Atlassian, Incident communication](https://www.atlassian.com/incident-management/incident-communication) — página de status como fonte da verdade, cadência de atualizações, modelos, incidentes de segurança.
- [Atlassian, Postmortems](https://www.atlassian.com/incident-management/postmortem) — revisão sem culpados, cinco porquês, seções do modelo, prazos de revisão.
- [PagerDuty, Incident response guide](https://docs.pagerduty.com/ops-guides/incident-response-guide) — estrutura de papéis e processo.
- [PagerDuty, Severity levels](https://docs.pagerduty.com/ops-guides/incident-response-guide/severity-levels) — critérios de severidade; na dúvida, tratar como o nível mais alto.
- [PagerDuty, Being on-call](https://docs.pagerduty.com/ops-guides/incident-response-guide/being-oncall) — deveres do plantão, escalonamento em 5 minutos, reserva, passagem de turno.
- [ANPD, Incidente de segurança](https://www.gov.br/anpd/pt-br/assuntos/incidente-de-seguranca) — página oficial: três dias úteis, conteúdo para titulares, critérios de comunicação obrigatória.
- [Resolução CD/ANPD nº 15/2024 (texto consolidado, Normas Brasil)](https://www.normasbrasil.com.br/norma/resolucao-15-2024_458235.html) — artigos sobre prazos, conteúdo, guarda de registros; espelho secundário, a conferir no Diário Oficial da União.
- [Lei 13.709/2018 (LGPD), art. 48](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) — dever de comunicar ANPD e titulares.

---

# Referência: modelos de incidente (`references/templates.md`)

Leia ao declarar um incidente, escrever uma atualização de status ou conduzir um postmortem.

## Tabela de severidade (padrão)
| Nível | Significado | Resposta | Primeira atualização pública | Cadência |
| --- | --- | --- | --- | --- |
| SEV1 | Produto fora do ar, perda/exposição de dados, violação de dados pessoais | Página imediata, IC, todos | 15 min | 30 min |
| SEV2 | Funcionalidade principal quebrada ou degradação severa | Página imediata, IC | 15 min | 60 min |
| SEV3 | Impacto parcial/menor, há alternativa | Corrigir em horário comercial, responsável atribuído | opcional | a cada mudança |
| SEV4 | Cosmético / sem impacto no cliente | Ticket | nenhuma | nenhuma |

## Mensagens da página de status
**Investigating:** "Estamos investigando relatos de que <o que os usuários veem>. Alguns clientes podem não conseguir <ação>. Publicaremos a próxima atualização até <horário>."
**Identified:** "Identificamos a causa de <impacto> e estamos trabalhando na correção. Próxima atualização até <horário>."
**Monitoring:** "Uma correção foi aplicada e estamos monitorando. <Impacto> deve estar resolvido; avise-nos em <suporte> se ainda notar problemas. Próxima atualização até <horário>."
**Resolved:** "O incidente foi resolvido em <horário, fuso>. Impacto: <quem/o quê/quanto tempo>. Publicaremos um resumo até <data>."
**Preocupação com dados (só após revisão do jurídico/encarregado):** "Estamos investigando se dados pessoais foram afetados. Informaremos diretamente os clientes afetados e conforme exigido por lei."
Evite: adivinhar a causa, culpar fornecedores, prometer prazos de correção.

## E-mail direto ao cliente (SEV1)
Assunto: [Incidente] <produto> <impacto> - <data>
Corpo: o que aconteceu em uma linha; quem é afetado; o que estamos fazendo; o que você pode fazer; quando vem a próxima atualização; contato.

## Registro da linha do tempo
| Horário (UTC) | Quem | Evento / ação / hipótese | Resultado |
| --- | --- | --- | --- |
| hh:mm | nome | Alerta disparou / relato de cliente | |
| hh:mm | IC | Declarado SEV<n>; papéis atribuídos | |

## Avaliação de incidente com dados pessoais (comece na suspeita)
1. Momento em que o incidente foi conhecido (inicia o relógio de 3 dias úteis): ____
2. Dados envolvidos (categorias, sensíveis?), número de titulares, estavam criptografados/protegidos: ____
3. Controlador ou operador? Se operador: avise o controlador agora: ____
4. Risco ou dano relevante provável? (justificativa registrada): ____
5. Decisão, quem decidiu, horário; comunicação à ANPD protocolada (data/protocolo); titulares informados (como/quando): ____
6. Entrada adicionada ao registro de incidentes (também se não comunicado): ____

## Modelo de postmortem
```markdown
# Postmortem: <título> (SEV<n>) - <data>
**Autor:** <um redator>  **Revisores:** <nomes>  **Status:** rascunho | revisado | encerrado
## Resumo
Duas ou três frases: o que aconteceu, impacto, duração.
## Impacto
Clientes afetados, requisições que falharam, perda de dados (sim/não), minutos de indisponibilidade, SLO/orçamento de erro consumido, chamados de suporte.
## Linha do tempo (UTC)
Detecção, declaração, ações principais, comunicações, mitigação, resolução (linke o registro da linha do tempo).
## Causas contribuintes (cinco porquês)
<várias causas; sem nomes>
## Detecção e resposta
Como descobrimos; tempo para detectar / mitigar / resolver; o que nos atrasou.
## O que foi bem / o que foi mal / onde tivemos sorte
## Ações
| # | Ação | Tipo (prevenir/detectar/mitigar) | Responsável | Prazo | Prioridade | Link no rastreador |
| --- | --- | --- | --- | --- | --- | --- |
## Material de apoio
Gráficos, dashboards, logs (sem dados pessoais).
```
