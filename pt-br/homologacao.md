> Versão para leitura humana. A skill em si é o arquivo em inglês `skills/homologacao/SKILL.md` (mais `references/uat-templates.md`); este arquivo nunca é carregado pelo Claude.

---
name: homologacao
description: Planeja e conduz o teste de aceitação do usuário (UAT, "homologação") com o cliente antes de uma versão: critérios de aceite rastreados aos requisitos, roteiros de UAT em linguagem de negócio, ambiente de homologação espelhando a produção, contas e dados de teste, coleta de evidências, triagem de defeitos (impeditivo vs pode subir), escopo de regressão, checklist da reunião go/no-go e termo de aceite formal. Use ao preparar rodada de aceite do cliente, escrever critérios de aceite ou roteiros de UAT, decidir se libera a versão ou auditar como o aceite é feito. Não é para: desenho de testes automatizados, geração de dados de teste (dados-teste), deploy e rollback (infra-operacao).
license: MIT
metadata:
  department: qualidade
  argument-hint: "[review|plan] <release | system | customer>"
  forja-version: "0.1.0"
---

# Aceite do Cliente (Homologação)

Este departamento é dono da última barreira antes de uma versão chegar ao cliente: provar, junto com quem vai usar o sistema, que ele faz o que foi combinado. Resultado garantido: todo requisito tem um critério testável, o cliente executa roteiros em linguagem de negócio num ambiente que espelha a produção, todo defeito é triado por uma regra clara, e a decisão de entrar em produção fica registrada e assinada por quem tem autoridade.

## Quando usar
- Preparar uma rodada de UAT / homologação de uma versão, módulo ou implantação inteira.
- Escrever critérios de aceite, roteiros de UAT, plano de testes ou modelo de termo de aceite.
- Conduzir a reunião go/no-go e decidir o que é impeditivo.
- Auditar por que o aceite falha tarde ou por que clientes rejeitam entregas.

**Não é para:** automação de testes unitários/integração/e2e (skills de teste deste departamento); criação do conjunto de dados de teste (`dados-teste`); deploy, rollback e mecânica de release (`containers-ambientes`, `backup-recuperacao`); redação contratual e cláusulas jurídicas (revisão jurídica humana).

## Modos
- **build** — produz o pacote de aceite: matriz de critérios, roteiros de UAT, checklist do ambiente, regras de triagem de defeitos, checklist go/no-go e modelo de termo de aceite.
- **review** — audita como o aceite é feito num projeto existente; a saída segue o Review Report de `../diretor/references/contract.md`
- **plan** — como chefe de aceite de um projeto novo; a saída segue o Department Plan do mesmo contrato

## Princípios centrais
1. **Aceite é uma decisão, não uma fase.** Termina com um sim/não registrado, por uma pessoa nomeada, contra critérios acordados antes.
2. **Critérios vêm antes do código.** Escritos em linguagem de negócio pelo cliente (ou com ele), cada um rastreado a um requisito; critério vago gera disputa tardia.
3. **Quem executa é o cliente.** Desenvolvedores preparam e apoiam; usuários de negócio executam, pois sabem como é o "correto".
4. **Espelhe a produção, proteja as pessoas.** O ambiente se comporta como produção, mas não guarda dado pessoal real desprotegido.
5. **Triagem por regra combinada.** A severidade é definida antes do teste começar, para a reunião go/no-go tratar de fatos, não de negociação.
6. **Evidência vale mais que memória.** Cada roteiro executado deixa resultado, data, nome do testador e captura de tela ou gravação.

## Fluxo (build)
1. Leia o Project Profile e a lista de contrato/requisitos. Identifique o patrocinador (quem assina), os testadores de negócio, o escopo da versão e a data prevista de entrada em produção.
2. Monte a **matriz de rastreabilidade**: ID do requisito, critério de aceite, ID do roteiro de UAT, situação. Todo requisito tem ao menos um critério; todo critério, ao menos um roteiro; sinalize órfãos nos dois sentidos.
3. Defina **critérios de entrada** (build implantado, smoke tests verdes, dados carregados, contas prontas, treinamento feito) e **critérios de saída** (todos os roteiros obrigatórios aprovados, nenhum impeditivo aberto, limite de aprovação acordado para o restante).
4. Escreva os **roteiros de UAT** a partir de `references/uat-templates.md`, como jornadas de usuário no vocabulário do cliente, com dados, passos, resultado esperado e campo aprovado/reprovado.
5. Prepare **ambiente e dados**: homologação espelhando a produção (mesmas versões, formato de configuração, integrações em modo sandbox), contas de teste nomeadas por perfil, conjunto de dados vindo de `dados-teste`.
6. Faça um **kickoff** com os testadores: escopo, cronograma, como registrar defeitos, como registrar evidências, a quem chamar.
7. Execute a **janela de UAT** (típico: 3 a 10 dias úteis por versão; mais para a primeira entrada em produção). Faça a triagem diária dos defeitos com a regra de "Triagem de defeitos".
8. Corrija, reimplante em homologação, **reteste** os roteiros reprovados e rode o **escopo de regressão** acordado.
9. Realize a **reunião go/no-go** com o checklist abaixo; registre a decisão.
10. Produza o **termo de aceite** (assinado pelo patrocinador ou delegado) e arquive as evidências junto com a versão. Confirme com o usuário antes de enviar qualquer coisa ao cliente ou de marcar um aceite como concedido.

## Regras

### Critérios de aceite
1. Escreva cada critério como um resultado observável: "Dado um paciente com fatura em aberto, quando o caixa registra o pagamento, então a fatura aparece como paga e um recibo pode ser impresso." Um comportamento por critério.
2. Rastreie cada critério a um ID de requisito (cláusula do contrato, item do termo de referência, história de usuário). Critério órfão é aumento de escopo; requisito órfão é promessa não testada.
3. Combine os critérios com o cliente antes de terminar o desenvolvimento da funcionalidade e registre a versão/data do acordo. Mudanças posteriores seguem o controle de mudanças, não a rodada de testes.
4. Inclua critérios não funcionais que o cliente valoriza e consegue verificar: tempo de resposta nas telas reais, impressão e layout de relatórios, acesso por perfil, noções básicas de acessibilidade, precisão da importação de dados.
5. Inclua os critérios regulatórios ou legais aplicáveis (por exemplo, formatos oficiais de relatório, campos obrigatórios, trilha de auditoria); diga de qual norma vem cada um e marque os desconhecidos como perguntas em aberto.
6. Use só linguagem de negócio: sem nomes de tabelas, endpoints ou stack traces em critérios e roteiros.

### Roteiros de UAT
1. Escreva roteiros como jornadas de negócio ponta a ponta (por exemplo "cadastrar um cidadão, solicitar um serviço, aprovar, emitir a certidão"), não cliques campo a campo.
2. Cada roteiro tem: ID, título, requisito e critérios vinculados, perfil, pré-condições e dados, passos, resultado esperado por passo, evidência exigida, resultado (aprovado / reprovado / bloqueado), testador, data, ID do defeito.
3. Cubra o caminho feliz, as principais alternativas (cancelar, corrigir, estornar), permissões (o que cada perfil pode e não pode fazer) e 2 a 3 casos de erro por jornada.
4. Inclua os cenários pesados em dados que o cliente teme: fechamento do mês, importação em lote, relatórios longos, usuários simultâneos das unidades reais.
5. Mantenha cada roteiro executável em menos de 30 minutos; divida jornadas maiores.
6. Numere os passos para o relatório de defeito poder apontar "roteiro 14, passo 6".

### Ambiente (homologação)
1. Espelhe a produção: mesma versão da aplicação, mesmas chaves de configuração e feature flags, mesmo motor e versão maior do banco, mesmas integrações em modo sandbox ou stub, volume de dados parecido para os cenários pesados. Liste toda diferença conhecida no checklist do ambiente.
2. Implante em homologação pelo mesmo pipeline da produção; nunca faça correção manual no ambiente.
3. Sem dado pessoal real, a menos que anonimizado ou autorizado pela política de dados do projeto (LGPD); veja `dados-teste`. Dados de saúde, tributários e de cidadãos são o risco padrão.
4. Bloqueie efeitos externos: e-mails, SMS, pagamentos, documentos fiscais e chamadas a serviços governamentais vão para sandboxes ou para uma caixa de captura; exiba a faixa "HOMOLOGAÇÃO" na interface para ninguém confundir com produção.
5. Crie contas de teste nomeadas por perfil (administrador, operador, aprovador, auditor, somente leitura) com senhas descartáveis entregues por canal seguro; remova ou redefina após o aceite.
6. Congele o build durante a janela de UAT: só correções de defeitos combinadas são implantadas, cada uma com tag de versão e nota de release, para os testadores saberem o que mudou.
7. Faça backup e consiga restaurar o conjunto de dados da homologação ao estado inicial com um comando, para os roteiros poderem ser repetidos.

### Evidências
1. Capture uma tela ou uma gravação curta do passo decisivo de cada roteiro (o resultado esperado) e de toda falha.
2. Nomeie os arquivos `<release>/<id-do-roteiro>/<passo>-<aprovado|reprovado>-<data>.png`; guarde junto da planilha de execução, não em mensagens de chat.
3. Oculte dados pessoais nas evidências quando saírem do ambiente.
4. Registre versão do build, URL do ambiente, testador e horário em cada roteiro executado.
5. Guarde as evidências pelo prazo de retenção do contrato; se não houver, pergunte e registre a resposta (pergunta em aberto).

### Triagem de defeitos
1. Combine as definições de severidade antes da rodada:
   - **Impeditivo (blocker)** — uma jornada obrigatória não se completa, há perda ou erro de dados, uma obrigação legal não é atendida ou há problema de segurança. A versão não sobe.
   - **Maior (major)** — a jornada só funciona com um contorno que o cliente aceita por escrito, com correção datada. A versão pode subir por decisão explícita.
   - **Menor (minor)** — cosmético ou de baixo impacto; sobe e é agendado.
   - **Melhoria (enhancement)** — pedido novo, não defeito; vai para o backlog e o controle de mudanças.
2. Distinga defeito (o sistema difere do critério acordado) de solicitação de mudança (o próprio critério muda). Só defeitos bloqueiam o aceite.
3. Faça a triagem diária com um desenvolvedor e um representante do negócio; cada defeito recebe severidade, responsável, build-alvo e situação.
4. Toda correção é retestada por quem achou o defeito; fechar sem reteste não é permitido.
5. Qualquer correção de impeditivo dispara o escopo de regressão abaixo.
6. Limite de aprovação para o restante: combine números antes (por exemplo "zero impeditivos, zero maiores sem contorno, no máximo N menores com plano datado").

### Escopo de regressão
1. Defina por risco: todas as jornadas obrigatórias tocadas pelas correções, mais os componentes compartilhados que usam (login, permissões, relatórios, integrações), mais os fluxos de dinheiro/legais.
2. Rode a suíte automatizada no build final e anexe o resultado; adicione um roteiro manual de fumaça das 5 principais jornadas.
3. Depois do último deploy em homologação, repita os roteiros críticos exatamente nesse build; aprovação em build anterior não é aceite do build final.

### Reunião go/no-go
1. Convide quem decide: patrocinador (assina), líder de negócio, líder técnico, suporte/operação e o gerente de projeto do fornecedor. Fixe a pauta em 45 minutos.
2. Leve fatos: situação da matriz de critérios, taxa de aprovação por jornada, defeitos abertos por severidade com contornos, resultado da regressão, diferenças de ambiente, situação da migração de dados, plano de rollback, plano de suporte.
3. Decida entre: **go**, **go com condições** (liste cada condição, responsável, prazo) ou **no-go** (liste o que deve mudar e a nova data).
4. Registre a decisão, os presentes, as condições e a data no termo de aceite antes de sair da reunião.

### Termo de aceite
1. Conteúdo: sistema e versão, ambiente, período, escopo (IDs dos roteiros), resumo de resultados, defeitos abertos aceitos (ID, severidade, contorno, prazo), condições, decisão, nomes, cargos e assinaturas com data.
2. Quem assina é a pessoa com autoridade na organização do cliente; um "tá certo" de testador no chat não é aceite.
3. Guarde no repositório do projeto ou no sistema de documentos junto das evidências e da nota de release.
4. Assinar o aceite não elimina obrigações de garantia: diga no termo quais defeitos permanecem em garantia ou suporte, conforme o contrato.
5. Nunca marque o aceite como concedido, nem envie um termo para assinatura, sem confirmação explícita do usuário.

## Checklist de review
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Todo requisito tem ao menos um critério de aceite | abrir a matriz de rastreabilidade; contar requisitos sem critério | high |
| 2 | Critérios em linguagem de negócio, observáveis e versionados | ler 10 critérios aleatórios | medium |
| 3 | Há roteiros de UAT para todas as jornadas obrigatórias, com dados, passos e resultados esperados | ler a pasta de roteiros | high |
| 4 | Critérios de entrada e saída escritos e conferidos antes do início | achar o checklist e suas datas | high |
| 5 | A homologação espelha a produção (versão, config, motor de banco, integrações) e as diferenças estão listadas | comparar o checklist do ambiente com a config de produção | high |
| 6 | A homologação não tem dado pessoal real desprotegido | inspecionar a origem dos dados e o processo de refresh | critical |
| 7 | Efeitos externos (e-mail, SMS, pagamentos, fiscal) estão em sandbox | disparar uma ação de teste; checar caixa de captura e config das integrações | critical |
| 8 | O ambiente mostra marcador visível de "homologação" | abrir a aplicação | low |
| 9 | Há contas de teste por perfil; credenciais descartáveis; removidas após o aceite | listar usuários da homologação | medium |
| 10 | O build foi congelado durante a rodada; correções têm tag de versão | ler o log de deploy | medium |
| 11 | As definições de severidade foram combinadas antes da rodada | achar o documento | high |
| 12 | Todo defeito tem severidade, responsável, situação e resultado do reteste | ler o rastreador de defeitos | medium |
| 13 | Defeitos e solicitações de mudança estão separados | varrer o rastreador por melhorias marcadas como bug | medium |
| 14 | Existem evidências (telas/gravações) dos roteiros executados, nomeadas e guardadas | abrir a pasta de evidências | medium |
| 15 | O escopo de regressão foi definido e executado no build final | achar o relatório de regressão com a versão do build | high |
| 16 | Houve reunião go/no-go e a decisão está registrada | achar a ata | high |
| 17 | Existe termo de aceite assinado por pessoa com autoridade, listando defeitos abertos aceitos | ler o documento | high |
| 18 | Plano de rollback e de suporte apresentados antes da entrada em produção | ler o material do go/no-go | high |
| 19 | Os testadores são usuários reais do negócio, treinados antes da rodada | ler a lista de presença | medium |
| 20 | O prazo de retenção das evidências está definido | ler contrato/plano; perguntar | low |

## Plan: o que este departamento entrega
- **foundation:** definições de severidade acordadas; modelo de matriz de rastreabilidade; definição da homologação (lista de espelhamento, sandboxes, faixa, dados reiniciáveis); papéis nomeados para patrocinador, testadores de negócio e signatário.
- **mvp:** critérios de aceite para todo requisito obrigatório; roteiros de UAT; contas e conjunto de dados de teste (com `dados-teste`); rotina de triagem de defeitos; checklist go/no-go; modelo de termo de aceite; a primeira rodada completa de UAT e aceite.
- **growth:** automatizar como regressão e2e os roteiros de aceite estáveis; cadência recorrente de UAT por versão; métricas (defeitos achados no UAT vs produção, duração da rodada); UAT leve para hotfixes.
- **Decisões que o usuário costuma tomar:** duração da janela de UAT (recomendo 5 dias úteis por versão, mais na primeira entrada em produção); quem assina; limite de aprovação; o que o contrato diz sobre aceite tácito após certo número de dias de silêncio (pergunta em aberto, consultar o responsável pelo contrato); se o treinamento precede o UAT (recomendo que sim).
- **Dependências:** `dados-teste` (contas e dados), `containers-ambientes`, `backup-recuperacao` (homologação, deploy, rollback), `lgpd`, `segredos-config` (dados na homologação, acessos), skills de testes automatizados (suíte de regressão), `diretor` (profile e plano mestre).

## Anti-padrões
- Desenvolvedores executam o UAT: usuários de negócio executam, desenvolvedores só apoiam.
- Critérios inventados durante a rodada de testes: combine-os antes de o desenvolvimento terminar.
- Homologação diferente da produção em versão ou config: liste as diferenças e corrija as arriscadas.
- Cópia "temporária" de dados reais na homologação: use dados anonimizados ou sintéticos.
- Corrigir direto na homologação: sempre implante pelo pipeline.
- Aceitar por cadeia de e-mail ("ok, pode subir"): use um termo assinado com as condições.
- Tratar todo pedido como bug ou todo bug como pedido: triar pela regra combinada.
- Retestar só o defeito corrigido: rode o escopo de regressão no build final.

## Handoffs
- `dados-teste`: contas de UAT, conjunto de dados, anonimização quando dados reais forem pedidos.
- `containers-ambientes`, `backup-recuperacao`: provisionamento da homologação, pipeline de deploy, plano de rollback, monitoramento na entrada em produção.
- `lgpd`, `segredos-config`: revisão LGPD dos dados da homologação, regras de acesso.
- Skills de testes automatizados: resultado da suíte de regressão e cobertura e2e das jornadas aceitas.
- `diretor`: recebe o Review Report ou o Department Plan.

## Fontes
- [Wikipedia: Acceptance testing](https://en.wikipedia.org/wiki/Acceptance_testing) — critérios de aceite, casos em linguagem de negócio, limites de aprovação, aceite formal, alfa/beta, aceite contratual e regulatório.
- [Glossário ISTQB (PDF)](https://api.glossary.istqb.org/storage/help/R0uz58NqLzUz48LVUuyGSF76NFj4LHQazSs0GlNS.pdf) — definições de teste de aceitação, UAT e teste de regressão.
- [Digital Service Standard australiano (DTA), critério 10: Test the service](https://dta.gov.au/standard/10-test-the-service) — testes ponta a ponta em ambiente espelhando o real, ambientes documentados, planos e cenários de teste, opção de roll-back.
- [GOV.UK Service Manual: How the beta phase works](https://www.gov.uk/service-manual/agile-delivery/how-the-beta-phase-works) — testar com um grupo limitado de usuários reais antes da liberação ampla, manter o serviço legado até entrar em produção.
- [GOV.UK Service Manual: Quality assurance e testes regulares do serviço](https://www.gov.uk/service-manual/technology/quality-assurance-testing-your-service-regularly) — tipos de teste, usabilidade e acessibilidade, testes automatizados no CI para proteger comportamento existente.

---

# Anexo: modelos de UAT (`references/uat-templates.md`)

Leia quando: escrever o pacote de aceite (matriz de critérios, roteiros, termo de aceite, ata do go/no-go). Copie e adapte; mantenha os campos na língua do cliente.

## 1. Matriz de rastreabilidade

| ID Req | Requisito (cláusula de origem) | ID Critério | Critério (linguagem de negócio) | ID Roteiro | Resultado | Build | Data |
| --- | --- | --- | --- | --- | --- | --- | --- |
| RF-012 | Registrar pagamento de fatura (item 4.3 do TR) | AC-012-1 | Dada uma fatura em aberto, ao registrar o pagamento, a fatura aparece como paga e um recibo pode ser impresso | UAT-07 | aprovado / reprovado / bloqueado | 1.4.2 | 2026-12-01 |

## 2. Roteiro de UAT

```text
ID do roteiro: UAT-07        Título: Registrar pagamento e imprimir recibo
Requisito: RF-012            Critérios: AC-012-1, AC-012-2
Perfil: Caixa                Conta: caixa.homolog (ver planilha do ambiente)
Pré-condições / dados: fatura INV-0042 em aberto, valor 150,00, cliente "Maria da Silva Teste"
Tempo estimado: 15 min

Passo | Ação                                      | Resultado esperado                           | Evidência
1     | Entrar como caixa                         | Início mostra o menu do caixa                | -
2     | Buscar a fatura INV-0042                  | Fatura exibida com situação "Em aberto"      | -
3     | Registrar pagamento de 150,00 em dinheiro | Mensagem "Pagamento registrado"              | captura de tela
4     | Abrir a fatura novamente                  | Situação "Paga"; data do pagamento é hoje    | captura de tela
5     | Imprimir o recibo                         | Recibo mostra valor, pagador, data, número   | PDF

Resultado: aprovado / reprovado / bloqueado   Testador:        Data:        Build:        ID do defeito:
Observações:
```

## 3. Relatório de defeito (campos mínimos)

ID; roteiro e passo; build; ambiente; severidade (impeditivo / maior / menor / melhoria); o que era esperado; o que aconteceu; arquivo de evidência; reproduzido pelo desenvolvedor (sim/não); responsável; build-alvo; resultado do reteste; encerrado por.

## 4. Checklist do ambiente

| Item | Produção | Homologação | Igual? | Risco se diferente |
| --- | --- | --- | --- | --- |
| Versão da aplicação | | | | |
| Motor e versão do banco | | | | |
| Configuração e feature flags | | | | |
| Integrações (modo: real / sandbox / stub) | | | | |
| E-mail, SMS, pagamentos, fiscal | | | | |
| Volume de dados para cenários pesados | | | | |
| Há dado pessoal? (nenhum / anonimizado / autorizado) | | | | |
| Fuso horário e locale | | | | |

## 5. Checklist go/no-go

- [ ] Critérios de entrada e saída conferidos, com data
- [ ] Matriz de critérios: nenhum critério obrigatório sem teste
- [ ] Taxa de aprovação dos roteiros por jornada apresentada
- [ ] Defeitos abertos listados por severidade, contornos escritos, prazos combinados
- [ ] Regressão executada no build final, resultado anexado
- [ ] Migração/importação de dados verificada (contagens, amostras)
- [ ] Usuários treinados; canal e horário de suporte definidos
- [ ] Plano de rollback e ponto de decisão definidos
- [ ] Monitoramento e acompanhamento do primeiro dia combinados
- [ ] Decisão: go / go com condições / no-go; condições com responsável e data

## 6. Termo de aceite

```text
Sistema / versão: ____   Versão: ____   Ambiente: ____   Período: ____ a ____
Escopo (roteiros): ____    Resultados: aprovados __ / reprovados __ / bloqueados __
Defeitos abertos aceitos: ID | severidade | contorno | prazo
Condições: ____
Decisão: GO / GO COM CONDIÇÕES / NO-GO
Signatário do cliente (nome, cargo): ____   Data: ____   Assinatura: ____
Representante do fornecedor (nome, cargo): ____   Data: ____   Assinatura: ____
Local das evidências: ____   Retenção até: ____
```
