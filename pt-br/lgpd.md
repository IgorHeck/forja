> Versão para leitura em português. A skill em si é o arquivo em inglês `skills/lgpd/SKILL.md` (e suas referências); este arquivo nunca é carregado pelo Claude.

---
name: lgpd
description: Orientação de engenharia para construir e auditar sistemas em conformidade com a LGPD (Lei 13.709/2018) - bases legais (art. 7, art. 11 para dados de saúde), princípios (art. 6), inventário de dados, endpoints dos direitos do titular (art. 18), registro de consentimento, privacy by design, retenção e exclusão, transferência internacional, controlador x operador, encarregado (DPO), RIPD, comunicação de incidente à ANPD, dados de crianças. Caso motivador - SaaS para clínicas. Orientação de engenharia, não aconselhamento jurídico; advogado ou DPO deve validar.
license: MIT
metadata:
  department: seguranca-conformidade
  argument-hint: "[review|plan] <sistema, caminho do repositório ou funcionalidade>"
  forja-version: "0.1.0"
---

# LGPD: engenharia de privacidade e proteção de dados

Este departamento faz o sistema tratar dados pessoais de forma defensável perante a LGPD (Lei 13.709/2018): todo dado pessoal tem finalidade, base legal, responsável, prazo de retenção e um jeito de ser localizado, exportado e excluído. O resultado garantido é que o time consegue responder, com evidência, "quais dados temos, por quê, por quanto tempo, quem os vê e o que fazemos se vazarem".

> **Orientação de engenharia, não aconselhamento jurídico.** Esta skill traduz a lei em requisitos de engenharia. Conclusões jurídicas (qual base se aplica, prazos de retenção, se o RIPD é obrigatório, redação de contratos) devem ser validadas por advogado ou pelo encarregado (DPO) antes de o produto entrar no ar. Tudo marcado como **QUESTÃO EM ABERTO** não pôde ser confirmado em fonte oficial e deve ser tratado como indefinido, nunca como regra.

## Quando usar
- Projetar ou revisar sistema que guarda dados pessoais de pessoas no Brasil (pacientes, clientes, funcionários, leads).
- Escrever inventário de dados, fluxo de requisições de titulares, jobs de retenção, captura de consentimento, plano de resposta a incidentes ou RIPD.
- Escolher a base legal de uma funcionalidade (marketing, analytics, lembretes de consulta, compartilhamento com laboratórios ou convênios).
- Contratar fornecedor (nuvem, e-mail, API de WhatsApp, analytics) ou enviar dados para fora do Brasil.

**Não é para:** armazenamento e consulta de logs de auditoria (`trilha-auditoria`); redação de Termos, Política de Privacidade, DPA, texto de cookies (`documentos-legais`); criptografia, segredos, autenticação/autorização (`seguranca`, `auth` quando existirem); backup e restauração (`backup-recuperacao`).

## Modos
- **build** — produz inventário (RoPA), mapa de bases legais, endpoints e fluxo de DSR (requisições de titulares), registro de consentimento, jobs de retenção e exclusão, runbook de incidente e rascunho de RIPD, além de código e migrations.
- **review** — audita os controles de engenharia de LGPD num sistema existente; saída segue o Review Report de `../diretor/references/contract.md`
- **plan** — como responsável por privacidade num projeto novo; saída segue o Department Plan do mesmo contrato

Sem modo informado, inferir (código existente + "verificar" = review; "o que preciso" = plan; senão build). Ler o Project Profile antes e não perguntar o que ele já responde.

## Princípios centrais
1. **Finalidade primeiro (art. 6, I-III).** Coletar só o que uma finalidade declarada e específica exige; se um campo não tem finalidade, remover o campo.
2. **Todo tratamento tem base legal (arts. 7 e 11).** Consentimento é uma de dez bases, não o padrão; numa clínica, a maior parte do tratamento se apoia em tutela da saúde, contrato, obrigação legal ou exercício de direitos em processos.
3. **Dado de saúde é sensível (art. 5, II; art. 11).** Exige bases mais estritas, acesso mais restrito e presunção de que um RIPD é necessário.
4. **Responsabilização (art. 6, X).** Estar em conformidade não basta; o sistema precisa produzir prova (inventário, logs, registros de consentimento, decisões).
5. **Segurança desde a concepção (art. 46).** Os controles começam na modelagem, não depois do lançamento.
6. **Direitos precisam ser operáveis.** Um direito que o time não consegue cumprir no prazo, na prática, é uma violação esperando uma reclamação.

## Fluxo de trabalho (build)
1. **Perfil e papel.** Decidir, para cada fluxo de dados, se a empresa é controladora ou operadora (art. 5, VI-VII). Num SaaS para clínicas: a clínica costuma ser controladora dos dados de pacientes e o fornecedor do SaaS, operador; o fornecedor é controlador dos dados da conta do cliente, cobrança e site. Registrar em `docs/privacy/roles.md`. Resultado: tabela fluxo / papel / quem decide as finalidades.
2. **Inventário.** Montar o inventário de dados (modelo em `references/inventory-and-dsr.md`): uma linha por categoria de dado por sistema com finalidade, base legal, sensibilidade, origem, destinatários, local de armazenamento, retenção, método de exclusão. Resultado: `docs/privacy/inventory.md` ou tabela no banco, revisado pelo DPO.
3. **Mapa de bases legais.** Atribuir uma base por finalidade (não por tabela). Usar o art. 11 para dados de saúde. Resultado: toda linha do inventário tem base e justificativa; linhas com consentimento têm registro de consentimento (passo 5).
4. **Minimizar desde o desenho.** Revisar cada formulário e payload de API contra o inventário; remover, mascarar ou derivar. Resultado: nenhum campo sem linha no inventário.
5. **Registro de consentimento (só onde consentimento é a base).** Implementar a tabela `consent_records` (arquivo de referência): titular, finalidade, versão do texto, data/hora, canal, evidência, data/hora de revogação. Resultado: revogar interrompe o tratamento e é tão fácil quanto consentir (a revogação é direito do art. 18; confirmar a regra exata com o advogado).
6. **Direitos do titular.** Implementar o fluxo de DSR para os direitos do art. 18 (arquivo de referência): recebimento, verificação de identidade, ticket com prazo, exportação, correção, exclusão/anonimização com exceções de retenção legal, avisar destinatários, encerrar com evidência. Resultado: cada direito tem responsável, endpoint ou procedimento e um relógio.
7. **Retenção e exclusão.** Definir prazo e gatilho por linha do inventário; implementar jobs agendados (bloqueio, depois expurgo, depois expiração de backup). Resultado: relatório de simulação (dry-run) do que seria excluído, confirmado pelo usuário antes da primeira execução real.
8. **Fornecedores e transferências.** Listar operadores e suboperadores; verificar onde os dados ficam; escolher o mecanismo do art. 33 para toda transferência para fora do Brasil. Resultado: registro de fornecedores com status de contrato.
9. **Encarregado e governança.** Designar, publicar contato, encaminhar DSR e contatos da ANPD. Resultado: página pública e designação formal interna.
10. **RIPD.** Elaborar para tratamento de alto risco (dados de saúde em escala). Resultado: RIPD v1 aprovado pelo DPO, revisado a cada mudança relevante.
11. **Plano de incidentes.** Escrever e ensaiar o runbook de incidentes com o relógio de 3 dias úteis. Resultado: exercício de mesa (tabletop) registrado.

## Regras

### Bases legais e dados sensíveis
1. Sempre registrar uma base legal por finalidade, escolhida entre o art. 7 (dados comuns) ou o art. 11 (dados sensíveis como saúde, biometria, dados genéticos).
2. Para dados de saúde, preferir as bases do art. 11 ligadas à tutela da saúde por profissionais/serviços de saúde, obrigação legal ou regulatória, ou exercício de direitos em processos; usar consentimento específico e destacado para o que sai do cuidado (marketing, pesquisa, compartilhamento com terceiros).
3. Nunca usar dados de saúde de pacientes para publicidade, perfilamento para venda ou compartilhamento com vantagem econômica; o art. 11, §4 veda a comunicação ou o uso compartilhado de dados de saúde entre controladores com objetivo de vantagem econômica, com exceções listadas (serviços de saúde, portabilidade solicitada pelo titular, transações financeiras e administrativas no contexto do cuidado). O advogado deve aprovar qualquer exceção antes de construí-la.
4. Nunca condicionar o atendimento a consentimento para finalidades não relacionadas (marketing, analytics); manter esses consentimentos separados e opcionais.
5. Documentar o legítimo interesse (art. 7, IX) com teste de balanceamento escrito; o art. 11 não o lista entre as bases para dados sensíveis, então não se apoiar nele para dados de saúde.
6. Tratar dados de crianças e adolescentes conforme o art. 14: tratamento no seu melhor interesse, consentimento específico e em destaque de ao menos um dos pais ou responsável quando o consentimento é a base, esforço razoável de verificação, informação em linguagem simples. Se outras bases (por exemplo, tutela da saúde do art. 11) podem ser usadas para dados de crianças é **QUESTÃO EM ABERTO** para o advogado.
7. Verificar se a Lei 15.211/2025 (ECA Digital, em vigor desde 17 de março de 2026 segundo o texto do Planalto) se aplica: abrange produtos e serviços de TI voltados a menores ou de provável acesso por eles. Um app de agendamento de clínica usado por pais é **QUESTÃO EM ABERTO**; obter parecer jurídico.

### Inventário e minimização
1. Manter o inventário em controle de versão ou em tabela, um responsável por linha, revisado ao menos a cada 6 meses e a cada funcionalidade nova que adicione campo.
2. Marcar toda coluna com dado pessoal no schema (comentário ou tag como `pii: common | sensitive`), para que ferramentas possam listá-las.
3. Coletar o mínimo: não exigir CPF, endereço completo ou foto para agendar consulta, a menos que uma finalidade exija (art. 6, III).
4. Nunca colocar dado pessoal em URLs, linhas de log, eventos de analytics, rastreadores de erro ou fixtures de teste; usar ids opacos.
5. Usar ambientes separados com dados sintéticos; nunca copiar dados de pacientes de produção para homologação.

### Direitos do titular (art. 18)
1. Oferecer um canal (formulário e e-mail) para estes direitos: confirmação do tratamento, acesso, correção, anonimização/bloqueio/eliminação de dados desnecessários ou ilícitos, portabilidade, eliminação dos dados tratados com consentimento, informação sobre compartilhamento, informação sobre as consequências de não consentir, revogação do consentimento.
2. Verificar a identidade antes de revelar qualquer coisa (sessão logada mais segundo fator, ou conferência de documento pela equipe); o endpoint de DSR não pode virar vazamento de dados.
3. Responder a confirmação ou acesso simplificado imediatamente e a declaração completa em até 15 dias do requerimento (art. 19). Acompanhar cada pedido com data limite e escalar em 70 % do prazo.
4. Gratuito (art. 18): não cobrar pelas requisições.
5. Em correção ou eliminação, avisar todos os destinatários com quem o dado foi compartilhado (art. 18), incluindo operadores; guardar a prova.
6. Pedidos de exclusão em prontuário devem checar a retenção legal antes: os registros podem ter de ser mantidos pelo prazo de retenção (art. 16, I; a Lei 13.787/2018, art. 6, fixa 20 anos a partir do último registro para prontuários). Responder com o motivo legal e bloquear o uso além desse dever. A Resolução CFM 1.821/2007 (art. 7) fala em guarda permanente de registros arquivados eletronicamente, o que pode conflitar com o mínimo de 20 anos; o prazo de retenção que o produto aplica é **QUESTÃO EM ABERTO** para o advogado (ver `trilha-auditoria`).
7. Exportar em formato estruturado e legível por máquina (JSON ou CSV, mais PDF/HTML legível) para portabilidade e acesso.
8. O exercício de direitos de um paciente sobre o prontuário cabe à clínica (controladora); o fornecedor do SaaS, como operador, encaminha as requisições à clínica em até 2 dias úteis (padrão de projeto, não número legal) e fornece as ferramentas.

### Consentimento
1. Guardar cada consentimento como evento imutável: id do titular, finalidade, versão exata do texto, data/hora (UTC), canal, IP/user agent ou assinatura, e um evento de revogação quando retirado.
2. Nunca pré-marcar caixas, agrupar finalidades ou esconder consentimento dentro dos Termos de Uso; o consentimento é nulo se a informação foi enganosa ou pouco clara (art. 9).
3. Quando a finalidade mudar, informar o titular antes (art. 9) e pedir de novo se o consentimento era a base.

### Retenção e exclusão
1. Definir a retenção por linha do inventário como "prazo + gatilho + referência legal"; se a referência não está confirmada, marcar QUESTÃO EM ABERTO e não excluir.
2. O tratamento termina quando a finalidade é alcançada, o dado deixa de ser necessário, o consentimento é revogado ou a ANPD determina (art. 15); então eliminar, salvo se o art. 16 permitir guardar (dever legal, pesquisa com anonimização, transferência, uso exclusivo do controlador se anonimizado).
3. Preferir anonimização irreversível para analytics; dado pseudonimizado continua sendo dado pessoal.
4. Jobs de exclusão devem ser idempotentes, registrados na trilha de auditoria (sem o conteúdo excluído) e cobrir cópias derivadas: índices de busca, caches, exportações, backups (expiram por rotação; documentar).
5. Nunca executar expurgo em produção sem um relatório de simulação mostrado ao usuário e confirmação explícita.

### Transferências, fornecedores, papéis
1. Tratar qualquer armazenamento, acesso de suporte ou processamento fora do Brasil como transferência internacional (arts. 33-36); documentar o mecanismo: decisão de adequação, cláusulas-padrão contratuais, cláusulas específicas, normas corporativas globais ou consentimento específico.
2. Usar as cláusulas-padrão da ANPD sem alteração quando se apoiar nelas (Resolução CD/ANPD 19/2024); o prazo de adequação dos contratos existentes teria terminado em 23 de agosto de 2025 (fonte secundária, verificar).
3. Preferir regiões brasileiras para dados de saúde; se o fornecedor armazena fora, registrar no registro de fornecedores e na política de privacidade.
4. Operadores devem agir só conforme instruções documentadas do controlador (art. 39); colocar isso e os deveres de incidente num DPA (`documentos-legais`).
5. Manter registro das operações de tratamento (art. 37).

### Encarregado (DPO)
1. Designar o encarregado por ato escrito, datado e assinado, e publicar identidade e contato de forma destacada no site (Resolução CD/ANPD 18/2024, arts. 3, 8, 9).
2. Evitar conflito de interesses: o DPO não deve decidir finalidades e meios do tratamento em assuntos estratégicos (Res. 18/2024, arts. 18-21).
3. Agentes de pequeno porte podem ser dispensados de nomear, mas devem manter canal de contato (Res. CD/ANPD 2/2022, art. 11). Se um SaaS de clínica com dados de saúde se enquadra como pequeno porte é **QUESTÃO EM ABERTO**: dado sensível em larga escala é critério de alto risco (Res. 2/2022, art. 4). Padrão: nomear.

### RIPD
1. Elaborar o RIPD antes de lançar tratamento de alto risco; dado sensível de saúde em larga escala é critério de alto risco na Res. CD/ANPD 2/2022, art. 4. Conteúdo mínimo do art. 38: tipos de dados, metodologia de coleta e de segurança, análise de salvaguardas e mitigação de riscos; a página da ANPD recomenda também base legal por finalidade, riscos e aprovações.
2. Mantê-lo interno; enviar à ANPD só se solicitado; revisar quando tratamento, riscos ou orientações mudarem.

### Incidentes de segurança
1. Manter um registro de incidentes para todos, inclusive os não comunicados, por ao menos 5 anos (Resolução CD/ANPD 15/2024, art. 10).
2. Comunicar a ANPD e os titulares afetados em até 3 dias úteis após o controlador saber que o incidente afetou dados pessoais, quando puder acarretar risco ou dano relevante (arts. 4-6, 9); lei específica com outro prazo prevalece; agentes de pequeno porte têm prazo em dobro (art. 6, §8). Informações complementares podem seguir em até 20 dias úteis (art. 6, §3). Confirmar as regras vigentes em gov.br/anpd antes de cada uso.
3. Risco relevante exige efeito significativo sobre direitos mais ao menos um destes: dados sensíveis, de crianças/adolescentes/idosos, financeiros, de autenticação, protegidos por sigilo, ou larga escala (art. 5). Dado de saúde se enquadra.
4. A comunicação à ANPD traz os itens do art. 6, §2 (categorias de dados, número de titulares, medidas, riscos, motivos de atraso, mitigação, datas, contato do DPO, identificação de controlador/operador, descrição). A comunicação aos titulares usa linguagem simples e é direta quando possível, ou publicada por ao menos 3 meses (art. 9).
5. Operadores devem avisar o controlador sem demora; fixar meta contratual (padrão de projeto: 24 horas) porque o relógio do controlador é curto.
6. Nunca decidir sozinho que um incidente "não é relevante": DPO e advogado aprovam, e o raciocínio fica registrado.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Existe inventário de dados e está atual | Procurar `docs/privacy/` ou tabela; comparar com colunas do schema | high |
| 2 | Cada finalidade tem base legal (art. 7 / art. 11) | Linhas do inventário sem base | high |
| 3 | Dado de saúde não é tratado com consentimento embutido nos Termos | Ler fluxos de cadastro/consentimento | critical |
| 4 | Dado de saúde não é compartilhado com terceiros para ganho econômico | Grep em analytics, pixels de anúncio, exportações, integrações | critical |
| 5 | Registros de consentimento são imutáveis e versionados | Ver schema de `consent_records` e grants de update/delete | high |
| 6 | Revogar consentimento é possível e efetivo | Seguir o caminho da revogação até a interrupção do tratamento | high |
| 7 | Existe canal de DSR com verificação de identidade e prazos | Procurar endpoints, formulários, tabela de tickets, datas limite | high |
| 8 | Acesso/exportação devolve todos os dados, incluindo cópias derivadas | Exportar para um titular de teste e comparar com o inventário | medium |
| 9 | Exclusão trata exceções de retenção legal | Ler código de exclusão; checar regra do prontuário | high |
| 10 | Jobs de retenção existem e são registrados | Cron/fila, logs de job, capacidade de dry-run | medium |
| 11 | Sem PII em logs, URLs, rastreadores de erro, analytics | Grep em logs, config do Sentry, query strings | high |
| 12 | Homologação/testes sem dados reais de pacientes | Ver seeds e procedimentos de restore | high |
| 13 | Fornecedores e regiões listados; mecanismo de transferência documentado | Registro de fornecedores, regiões de infra | high |
| 14 | DPA/termos de operador com cada fornecedor que tem dados pessoais | Pasta de contratos ou registro | medium |
| 15 | Encarregado designado; contato publicado | Rodapé do site/página de privacidade | high |
| 16 | Existe RIPD para o tratamento de dados de saúde | `docs/privacy/ripd*` | high |
| 17 | Runbook de incidente tem o relógio de 3 dias úteis, responsáveis, modelos | Arquivo do runbook, registro de exercício | critical |
| 18 | Registro de incidentes mantido (5 anos) | Tabela/documento de incidentes | medium |
| 19 | Fluxo de dados de crianças revisado (idade, consentimento do responsável) | Fluxos de cadastro e de pacientes | high |
| 20 | Acesso a dados sensíveis é de menor privilégio e registrado | Papéis, checagens por linha, trilha de auditoria (handoff) | critical |
| 21 | Criptografia em trânsito e em repouso para dados de saúde | Config TLS, criptografia de banco/volume/backup | high |
| 22 | Privacidade por padrão em funcionalidades novas (existe etapa de revisão) | Template de PR, checklist de design cita privacidade | low |

## Plano: o que este departamento entrega
- **foundation:** tabela de papéis (controlador/operador), inventário v1, mapa de bases legais, tabela de retenção, designação do encarregado, registro de fornecedores, runbook de incidente, decisão sobre enquadramento como pequeno porte, tags de PII no schema, regra de nenhum PII em logs, escopo do RIPD.
- **mvp:** DSR com recebimento + exportação + correção + exclusão com checagem de retenção legal, registros de consentimento (marketing/finalidades opcionais), configurações de privacidade no app, RIPD v1 aprovado, mecanismos de transferência definidos, DPA assinado com fornecedores, publicação do contato do DPO.
- **growth:** jobs e relatórios de retenção automatizados, painel de DSR e alertas de SLA, revisão periódica do inventário (a cada 6 meses), exercício anual de incidente, revisão de privacidade no processo de entrega, reavaliação de fornecedores.

Questões em aberto para o advogado ou DPO: (a) se um SaaS de clínica conta como agente de pequeno porte; (b) retenção além do mínimo de 20 anos e a redação da CFM 1.821/2007; (c) base legal para dados de saúde de crianças; (d) aplicabilidade do ECA Digital; (e) se o fornecedor do SaaS é operador em todos os fluxos de dados de pacientes; (f) se a adequação de 12 meses às cláusulas-padrão da ANPD terminou em 23/08/2025.

Decisões que o usuário costuma ter de tomar: divisão controlador/operador por fluxo; DPO interno ou serviço externo; qual região brasileira hospedar; retenção padrão do prontuário além do mínimo legal; se haverá analytics sobre dados de saúde; como tratar menores. Dependências: `trilha-auditoria` (quem acessou o quê), `documentos-legais` (política, DPA), `seguranca` (controle de acesso, criptografia), `backup-recuperacao` (expiração de backup, regiões), `modelar-banco` (tags de PII, soft delete).

## Antipadrões
- "Consentimento para tudo" com uma única caixa; usar a base correta por finalidade e deixar consentimento para usos opcionais.
- Copiar modelo do GDPR; a LGPD tem bases, prazos e regulamentos da ANPD diferentes.
- Excluir prontuário a pedido sem checar retenção; checar o art. 16 e a Lei 13.787 primeiro e responder com o motivo.
- Enviar dados de pacientes a analytics ou pixels de anúncio; removê-los das áreas autenticadas.
- Tratar dado pseudonimizado como anônimo.
- Despejar produção em homologação para "testes realistas"; usar dados sintéticos.
- Nomear DPO sem autoridade ou com conflito de interesses (por exemplo, o CTO que decide as finalidades).

## Handoffs
- `trilha-auditoria`: eventos de acesso, alteração e exclusão de registros sensíveis; ações de DSR são registradas ali.
- `documentos-legais`: Política de Privacidade com o conteúdo do art. 9, DPA, aviso de cookies; esta skill fornece os fatos (finalidades, destinatários, retenção).
- `seguranca` / `auth`: controle de acesso, criptografia, política de sessão.
- `modelar-banco`: tags de PII, soft delete, colunas de retenção, particionamento por tenant.
- `backup-recuperacao` e `incidentes`: regiões, retenção de backup, plantão de incidentes.
- `diretor`: consolida o plano ou o relatório de revisão.

## Fontes
- [Lei 13.709/2018 (LGPD), texto compilado](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm) — arts. 5, 6, 7, 9, 11, 14, 15-16, 18-19, 33-36, 37-41, 46-49, 52.
- [Lei 13.787/2018](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/L13787.htm) — digitalização do prontuário e mínimo de 20 anos de guarda (art. 6).
- [Lei 15.211/2025 (ECA Digital)](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/Lei/L15211.htm) — escopo e data de vigência.
- [ANPD - Comunicação de Incidente de Segurança](https://www.gov.br/anpd/pt-br/canais_atendimento/agente-de-tratamento/comunicado-de-incidente-de-seguranca-cis) — 3 dias úteis, critérios, conteúdo.
- [Resolução CD/ANPD 15/2024 (texto via Normas Brasil, não é página oficial)](https://www.normasbrasil.com.br/norma/resolucao-15-2024_458235.html) — detalhes por artigo da comunicação de incidente; confirmar em gov.br/anpd.
- [ANPD - RIPD](https://www.gov.br/anpd/pt-br/canais_atendimento/agente-de-tratamento/relatorio-de-impacto-a-protecao-de-dados-pessoais-ripd) — quando o RIPD é esperado, conteúdo mínimo, critérios de alto risco.
- [Resolução CD/ANPD 2/2022](https://www.gov.br/anpd/pt-br/acesso-a-informacao/institucional/atos-normativos/regulamentacoes_anpd/resolucao-cd-anpd-no-2-de-27-de-janeiro-de-2022) — agentes de pequeno porte, critérios de alto risco, prazos em dobro.
- [Resolução CD/ANPD 18/2024 (encarregado), cópia hospedada pelo TJBA](https://www.tjba.jus.br/extrajudicial/wp-content/uploads/2024/08/RESOLUCAO-ANPD-No-18-Encarregado-de-Dados.pdf) — designação, publicação, conflitos; confirmar em gov.br/anpd.
- [ANPD - Transferência Internacional de Dados](https://www.gov.br/anpd/pt-br/assuntos/assuntos-internacionais/transferencia-internacional-de-dados/international-affairs) — Res. CD/ANPD 19/2024, cláusulas-padrão, adequação.
- [Mattos Filho - fim do prazo de adequação às cláusulas-padrão](https://www.mattosfilho.com.br/?p=115485) — fonte secundária para a data de 23/08/2025 (só o título foi visto na busca; verificar em gov.br/anpd).
- [Resolução CFM 1.821/2007](https://sistemas.cfm.org.br/normas/arquivos/resolucoes/BR/2007/1821_2007.pdf) — regras do CFM sobre guarda de prontuários, ver questões em aberto.

---

# Referência: inventário, registro de consentimento, DSR e incidentes (`references/inventory-and-dsr.md`)

Ler quando: for criar o inventário de dados, as tabelas de consentimento e DSR ou o runbook de incidentes. São modelos de engenharia; o conteúdo jurídico (bases, prazos) deve ser confirmado pelo advogado ou DPO.

## 1. Colunas do inventário de dados (RoPA)
| Coluna | Significado | Exemplo (clínica) |
| --- | --- | --- |
| id | id estável | INV-012 |
| category | quais dados | anotações clínicas do paciente (prontuário) |
| sensitivity | comum / sensível / criança | sensível (saúde) |
| subjects | de quem | pacientes |
| purpose | finalidade específica | guarda do registro de atendimento em saúde |
| legal_basis | item do art. 7 ou art. 11 | art. 11, II, tutela da saúde por profissional/serviço de saúde; obrigação legal (confirmar) |
| source | de onde vem | paciente, profissional |
| systems | onde fica | PostgreSQL `clinical_note`, object storage `attachments/` |
| recipients | quem recebe | profissionais assistentes; laboratório (a pedido do paciente) |
| transfer_abroad | sim/não e mecanismo | não (região sa-east-1) |
| retention | prazo + gatilho + ref. legal | 20 anos após o último registro (Lei 13.787/2018 art. 6) - QUESTÃO EM ABERTO sobre prazo maior |
| deletion_method | como | expurgo agendado após confirmação; backups expiram em 35 dias |
| owner | responsável | diretor da clínica / DPO |
| last_review | data | 2026-12-01 |

## 2. Tabelas sugeridas (PostgreSQL)
```sql
CREATE TABLE consent_records (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     uuid NOT NULL,
  subject_id    uuid NOT NULL,
  purpose       text NOT NULL,            -- ex.: 'marketing_email'
  text_version  text NOT NULL,            -- versão do documento exibido
  action        text NOT NULL CHECK (action IN ('granted','revoked')),
  occurred_at   timestamptz NOT NULL DEFAULT now(),
  channel       text NOT NULL,            -- web, app, papel
  evidence      jsonb NOT NULL DEFAULT '{}' -- ip, user agent, ref. da assinatura
);
-- somente inserção: sem grant de UPDATE/DELETE ao papel da aplicação
CREATE TABLE dsr_requests (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     uuid NOT NULL,
  subject_id    uuid,
  right         text NOT NULL,            -- confirmation, access, correction, deletion, portability, ...
  received_at   timestamptz NOT NULL DEFAULT now(),
  due_at        timestamptz NOT NULL,     -- received_at + 15 dias para declaração completa (art. 19)
  identity_verified_at timestamptz,
  status        text NOT NULL DEFAULT 'open',
  decision      text,                     -- fulfilled, partially, refused (com motivo legal)
  closed_at     timestamptz
);
```

## 3. Fluxo de DSR
1. O recebimento (formulário, e-mail, no app) cria uma linha em `dsr_requests` e confirma o recebimento.
2. Verificação de identidade; se falhar, pedir mais comprovação e anotar a pausa do relógio no registro.
3. Localizar os dados pelo inventário (coluna systems) e pelas tags de PII no schema.
4. Executar conforme o direito: exportar, corrigir, anonimizar/bloquear/eliminar, revogar consentimento, listar destinatários.
5. Aplicar exceções de retenção legal: registrar a exceção e sua referência legal.
6. Avisar destinatários e operadores sobre correções e eliminações; guardar prova.
7. Responder ao titular; encerrar; gravar evento de auditoria.
Metas: resposta simplificada imediata; declaração completa em até 15 dias (art. 19); alerta interno no dia 10.

## 4. Esqueleto do runbook de incidente
- T0: descoberta registrada (quem, quando, o quê). Iniciar o relógio de 3 dias úteis.
- Triagem em até 4 horas: dados pessoais afetados? categorias, número de titulares, dados sensíveis ou de crianças, criptografados ou não.
- Decidir com DPO e advogado: comunicação necessária? Registrar o raciocínio nos dois casos.
- Conter, preservar evidências, rotacionar segredos.
- Comunicar a ANPD pelo formulário eletrônico e os titulares; preparar os itens da Res. CD/ANPD 15/2024, arts. 6 e 9.
- Informações complementares em até 20 dias úteis, se necessário.
- Registrar o incidente (guardado por ao menos 5 anos); post-mortem.
