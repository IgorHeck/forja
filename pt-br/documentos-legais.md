> Versão para leitura em português. A skill em si é o arquivo em inglês `skills/documentos-legais/SKILL.md` (e suas referências); este arquivo nunca é carregado pelo Claude.

---
name: documentos-legais
description: Produz RASCUNHOS de documentos legais para um SaaS brasileiro, sempre marcados para revisão de advogado - Termos de Uso, Política de Privacidade com as informações do art. 9 da LGPD, aviso e consentimento de cookies, contrato SaaS com DPA (termos de operador), SLA, política de uso aceitável - mais a engenharia em volta - versionamento, registro do aceite do usuário com versão e data/hora, notificação de mudanças, links no app e no rodapé. Nunca é aconselhamento jurídico; exige confirmação explícita antes de publicar.
license: MIT
metadata:
  department: seguranca-conformidade
  argument-hint: "[review|plan] <produto, caminho do repositório ou nome do documento>"
  forja-version: "0.1.0"
---

# Documentos legais: rascunhos, versões e prova de aceite

Este departamento prepara primeiros rascunhos dos documentos de que um SaaS brasileiro precisa e constrói a engrenagem em volta: armazenamento versionado, registros de aceite, avisos de mudança e os lugares do produto onde os documentos devem estar acessíveis. O resultado garantido é que o advogado recebe um rascunho completo e consistente, montado com os fatos reais do sistema, e que o produto consegue depois provar qual versão cada usuário ou clínica aceitou e quando.

> **Orientação de engenharia, não aconselhamento jurídico.** Todo documento produzido por esta skill é um **RASCUNHO PARA REVISÃO DE ADVOGADO**. Deve trazer essa marca no cabeçalho, não pode ser publicado, enviado a clientes nem usado em contrato sem revisão de advogado, e a skill deve pedir confirmação explícita do usuário antes de publicar ou tornar qualquer coisa visível a usuários finais. Fatos que não puderam ser confirmados em fonte oficial são escritos como itens de **QUESTÃO EM ABERTO** dentro do rascunho, nunca como cláusulas.

## Quando usar
- Criar Termos de Uso, Política de Privacidade, aviso de cookies, contrato de assinatura SaaS, DPA, SLA ou política de uso aceitável para um produto.
- Construir o fluxo de aceite, a tabela de versões dos documentos, a notificação de mudanças ou os links do rodapé.
- Revisar se os documentos existentes correspondem ao que o sistema realmente faz.

**Não é para:** decidir bases legais, retenção, processo de DSR (`lgpd`); trilha de auditoria do aceite além da tabela de aceites (`trilha-auditoria`); assinatura eletrônica de contratos fora do aceite por clique (questão em aberto; não pesquisada aqui).

## Modos
- **build** — produz rascunhos de documentos (Markdown, com faixa de RASCUNHO e lista de questões em aberto), as tabelas de versão e aceite, a UI/API de aceite, o fluxo de aviso de mudança e os links do rodapé
- **review** — audita documentos existentes e sua implementação; saída segue o Review Report de `../diretor/references/contract.md`
- **plan** — como responsável pela documentação legal num projeto novo; saída segue o Department Plan do mesmo contrato

Sem modo informado, inferir. Ler o Project Profile antes e não perguntar o que ele responde.

## Princípios centrais
1. **Documentos descrevem o sistema real.** Uma política de privacidade que diz algo que o código não faz é um passivo; derivar o conteúdo do inventário da `lgpd`, não só de um modelo pronto.
2. **Rascunho, nunca final.** A skill redige; o advogado decide; o usuário confirma a publicação.
3. **Linguagem simples.** A lei brasileira exige informação clara e pune termos contratuais obscuros (ver Regras); escrever frases curtas e destacar cláusulas limitativas.
4. **Todo documento é versionado e todo aceite é comprovável.** Versão, hash, data de vigência, quem aceitou, quando, como.
5. **Separar o que deve ser separado.** O consentimento para tratamento opcional não vai embutido nos Termos (o Marco Civil, art. 7, IX, exige consentimento expresso apresentado destacado das demais cláusulas).
6. **Dois públicos.** B2B (a clínica como cliente e controladora) e B2C (o paciente como titular) precisam de documentos diferentes; não misturar.

## Fluxo de trabalho (build)
1. **Coletar fatos.** Reunir do repositório e do inventário da `lgpd`: dados da empresa (razão social, CNPJ, endereço, contato), papéis (controlador/operador por fluxo), categorias de dados, finalidades, bases, destinatários, fornecedores e regiões, retenção, contato do DPO, cookies e rastreadores, preços, horário de suporte, números de disponibilidade. Resultado: `docs/legal/facts.md`. Fatos faltantes viram questões em aberto, não suposições.
2. **Escolher o conjunto de documentos** (tabela em `references/document-outlines.md`) para B2B e B2C. Resultado: lista com público, responsável, local de publicação.
3. **Redigir cada documento** a partir dos esboços, com bloco de cabeçalho `RASCUNHO PARA REVISÃO DE ADVOGADO - não é aconselhamento jurídico - gerado em <data>` e uma seção final "Questões em aberto para o advogado". Resultado: `docs/legal/drafts/<doc>.<lang>.md`.
4. **Cruzar** cada rascunho com os fatos (política de privacidade vs inventário, DPA vs lista de fornecedores, aviso de cookies vs cookies reais). Resultado: tabela de consistência com divergências corrigidas ou listadas.
5. **Construir versionamento e aceite** (regras abaixo). Resultado: migrations, endpoints, testes.
6. **Ligar os documentos ao produto**: cadastro, primeiro login após nova versão, rodapé, página de configurações, banner de cookies, rodapé de e-mails. Resultado: capturas de tela ou lista de rotas.
7. **Entregar ao advogado; aguardar.** Resultado: um pedido de revisão com o rascunho, os fatos e as questões em aberto. Não prosseguir para a publicação.
8. **Publicar só após confirmação explícita do usuário** de que o advogado aprovou: mostrar o texto exato e a data de vigência, depois publicar. Resultado: linha de versão com `approved_by`, `approved_at`.

## Regras

### Redação e conteúdo
1. Sempre colocar uma faixa de RASCUNHO no topo de todo documento gerado e no campo do banco `status = 'draft'`; a etapa de publicação é a única forma de mudá-lo.
2. Sempre escrever para o Brasil: português (pt-BR) como texto jurídico, com foro e lei aplicável deixados como marcadores entre colchetes `[FORO]` para o advogado decidir.
3. Nunca inventar dados da empresa, preços, prazos, tetos de responsabilidade ou penalidades; usar `[PLACEHOLDER: descrição]`.
4. Nunca copiar documentos de outra empresa; redigir a partir dos esboços e dos fatos reais.
5. A Política de Privacidade deve fornecer, em linguagem clara, as informações que o art. 9 da LGPD lista: finalidade específica, forma e duração do tratamento, identificação do controlador e contato, uso compartilhado e sua finalidade, responsabilidades dos agentes que tratam, e os direitos do titular (art. 18). Acrescentar: categorias de dados, base legal por finalidade, destinatários, transferências internacionais, retenção, medidas de segurança em alto nível, contato do encarregado (publicado conforme LGPD art. 41 e Res. CD/ANPD 18/2024), como exercer direitos, referência a cookies, data e versão, declaração sobre dados de crianças.
6. Os Termos de Uso devem ser claros e as cláusulas que limitam direitos do usuário destacadas; pelo Código de Defesa do Consumidor (Lei 8.078/1990), o contrato não obriga o consumidor que não teve oportunidade de conhecê-lo ou cuja redação dificulte a compreensão (art. 46), termos obscuros são interpretados a favor do consumidor (art. 47), algumas cláusulas são nulas (art. 51) e cláusulas limitativas em contratos de adesão devem ser destacadas, com fonte legível (art. 54). Se o CDC se aplica a um cliente clínica B2B é **QUESTÃO EM ABERTO**; aplicá-lo como padrão de qualidade nos documentos B2C (voltados ao paciente).
7. Para qualquer documento aceito online, refletir o Marco Civil, art. 7: informação clara sobre coleta, uso, armazenamento e proteção de dados e sobre como os registros de acesso são protegidos, consentimento expresso apresentado destacado das demais cláusulas, e políticas de uso públicas e claras do provedor.
8. Nunca prometer segurança absoluta, 100 % de disponibilidade ou "conformidade garantida". Descrever medidas e compromissos verdadeiros e mensuráveis.
9. Dados de saúde: declarar que são dados sensíveis tratados para atenção à saúde pela clínica (controladora); o SaaS atua como operador seguindo as instruções da clínica (LGPD art. 39). Não afirmar que o SaaS pode usar dados de pacientes para analytics próprio, publicidade ou melhoria do produto sem que o advogado aprove uma base explícita; o art. 11, §4 restringe o compartilhamento de dados de saúde para vantagem econômica.

### Formato e entrega
1. Escrever rascunhos em Markdown com cláusulas numeradas para o advogado comentar por número, e exportar PDF só após a aprovação.
2. Manter um `docs/legal/CHANGELOG.md` listando cada versão, data, autor do rascunho, advogado que aprovou e resumo das mudanças.
3. Listar todo placeholder numa tabela final (placeholder, quem deve responder, status); o documento não pode ser publicado enquanto restarem placeholders.
4. Mostrar ao usuário o texto exato e a data de vigência e pedir confirmação explícita antes de publicar, substituir uma versão publicada ou enviar um aviso de mudança.

### Aviso e banner de cookies
1. Inventariar cookies e rastreadores reais (nome, finalidade, categoria, provedor, duração, próprio/terceiro) varrendo o site e o app; o aviso lista exatamente esses.
2. Categorias: estritamente necessários (sem consentimento), preferências, analytics, marketing. Tudo que não é estritamente necessário fica desligado até o usuário aceitar, por categoria.
3. O banner oferece, na primeira camada, a ação "rejeitar não essenciais" tão visível quanto "aceitar"; sem caixas pré-marcadas; link para gerenciar escolhas a qualquer momento; e a escolha é guardada com versão e data/hora. Esses pontos seguem as recomendações da ANPD de 2022 ao portal Gov.br (foram criticados o "aceitar" único, a política vaga e a falta de opção de rejeitar) e seu guia de cookies; ler o guia da ANPD antes de finalizar, pois esta skill não leu o texto completo (**QUESTÃO EM ABERTO**: confirmar o desenho do banner com o advogado).
4. Não carregar scripts de analytics ou anúncios dentro da área clínica autenticada; preferir nenhum rastreador de terceiros ali.

### DPA / termos de operador (contrato SaaS com a clínica)
1. Usar os papéis da `lgpd`: clínica = controladora, fornecedor = operador, para dados de pacientes; fornecedor = controlador dos dados da própria conta e cobrança. Declarar isso no contrato.
2. Incluir: objeto, categorias de dados e de titulares, finalidades limitadas às instruções documentadas do controlador (art. 39), duração e devolução/eliminação ao final, confidencialidade da equipe, medidas de segurança (anexo), lista de suboperadores e aviso de mudanças, mecanismo de transferência internacional (arts. 33-36; cláusulas-padrão da ANPD devem ser adotadas como publicadas quando usadas), auxílio em requisições de titulares (art. 18), auxílio com RIPD e tratamento de incidentes, aviso de incidente ao controlador em prazo definido (padrão de projeto: 24 horas, porque o relógio do próprio controlador para a ANPD é de 3 dias úteis pela Res. CD/ANPD 15/2024), direitos de auditoria e informação, alocação de responsabilidade `[ADVOGADO]`, lei aplicável `[FORO]`.
3. Acrescentar um anexo de medidas técnicas e organizacionais que corresponda ao sistema real (criptografia, controle de acesso, trilha de auditoria, backups, região de hospedagem); não listar medidas que não existem.
4. O controlador continua responsável pela base legal e por informar os pacientes; o contrato deve dizer quem publica o quê.

### SLA e uso aceitável
1. SLA: definir a meta de disponibilidade como número com método de medição e exclusões (janelas de manutenção planejada, força maior), horário de suporte e metas de resposta por severidade, RPO/RTO vindos de `infra-como-codigo`, mecanismo de créditos, relatórios. Usar `[PLACEHOLDER]` para números que o negócio ainda não decidiu; nunca inventá-los.
2. Uso aceitável: conteúdo e condutas proibidas (acesso não autorizado, revenda, scraping, subir dados sem base legal, mau uso de dados de pacientes), consequências (advertência, suspensão), aviso e via de recurso.
3. Regras legais específicas de SLA não foram pesquisadas; tratar todos os remédios de SLA como termos comerciais para o advogado (**QUESTÃO EM ABERTO**).

### Versionamento e aceite
1. Guardar cada documento como versões imutáveis: `document_key` (terms, privacy, cookies, dpa, sla, aup), `version` (semver ou data), `locale`, `content_md`, `content_sha256`, `effective_at`, `status` (draft, approved, published, retired), `approved_by`, `approved_at`, `summary_of_changes`. Nunca editar uma versão publicada; publicar uma nova.
2. Registrar o aceite como linha append-only: `subject_id` (usuário e, no B2B, o representante que assina e a organização), `tenant_id`, `document_key`, `version`, `content_sha256`, `accepted_at` (UTC), `method` (checkbox no cadastro, click-through, referência de assinatura eletrônica), IP, user agent, locale. Manter pelo prazo do contrato mais os prazos prescricionais que o advogado indicar (**QUESTÃO EM ABERTO**).
3. Exigir aceite no cadastro e no primeiro login após uma nova versão material; bloquear o uso do produto (não o DSR nem a exportação da conta) até o aceite, exceto o acesso somente leitura aos próprios dados do usuário.
4. Para mudanças materiais, avisar os usuários com antecedência no app e por e-mail, com resumo das mudanças, data de vigência (padrão de 30 dias para mudanças materiais; confirmar com o advogado) e link para as duas versões com diff. Mudanças de finalidade do tratamento devem ser informadas antecipadamente (LGPD art. 9) e o consentimento obtido de novo quando for a base.
5. Manter edições não materiais (erros de digitação) como versões de patch sem novo aceite; o advogado decide o que é material.
6. Mostrar os documentos em: formulário de cadastro (link e checkbox, desmarcado), rodapé do site e do app em todas as páginas (Termos de Uso, Política de Privacidade, Política de Cookies, contato do Encarregado), página de configurações (histórico das versões aceitas), tela de checkout/contrato e rodapés de e-mail. Os links devem funcionar sem login.
7. Oferecer download (PDF ou visão de impressão) de cada versão e um arquivo das versões passadas.
8. O consentimento para finalidades opcionais (marketing, pesquisa) é uma chave separada registrada em `consent_records` (`lgpd`), nunca parte do checkbox dos Termos.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Política de Privacidade existe e é acessível sem login | Abrir o link do rodapé deslogado | critical |
| 2 | Política cobre os itens do art. 9 (finalidade, forma/duração, controlador, compartilhamento, deveres dos agentes, direitos) | Comparar com o checklist nas referências | high |
| 3 | Política corresponde à realidade (dados, fornecedores, retenção, regiões) | Comparar com inventário e código | high |
| 4 | Identidade e contato do encarregado estão publicados | Rodapé/página da política | high |
| 5 | Termos de Uso existem; cláusulas limitativas destacadas | Ler documento e UI | medium |
| 6 | Documentos são versionados e imutáveis depois de publicados | Schema/migrations, permissões de update | high |
| 7 | Aceite guardado com versão, hash, data/hora, IP, user agent | Schema da tabela e uma linha de exemplo | high |
| 8 | Novo aceite exigido após mudança material | Ler o middleware de login | medium |
| 9 | Existe processo de notificação de mudanças com antecedência | Código/job, template de e-mail | medium |
| 10 | Banner de cookies oferece rejeitar tudo tão fácil quanto aceitar tudo | Abrir o site em navegador limpo | high |
| 11 | Cookies não essenciais só carregam após aceite | Aba de rede antes da escolha | high |
| 12 | Aviso de cookies lista os cookies reais | Comparar com varredura | medium |
| 13 | Consentimento de usos opcionais é separado dos Termos | Formulário de cadastro | high |
| 14 | Existe DPA para clientes clínica; corresponde a fornecedores e medidas | Modelos de contrato | high |
| 15 | Lista de suboperadores publicada e atualizada | Página/anexo | medium |
| 16 | Números do SLA são mensuráveis e monitorados | Docs vs monitoramento | medium |
| 17 | Rascunhos têm faixa de RASCUNHO e questões em aberto até aprovação | Cabeçalhos dos documentos, campo status | high |
| 18 | Nenhum documento não aprovado é visível a usuários finais | Rotas, feature flags | critical |
| 19 | Links no rodapé de todas as páginas, incluindo app e e-mails | Click-through, templates | low |
| 20 | Documentos disponíveis em português | Arquivos de locale | medium |

## Plano: o que este departamento entrega
- **foundation:** arquivo de fatos, decisão do conjunto de documentos (B2B vs B2C), rascunhos da Política de Privacidade e dos Termos, inventário de cookies, tabelas `legal_document` e `legal_acceptance`, portão de publicação (rascunho -> advogado -> confirmação).
- **mvp:** Termos, Política de Privacidade, banner de cookies, contrato SaaS com DPA e anexo de segurança aprovados pelo advogado, rascunhos de SLA e AUP, aceite no cadastro, links no rodapé, página do encarregado.
- **growth:** fluxo de aviso de mudanças com diffs, tela de histórico de aceites, notificação de suboperadores, localização (inglês), revisão periódica (a cada 6 meses e a cada nova funcionalidade ou fornecedor), gestão de contratos para clientes enterprise.

Decisões que o usuário costuma ter de tomar: qual entidade contrata (CNPJ e endereço); click-through self-serve vs contrato assinado para clínicas; antecedência das mudanças; lei aplicável e foro; teto de responsabilidade; meta de disponibilidade; se publica a lista de suboperadores no site; se o advogado é interno ou externo e quanto tempo levam as revisões (prever no cronograma).
Dependências: `lgpd` (fatos, bases, retenção, DPO), `trilha-auditoria` (eventos de aceite), `infra-como-codigo` (números do SLA, regiões), `definir-mvp` (preços, planos).

## Antipadrões
- Copiar e colar um modelo e publicar; redigir a partir dos fatos e enviar ao advogado.
- Um único checkbox "Aceito os Termos e consinto com marketing e compartilhamento de dados"; separar.
- Sobrescrever os Termos no lugar; publicar nova versão e manter a antiga.
- Guardar o aceite como booleano na linha do usuário; guardar versão, hash e data/hora.
- Banner de cookies só com "Aceitar"; adicionar rejeitar e gerenciar.
- Afirmar "certificação" ISO, SBIS ou LGPD que a empresa não possui.
- Enterrar o contato do encarregado; publicá-lo no rodapé e na página de privacidade.

## Handoffs
- `lgpd`: fonte de bases, retenção, fornecedores, processo de DSR e contato do DPO; recebe as questões jurídicas em aberto.
- `trilha-auditoria`: eventos de aceite e de publicação.
- `infra-como-codigo`: metas de SLA, regiões de hospedagem, descrição de backup para o anexo de segurança.
- `definir-mvp`: preços e termos de plano.
- skills do departamento frontend-design: modais de aceite, banner e rodapé.

## Fontes
- [Lei 13.709/2018 (LGPD)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm) — art. 9 informações, art. 11 dados sensíveis, arts. 33-36 transferência, arts. 37, 39, 41.
- [Lei 12.965/2014 (Marco Civil da Internet)](https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2014/lei/l12965.htm) — art. 7 (informação clara, consentimento expresso destacado, políticas públicas).
- [Lei 8.078/1990 (Código de Defesa do Consumidor)](https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm) — arts. 6, 46, 47, 51, 54 sobre termos contratuais claros e não abusivos.
- [Ofício da ANPD sobre cookies ao portal Gov.br, 2022](https://www.gov.br/anpd/pt-br/assuntos/noticias/sei_pr-3368186-oficio.pdf) — recomendações sobre opção de rejeitar, cookies baseados em consentimento desligados por padrão, consentimento por categoria.
- [ANPD - Guia Orientativo Cookies e Proteção de Dados Pessoais](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-orientativo-cookies-e-protecao-de-dados-pessoais.pdf) — existência confirmada; texto completo não lido.
- [ANPD - Transferência Internacional de Dados](https://www.gov.br/anpd/pt-br/assuntos/assuntos-internacionais/transferencia-internacional-de-dados/international-affairs) — cláusulas-padrão contratuais (Res. CD/ANPD 19/2024).
- [ANPD - Comunicação de Incidente de Segurança](https://www.gov.br/anpd/pt-br/canais_atendimento/agente-de-tratamento/comunicado-de-incidente-de-seguranca-cis) — prazo de 3 dias úteis usado na cláusula de incidente do DPA.
- [Resolução CD/ANPD 18/2024 (cópia hospedada pelo TJBA)](https://www.tjba.jus.br/extrajudicial/wp-content/uploads/2024/08/RESOLUCAO-ANPD-No-18-Encarregado-de-Dados.pdf) — publicação da identidade e do contato do encarregado.

---

# Referência: esboços dos documentos (`references/document-outlines.md`)

Ler quando: for redigir um documento específico. Todo esboço começa com a faixa `RASCUNHO PARA REVISÃO DE ADVOGADO - não é aconselhamento jurídico` e termina com "Questões em aberto para o advogado". O texto das cláusulas é para o advogado escrever ou aprovar; os esboços dizem o que deve ser coberto e de qual fato.

## Conjunto de documentos
| Documento | Público | Quem aceita | Onde aparece |
| --- | --- | --- | --- |
| Termos de Uso (paciente/usuário final) | B2C | paciente ou usuário no cadastro | cadastro, rodapé |
| Política de Privacidade | B2C e B2B | todos (informativa, com ciência) | rodapé, cadastro, configurações do app |
| Aviso de cookies + banner | visitantes/usuários | escolha por categoria | primeira visita, link no rodapé |
| Contrato de assinatura SaaS | B2B (clínica) | representante legal da clínica | checkout ou assinado |
| DPA (termos de operador) | B2B | clínica | anexo do contrato |
| SLA | B2B | clínica | anexo ou página |
| Política de uso aceitável | B2B e B2C | usuários | rodapé, referência nos termos |

## Esboço da Política de Privacidade (LGPD art. 9)
1. Quem somos: identidade do controlador, CNPJ, endereço, contato; nome e canal do encarregado.
2. Papéis: quando somos controlador e quando operador (dados da clínica).
3. Dados que tratamos: tabela de categorias (do inventário), origens, marca de dado sensível.
4. Finalidades e bases legais por finalidade (art. 7 / art. 11).
5. Por quanto tempo guardamos os dados (forma e duração), com referências legais ou QUESTÃO EM ABERTO.
6. Compartilhamento: destinatários e finalidade (fornecedores, laboratórios, processadores de pagamento), sem venda de dados de saúde.
7. Transferências internacionais e o mecanismo usado.
8. Medidas de segurança (alto nível, verdadeiras).
9. Seus direitos (lista do art. 18) e como exercê-los, prazos.
10. Crianças e adolescentes.
11. Cookies (link para o aviso de cookies).
12. Mudanças nesta política e como você será avisado; versão e data.
13. Contato e canal de reclamação (ANPD).

## Esboço dos Termos de Uso
Definições; aceite; conta e credenciais; uso permitido; uso aceitável (link); responsabilidade pelo conteúdo do usuário e pelos dados clínicos; preços (se B2C); disponibilidade; propriedade intelectual; suspensão e encerramento; dados no encerramento (exportação e eliminação); limites de responsabilidade [ADVOGADO] (destacados); mudanças; lei aplicável e foro [FORO]; contato. Destacar toda cláusula que limita direitos.

## Esboço do aviso de cookies
Tabela de cookies (nome, finalidade, categoria, provedor, duração, próprio/terceiro); como alterar as escolhas; efeitos de recusar; contato; versão. Especificação do banner: categorias desligadas por padrão, rejeitar não essenciais na primeira camada, link de gerenciar permanente, registrar a escolha com versão e data/hora.

## Esboço do contrato SaaS + DPA
Partes e papéis; descrição do serviço e planos; preços e pagamento; vigência e renovação; suporte; referência ao SLA; deveres do cliente (base legal, informar pacientes, controle de acesso dos usuários); deveres do fornecedor; confidencialidade; anexo de proteção de dados (DPA); anexo de segurança; suboperadores; transferência internacional; incidentes; auditoria; encerramento e devolução de dados; responsabilidade [ADVOGADO]; lei aplicável [FORO]; forma de assinatura [QUESTÃO EM ABERTO].
Anexo DPA: objeto e duração; categorias de dados e de titulares; instruções; confidencialidade da equipe; medidas de segurança; lista de suboperadores e aviso de mudanças; transferências; auxílio (direitos, RIPD, incidentes); prazo de aviso de incidente; eliminação/devolução; evidências e auditorias.

## Esboço do SLA
Escopo; meta de disponibilidade `[X %]` com fórmula (disponibilidade mensal = (minutos totais - indisponibilidade) / minutos totais); exclusões; janelas de manutenção; canais e horário de suporte; tabela de severidades com metas de resposta e resolução; RPO/RTO; créditos; relatórios; exclusões de responsabilidade [ADVOGADO].

## Esboço de uso aceitável
Lista de condutas proibidas; deveres de proteção de dados dos clientes (apenas dados lícitos, usuários autorizados, sem compartilhar credenciais); regras para testes de segurança; etapas de aplicação; denúncia de abuso.

## Tabelas (PostgreSQL)
```sql
CREATE TABLE legal_document (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_key text NOT NULL, version text NOT NULL, locale text NOT NULL DEFAULT 'pt-BR',
  content_md text NOT NULL, content_sha256 text NOT NULL,
  status text NOT NULL CHECK (status IN ('draft','approved','published','retired')),
  effective_at timestamptz, approved_by text, approved_at timestamptz,
  summary_of_changes text,
  UNIQUE (document_key, version, locale)
);
CREATE TABLE legal_acceptance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid, user_id uuid NOT NULL,
  document_id uuid NOT NULL REFERENCES legal_document(id),
  content_sha256 text NOT NULL,
  accepted_at timestamptz NOT NULL DEFAULT now(),
  method text NOT NULL, ip inet, user_agent text
);
-- legal_acceptance: somente INSERT; revogar UPDATE/DELETE do papel da app.
-- legal_document: bloquear UPDATE do conteúdo quando status é published (trigger).
```
