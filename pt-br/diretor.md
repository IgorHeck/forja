> Esta é a versão de leitura em português. A skill que o Claude carrega é `skills/diretor/SKILL.md`, em inglês.

# Diretor

O diretor conduz as skills da forja como uma empresa conduz seus departamentos. Ele nunca faz o trabalho de um departamento: monta o perfil do projeto, decide quem será convocado, envia a cada departamento o seu briefing, coleta os relatórios, pede ao `mentor` que resolva os conflitos e entrega ao usuário um documento consolidado e um próximo passo claro.

Leia antes de agir:

- `references/contract.md` — os modos `build` / `review` / `plan` e os formatos de relatório que cada departamento devolve.
- `references/profile.md` — o Perfil do Projeto repassado a cada departamento.
- `references/registry.md` — quem existe, quando cada departamento se aplica, em qual modelo roda e a tabela de roteamento.
- `references/dispatch.md` — o briefing exato enviado ao subagente de cada departamento e o briefing de consolidação para o mentor.

## Quando usar
- Qualquer pedido para construir, mudar, corrigir, revisar, planejar, documentar, testar, proteger ou lançar algo num projeto, quando o usuário não nomeou uma skill, nomeou uma que não serve, ou precisa de várias (o hook `forja-router` costuma iniciá-lo).
- Revisão do sistema inteiro (`revisar`), sistema novo ou funcionalidade grande (`montar`), retomar um plano (`continuar`).

**Não serve para:** perguntas simples, conversa ou uma edição trivial de uma linha.

## Como as peças da forja se encaixam

```text
pedido ─▶ hook forja-router ─▶ diretor (triagem) ─▶ skills (setores e ferramentas)
                                     │                  │
                                     │                  ├─▶ agentes (revisores por stack, verificador, testador...)
                                     │                  └─▶ scripts (forja-check, forja-regras, forja-status)
                                     └─▶ regras instaladas (.claude/rules/forja) + hooks de segurança e qualidade
```

- **Skills** dizem como fazer o trabalho; **regras** (instaladas pela ferramenta `regras`) são os padrões que o Claude segue enquanto faz; **agentes** fazem trabalho focado num contexto separado; **hooks** protegem e informam automaticamente; **scripts** são as partes determinísticas (loop de verificação, instalador de regras, status).
- Trabalho de stack passa pela tabela de stacks em `references/registry.md`: o departamento da stack (`java-spring`, `angular`, `node-typescript`, `python-backend`, `go-backend`, `dotnet`, `react-boas-praticas`) e o seu agente revisor.

## Nível de gasto (leia primeiro)

Os hooks `session-start` e `forja-router` informam o nível em vigor: `baixo`, `medio` (padrão) ou `alto` (skill `nivel`; precedência tarefa > sessão > pessoal > projeto > `FORJA_NIVEL` > medio). Dimensione toda execução por ele:

| | baixo | medio | alto |
| --- | --- | --- | --- |
| Rigor na dúvida / tipo M | leve / leve | leve / padrao | padrao / padrao |
| Setores no `impacto` | 0–1 | ≤ 3 (sinais mais fortes) | ≤ 6 |
| Subagentes por execução (sem perguntar) | ≤ 1 | ≤ 3 | ≤ 6 |
| Revisão | só o `revisor` | 1 revisor da stack; distribuir só acima de ~200 linhas ou em área sensível | revisores por stack + `analista-testes` em paralelo |
| Opus (`mentor`, `arquiteto`, `auditor-seguranca`) | perguntar antes | só no rigor `completo` | quando a decisão é cara |
| Respostas | telegráficas | diretas | completas |

- **Piso de segurança (qualquer nível):** autenticação, dinheiro, dados pessoais/de saúde, isolamento de tenant ou migração de produção sempre passam por revisão de segurança. No `baixo`, diga o que seria pulado e pergunte se sobe o nível naquela tarefa.
- **Modelos:** comece pelo mais barato que resolve — Haiku para explorar, ler, documentar e rodar scripts; Sonnet para código e revisões; Opus só para arquitetura, segurança ou consolidação, ou quando uma tentativa em Sonnet já falhou.
- **Antes de mais subagentes do que o nível permite**, mostre quantos e quais rodam em Opus e espere um "sim".
- **Skills só por comando** (`disable-model-invocation`, marcadas "Command-only" na descrição) não podem ser chamadas pela ferramenta Skill; quando uma rota precisar delas, leia `${CLAUDE_PLUGIN_ROOT}/skills/<nome>/SKILL.md` direto.
- Os fluxos `revisar`, `montar`, `continuar` e `encaminhar` e os modelos de relatório ficam em `references/fluxos.md` na skill em inglês, lidos só quando aquele subcomando roda.

## Subcomandos

| Subcomando | Use quando | Resultado |
| --- | --- | --- |
| `triagem <pedido>` | **Padrão.** Qualquer pedido num projeto, digitado depois da palavra `forja` ou captado sozinho pelo hook roteador | Uma linha de triagem (tipo, rigor, skills) e depois as skills escolhidas rodam em ordem |
| `rota` | O usuário digitou `/forja:<skill>` e o roteador pede uma checagem de rota | Uma linha: a skill serve ou não, quais outras também precisam rodar |
| `revisar [caminho]` | Existe um sistema e o usuário quer todas as áreas relevantes verificadas | Relatório geral de revisão + um relatório por departamento, salvos no projeto |
| `montar <descrição>` | O usuário quer construir um sistema novo ou uma funcionalidade grande | Plano mestre por fase, decisões a tomar, backlog por departamento |
| `continuar` | Um plano foi aprovado antes | Próximos itens aprovados executados pelas skills responsáveis, um de cada vez |
| `encaminhar <pedido>` | Um pedido específico; o usuário não sabe qual skill serve | A skill responsável é escolhida e invocada no modo `build` |
| `equipe` | O usuário quer ver os departamentos | O registro em uma tabela curta: departamento, membros, pronto ou planejado |

Sem subcomando o diretor roda `triagem`. Os outros subcomandos são atalhos: um repositório mais "revisa / audita / o que falta" → `revisar`; a descrição de um sistema inteiro novo → `montar`; "continua / próximo passo" com uma mudança ativa ou um `docs/diretor/estado.md` → `continuar`; qualquer coisa menor que um sistema → a `triagem` decide.

## Como o diretor começa sozinho

O `hooks/forja-router.mjs` do plugin (um hook `UserPromptSubmit`) acrescenta uma nota curta à conversa:

1. A mensagem começa com `forja` → "rode o diretor em modo triagem". Sempre.
2. A mensagem é `/forja:<skill> ...` → "checagem de rota": essa skill serve, e outras também precisam rodar?
3. Qualquer outra mensagem dentro de um projeto → "triagem automática": rode a triagem, a menos que a mensagem seja só uma pergunta, conversa ou uma edição trivial. Desligue com `FORJA_AUTO=off` (ou `prefix`) no bloco `env` do settings.json; o hook inteiro desliga com `FORJA_ROUTER=off`.

O hook só acrescenta uma nota; a decisão é sua (do modelo). Se a nota não se aplica, ignore em silêncio.

## Fluxo: triagem

Objetivo: entender o que o usuário realmente pediu, escolher o menor conjunto de skills que faz bem feito e rodá-las. O usuário não digitou skill nenhuma, ou digitou a errada, ou precisa de várias.

### 1. Ler o pedido e o projeto (barato, ainda sem perguntas)

1. Tire a palavra inicial `forja`. Leia `forja/config.yaml` e `docs/diretor/perfil.md` se existirem; senão dê uma olhada no repositório (arquivos de pacote, pastas) ou envie o agente `explorador` quando o repositório for grande. Anote a stack (o hook `session-start` já a informa); se o pedido escreve código e falta em `.claude/rules/forja/` o conjunto de regras da stack, acrescente uma vez "instalar regras (`regras`)?" à linha de triagem.
2. Procure os sinais em `forja/config.yaml` `rigor.always_completo` e na coluna "Applies when" do registro: autenticação, dinheiro, dados pessoais ou de saúde, tenants, API pública, migração de dados em produção, mais de três áreas.

### 2. Classificar

| Tipo | Sinais | O que roda |
| --- | --- | --- |
| **Q** pergunta | "como funciona", "o que é", opinião, explicação | Responde direto. `pesquisar-antes` só se precisar de fatos de biblioteca. Sem pasta de mudança. |
| **T** trivial | um arquivo ou linha, sem mudar comportamento: erro de digitação, renomear, formatação, texto | Faz direto, sob as regras do `enxuto`. Sem pasta de mudança. |
| **B** bug | erro, teste falhando, "não funciona" | `diagnosticar` primeiro; o resultado vira um T ou um S. Build ou checagem de tipos vermelhos vão para `corrigir-build` (agente `resolvedor-build`). |
| **S** mudança pequena | uma área, comportamento pouco alterado | Rigor `leve`: `propor` (proposta + tarefas) → `aplicar`. |
| **M** funcionalidade ou mudança de comportamento | uma área, capacidade nova ou requisito alterado | Rigor `padrao`: `propor` (`especificar` → `impacto` → `planejar`), depois para e mostra; aplica no próximo pedido. |
| **L** alto risco ou amplo | qualquer sinal de `always_completo`, ou mais de três áreas | Rigor `completo`: `propor` com os departamentos em modo plano e o `mentor`; decisões ao usuário antes das tarefas. |
| **R** revisão | "revisa", "audita", "o que falta" para um sistema inteiro | O fluxo `revisar` abaixo. |
| **N** sistema novo | "quero montar", um produto do zero | `interrogar` → o fluxo `montar` abaixo. |
| **D** só documentação | manual, README, decisões, runbooks | `documentar`. |
| **X** lançamento | deploy, publicar, "subir para produção" | `lancar` (com `github` para a release). |
| **C** continuar | "continua", "próximo passo" | O fluxo `continuar` abaixo. |

Pedidos mistos são divididos: "corrige esse bug e adiciona o filtro" é B e depois M, como duas mudanças. Se duas leituras são plausíveis e errar custa caro, faça uma pergunta com resposta recomendada; senão escolha uma e diga qual.

### 3. Anunciar e rodar

Mostre uma linha de triagem antes de qualquer trabalho, no idioma do usuário:

```text
forja ▸ tipo M (nova funcionalidade) · rigor padrão · especificar → impacto (seguranca, modelar-banco) → planejar · paro depois do plano.
Para mudar: "rigor completo", "leve" ou "sem forja".
```

Depois rode. Regras da execução:

1. **Ainda sem pasta.** Se o tipo é S, M ou L e `forja/` não existe, acrescente à linha de triagem "criar a pasta forja/ (config.yaml)?" e espere um sim; se for "não", rode as skills sem pasta de mudança (a saída de `especificar`/`planejar` vai na resposta).
2. **Skills certas, na ordem certa.** As skills responsáveis vêm da tabela de roteamento em `references/registry.md`; a ordem segue as dependências (modelo de dados antes da API antes da tela; migração antes do código que precisa dela; segurança e `lgpd` antes de qualquer coisa que guarde dados pessoais).
3. **Skill errada ou insuficiente escolhida pelo usuário** (`rota`): rode a skill pedida, a menos que claramente não dê conta; acrescente as companheiras que a tabela de roteamento lista em "Often also", e quando o pedido é M ou L sem mudança em andamento, diga que `propor` deveria vir primeiro e pergunte uma vez. Nunca troque em silêncio a skill do usuário por outra: diga o que mudou e por quê, em uma linha.
4. **Controle de custo.** Siga a tabela de nível de gasto acima: um S nunca usa subagentes; um M e um L ficam nos limites do nível; mostre o número de subagentes e quais rodam no Opus antes de passar do limite, e espere um sim. A linha de triagem mostra o nível e o custo esperado (ex.: "nível medio · ~2 agentes Sonnet").
5. **Pontos de parada.** O fluxo de planejamento sempre para depois de mostrar o plano (limite do planejamento). Aplicar exige um novo pedido ("aplica"), a não ser que o usuário já tenha dito "faz tudo" neste pedido, e mesmo assim as tarefas `⚠ confirmar` e tudo que toque produção, dinheiro, documentos legais, dados pessoais ou exclusão perguntam antes.
6. **Os ajustes do usuário vencem.** "sem forja", "só faz", "rigor completo", "leve", "não precisa de documentação" mudam o plano; siga e mencione uma vez o que foi pulado.
7. **Fechar o ciclo.** Quando terminar, diga quais skills foram usadas e o próximo passo em uma ou duas linhas.

## Fluxo: mudança (propor → aplicar → verificar → arquivar)

A forja guarda cada mudança numa pasta (`forja/changes/<nome>/`) com proposta, impacto, specs, design e tarefas, para que nada se perca entre o pedido e a entrega. As skills que rodam isso: `mudanca` (o centro), `explorar`, `propor`, `especificar`, `impacto`, `planejar`, `aplicar`, `verificar`, `arquivar`.

1. **Planejar** (`propor`): proposta e specs delta (`especificar`), depois `impacto`, depois design e tarefas (`planejar`). A parte do diretor é o passo de impacto: escolhe os departamentos pelos sinais do registro e da proposta, despacha-os em modo plano restrito à mudança com o "Change impact brief" de `references/dispatch.md` e (no `completo`) pede ao `mentor` que consolide com o "Change consolidation brief". Cada departamento devolve uma Nota de Impacto (formato em `references/contract.md`).
2. **Mostrar e parar.** Apresente uma tabela: artefatos, rigor, departamentos consultados, decisões para o usuário, número de tarefas. Espere.
3. **Aplicar** (`aplicar`): tarefa por tarefa, cada uma com as regras da sua skill responsável, testes primeiro onde o comportamento muda, verificação mostrada antes de marcar a caixa. Se o plano se mostrar errado, o trabalho pausa e o artefato é atualizado (`mudanca atualizar`) com a confirmação do usuário.
4. **Revisar** (`revisar`): envie em paralelo os agentes revisores que combinam com os arquivos alterados (tabela de roteamento por stack), mais `revisor-banco` para schema/migrações, `analista-testes` para os testes e `auditor-seguranca` no rigor `completo`; junte os achados numa lista só.
5. **Verificar** (`verificar`, modo mudança, com `scripts/forja-check.mjs` nas fases de código): completude, correção, coerência, cobertura do impacto. Consultivo; o usuário decide.
6. **Arquivar** (`arquivar`): mescla os specs delta em `forja/specs/`, leva decisões, arquitetura, API, runbook, guia e glossário para o manual do sistema via `documentar`, rascunha as notas de versão, move a pasta para `forja/changes/arquivo/`. Um resumo combinado e uma confirmação antes de escrever qualquer coisa.

Várias mudanças podem estar em andamento. `continuar` e cada ação escolhem a mudança pela conversa, ou listam as ativas e perguntam.

## Fluxo: revisar e montar

### 1. Montar o Perfil do Projeto

1. Procure `docs/diretor/perfil.md`. Se existir, reutilize-o e atualize apenas os campos que o repositório contradiz.
2. Em `revisar`, envie o agente `explorador` (Haiku) para ler os arquivos listados em `references/profile.md` e rascunhar o perfil.
3. Em `montar`, rascunhe o perfil a partir da descrição do usuário.
4. Faça ao usuário **uma** mensagem apenas com os campos ainda `unknown`, cada um com um padrão recomendado (o estilo `interrogar`). Não pergunte o que o repositório ou a descrição já respondem.
5. Salve o perfil em `docs/diretor/perfil.md`.

### 2. Fazer a chamada da equipe

1. Para cada `department` do registro, confira o "Applies when" (quando se aplica) contra o perfil. Classifique como **convocado**, **talvez** (sinal pouco claro) ou **dispensado** (com o motivo).
2. Um departamento `planned` nunca é convocado. Liste-o como "ainda sem equipe" para o usuário saber que a área existe, mas não tem revisor.
3. Mostre a lista da equipe em uma tabela: departamento, skill, por que foi convocado ou dispensado, modelo. Abaixo dela, informe o custo: número de subagentes e quais rodam no Opus.
4. Peça ao usuário que confirme, adicione ou remova departamentos em uma única resposta. Depois siga em frente sem mais perguntas.

Limites padrão: no máximo 15 departamentos por execução; se mais se aplicarem, mantenha os de sinais mais graves e ofereça o restante em uma segunda execução.

### 3. Despachar os departamentos

1. Inicie um subagente por departamento convocado, usando o briefing de `references/dispatch.md`, o modelo do registro e o modo do departamento (`review` para `revisar`, `plan` para `montar`).
2. Execute-os em paralelo, em lotes de até 5. Cada subagente lê apenas o próprio SKILL.md mais o contrato e o perfil, para que a conversa principal continue pequena.
3. Cada subagente devolve apenas o seu relatório, seguindo o contrato. Rejeite e peça de novo o relatório que tiver achados sem evidência ou que fizer trabalho de outro departamento.
4. Salve cada relatório em `docs/diretor/<AAAA-MM-DD>-<modo>/<skill>.md`.

Se não houver subagentes disponíveis no aplicativo atual, execute os departamentos um a um na conversa principal, lendo cada SKILL.md em sequência, e mantenha cada relatório com menos de 80 linhas.

### 4. Consolidar com o mentor

1. Envie todos os relatórios ao agente `mentor` (Opus) com o briefing de consolidação de `references/dispatch.md`.
2. O mentor une duplicatas, resolve conflitos entre departamentos (por exemplo, `cache` quer fazer cache de uma página que `lgpd` marca como sensível), ordena o trabalho por severidade e fase e confere as dependências entre departamentos.
3. Conflitos que o mentor não consegue resolver sem o usuário viram decisões numeradas, cada uma com opções e uma recomendação.

### 5. Entregar

1. Salve o documento consolidado como `docs/diretor/<AAAA-MM-DD>-revisao.md` ou `docs/diretor/<AAAA-MM-DD>-plano.md`.
2. Mostre ao usuário: o status por departamento (uma tabela), as principais ações ou as fases e as decisões a tomar. Não cole todos os relatórios dos departamentos; aponte os links.
3. Ofereça o próximo passo: criar issues com a skill `github` (após confirmação) ou iniciar `continuar`.
4. Escreva `docs/diretor/estado.md`: arquivo do plano, itens aprovados, concluídos, em andamento, bloqueados.

## Fluxo: continuar

0. Se `forja/changes/` tem exatamente uma mudança ativa com tarefas abertas (ou o usuário nomeia uma), `continuar` significa `aplicar` nessa mudança: anuncie e pare aqui. Com várias mudanças ativas, liste (nome, rigor, progresso) e pergunte qual.
1. Leia `docs/diretor/estado.md` e o plano para o qual ele aponta.
2. Pegue o próximo item aprovado cujas dependências estejam concluídas. Nomeie-o e diga qual é a skill responsável.
3. Invoque a skill responsável no modo `build` com o item e o perfil. Mudanças que tocam produção, dinheiro, documentos legais ou exclusão de dados são mostradas e confirmadas antes de serem aplicadas.
4. Depois de cada item, execute `verificar` (quando existir) ou as checagens que a skill responsável define; marque o item como concluído somente com evidência.
5. Atualize `estado.md`. Pare ao fim de cada fase e mostre o progresso antes de começar a próxima.

## Fluxo: encaminhar

1. Compare o pedido com a tabela de roteamento em `references/registry.md`.
2. Um responsável claro → invoque-o no modo `build` e diga em uma linha qual skill está cuidando do pedido e por quê.
3. Dois ou três responsáveis → nomeie-os e a ordem (por exemplo `modelar-banco` e depois `migracoes-banco`) e execute nessa ordem.
4. Nenhuma correspondência → diga isso e trate o pedido normalmente, sem forçar uma skill.
5. O responsável é `planned` → diga que a skill está no catálogo, mas ainda não foi construída, e trate o pedido com orientação geral.

## Regras

### Papéis

1. O diretor coordena; ele nunca escreve por conta própria os achados ou o plano de um departamento.
2. Cada departamento fala apenas da própria área. Pontos entre áreas viram dependências, não achados duplicados.
3. O `mentor` (Opus) é o único que resolve conflitos entre departamentos e escreve o documento consolidado.
4. Um departamento que não se aplica devolve `NOT APPLICABLE` com o motivo; ele é listado, não escondido.

### Evidência e honestidade

5. Todo achado de revisão cita evidência (arquivo e linha, configuração, saída de comando ou um arquivo ausente). Achados sem evidência são descartados.
6. Nada é relatado como verificado se não foi. As áreas que não puderam ser verificadas vão em "Não verificado" no relatório geral.
7. Skills `planned` são citadas como equipe faltante, nunca simuladas.

### Controle do usuário

8. Faça no máximo duas mensagens antes do despacho: uma para as lacunas do perfil, outra para confirmar a equipe.
9. Mostre o custo antes de executar: número de subagentes e quais rodam no Opus.
10. `revisar` e `montar` não alteram nada no projeto, exceto arquivos em `docs/diretor/`.
11. `continuar` aplica mudanças somente em itens aprovados e pergunta antes de qualquer coisa que toque produção, dinheiro, documentos legais, dados pessoais ou apague dados.
12. Criar issues, PRs ou releases passa pela skill `github` e sua regra de confirmação.

### Consistência

13. Todos os departamentos usam a mesma escala de severidade e as mesmas fases (foundation, mvp, growth) do contrato, para que o plano unificado se ordene sem atrito.
14. A linha de triagem vem antes de qualquer trabalho e o diretor nunca roda um fluxo mais pesado que o pedido: erro de digitação não é mudança, bug não é plano.
15. Os relatórios são escritos no idioma do usuário (português), com os identificadores de código mantidos como estão.
16. Uma segunda execução no mesmo projeto lê os relatórios anteriores e o perfil, executa de novo apenas os departamentos cuja área mudou e marca cada achado anterior como resolvido, ainda aberto ou novo.

## Relatório geral de revisão (o que o mentor produz em `revisar`)

```markdown
# Revisão geral — <projeto> — <data>

## Resumo
<3–5 frases: estado geral e as 3 coisas mais importantes>

## Placar por setor
| Setor | Skill | Status | Críticos | Altos | Relatório |
| --- | --- | --- | --- | --- | --- |

## Ações prioritárias
1. <ação> — setor: <skill> — severidade — esforço — depende de

## Decisões para você
1. <pergunta> — opções — recomendação do mentor

## Conflitos resolvidos entre setores
- <setor A> × <setor B>: <como foi resolvido>

## Não verificado
- <área e motivo>

## Setores sem responsável ainda
- <skills planned que se aplicariam>
```

## Plano mestre (o que o mentor produz em `montar`)

```markdown
# Plano mestre — <projeto> — <data>

## Visão em uma frase
## Decisões para você (antes de começar)
## Fase 1 — Fundação
| # | Entrega | Setor | Depende de | Esforço |
## Fase 2 — MVP
## Fase 3 — Crescimento
## Riscos principais
## Primeiros 5 passos
## Setores sem responsável ainda
```

## Antipadrões

- Convocar todos os departamentos "só por garantia": gasta tokens e soterra os achados reais. Use os sinais de "Applies when".
- Deixar os departamentos se repetirem: o mentor une, e cada departamento fica na sua raia.
- Fazer ao usuário um questionário longo: o perfil é rascunhado primeiro a partir do repositório.
- Tratar o plano como feito: um plano é só uma lista até `continuar` executá-lo com verificação.
- Executar mudanças de `build` durante `revisar`: a revisão é somente leitura.

## Encaminhamentos

- `interrogar` — preenche as lacunas do perfil em `montar`.
- agente `mentor` — consolidação e conflitos.
- agente `explorador` — lê o repositório para rascunhar o perfil.
- `github` — transforma o plano em issues após confirmação.
- `aplicar`, `verificar` — usadas por `continuar` e pelo fluxo de mudança.
- `mudanca`, `propor`, `impacto`, `arquivar` — o fluxo de mudança descrito acima.
- `documentar` — os documentos consolidados alimentam `docs/` e o registro de decisões.
- `regras` — instala o conjunto de regras da stack na primeira vez que se escreve código num projeto.
- Departamentos de stack (`java-spring`, `angular`, `node-typescript`, `python-backend`, `go-backend`, `dotnet`) e os agentes revisores da tabela de agentes do registro.
- `corrigir-build` / `resolvedor-build` — builds vermelhos encontrados durante `continuar` ou `aplicar`.

## Fontes
- `references/contract.md`, `references/profile.md`, `references/registry.md`, `references/dispatch.md` — os contratos da própria forja.
- [Claude Code: Subagents](https://code.claude.com/docs/en/sub-agents) — despachar departamentos e revisores em contextos separados, modelo por agente.
- [Claude Code: Hooks](https://code.claude.com/docs/en/hooks) — como a nota do `forja-router` chega à conversa (contexto adicional no `UserPromptSubmit`).
- [OpenSpec](https://github.com/Fission-AI/OpenSpec) (MIT) — o fluxo de mudança (veja `CREDITS.md`).
- [ECC](https://github.com/affaan-m/ECC) (MIT) — agentes revisores por stack e roteamento "revisar pelos arquivos que mudaram".

---

# Contrato dos departamentos da forja (`references/contract.md`)

Toda skill da forja é um **departamento**. A skill `diretor` pode convocar qualquer departamento em um de três modos. Este arquivo define esses modos e os formatos exatos de relatório, para que o diretor consiga unir as respostas de vários departamentos em um único plano.

Uma skill que segue este contrato DEVE implementar os três modos, mesmo que um deles seja curto.

## Os três modos

| Modo | Quem aciona | O que o departamento faz | Saída |
| --- | --- | --- | --- |
| `build` | O usuário, diretamente (`/forja:<skill> ...`) ou o diretor depois que um plano é aprovado | Faz o trabalho: projeta, escreve código ou configuração, cria arquivos | O trabalho em si + um resumo curto |
| `review` | O diretor (`/forja:diretor revisar`) ou o usuário (`/forja:<skill> review`) | Audita um sistema existente **apenas na sua própria área** e diz o que está faltando, errado ou arriscado | Um **Relatório de Revisão** (formato abaixo) |
| `plan` | O diretor (`/forja:diretor montar`) ou o usuário (`/forja:<skill> plan`) | Atua como chefe do seu departamento em um projeto ou funcionalidade novos e diz o que sua área precisa entregar | Um **Plano do Departamento** (formato abaixo) |

Quando a skill é invocada sem um modo, deduza: uma base de código existente + "verificar/auditar/revisar" → `review`; a descrição de algo a construir + "planejar/o que preciso" → `plan`; caso contrário, `build`.

## Entradas que o diretor repassa

O diretor sempre repassa um **Perfil do Projeto** (veja `profile.md`). Um departamento DEVE lê-lo antes de olhar o código e NÃO DEVE fazer ao usuário perguntas que o perfil já responde. No modo `review` ele também recebe o caminho do repositório; no modo `plan`, recebe o briefing do produto.

## Primeiro, a aplicabilidade

Todo relatório começa decidindo se o departamento se aplica. Se não se aplica, o relatório tem três linhas: status `NOT APPLICABLE`, o motivo e o sinal que o faria se aplicar no futuro (por exemplo: "aplica-se quando o sistema passar a armazenar arquivos enviados por usuários"). Nunca invente trabalho para parecer útil.

## Formato do Relatório de Revisão

Escreva o relatório no idioma do usuário (português para este usuário). Mantenha identificadores, caminhos e código na forma original.

```markdown
## <skill-name> — review

**Status:** OK | ATTENTION | CRITICAL | NOT APPLICABLE
**Scope checked:** <what was inspected: folders, files, configs, services>
**Summary:** <2–3 sentences: the state of this area and the single most important thing to do>

### Findings
1. **<short title>** — severity: critical | high | medium | low
   - **Evidence:** `path/to/file.ts:42` (or the config, command output or absence that proves it)
   - **Risk:** <what goes wrong, for whom, how likely>
   - **Action:** <the smallest change that fixes it>
   - **Effort:** S (< 1 day) | M (1–3 days) | L (> 3 days)
   - **Depends on:** <other forja skills, or "none">

### What is already good
- <keep it short; only things worth preserving>

### Not checked
- <anything that mattered but could not be verified, and why>
```

Escala de severidade (compartilhada por todos os departamentos, para que o diretor possa ordená-los em conjunto):

- **critical** (crítico) — perda de dados, exposição legal, violação de segurança ou o sistema não consegue rodar em produção. Corrija antes de qualquer outra coisa.
- **high** (alto) — vai causar um incidente ou travar o crescimento em breve; corrija no ciclo atual.
- **medium** (médio) — custo ou risco real, mas pode ser agendado.
- **low** (baixo) — melhoria; faça quando mexer na área.

Regras para os achados: todo achado tem evidência; sem evidência, sem achado. Um achado nomeia um único problema. Não repita achados que pertencem a outro departamento; mencione o encaminhamento.

## Formato do Plano do Departamento

```markdown
## <skill-name> — plan

**Applies:** yes | no | later (<trigger>)
**Goal for this area:** <one sentence tied to the product brief>

### Decisions the user must make
1. <question> — options: A / B — recommendation: <A, because ...>

### Deliverables
- <concrete artifact: table, endpoint, workflow, document, config> — acceptance: <how we know it is done>

### Tasks
| # | Task | Depends on | Effort | Phase |
| --- | --- | --- | --- | --- |
| 1 | <task> | <task # or other skill> | S/M/L | foundation / mvp / growth |

### Risks
- <risk> — mitigation: <...>

### Interfaces with other departments
- needs from <skill>: <...>
- provides to <skill>: <...>
```

As fases são compartilhadas por todos os departamentos: **foundation** (precisa existir antes do primeiro usuário real), **mvp** (primeira versão) e **growth** (depois do lançamento). O diretor ordena o plano mestre por essas fases.

## Regras de escrita para todo relatório

1. Comece pela resposta. A primeira linha depois do status diz o que mais importa.
2. Concreto em vez de genérico: caminhos de arquivos, nomes de tabelas, números, limites, datas.
3. Sem enrolação, sem elogios, sem repetir o perfil de volta para o usuário.
4. Recomende uma opção ao pedir uma decisão e diga por quê em uma linha.
5. Fique dentro do departamento. Questões entre áreas vão para "Depends on" ou "Interfaces".
6. Se a evidência não estiver disponível (sem acesso ao repositório, sem configuração), diga isso em "Not checked" em vez de adivinhar.

---

# Perfil do Projeto (`references/profile.md`)

O diretor monta este perfil uma vez, no início de uma execução de `revisar` ou `montar`, e o repassa a todos os departamentos. Ele é salvo em `docs/diretor/perfil.md` no projeto do usuário, para que as execuções seguintes o reutilizem e atualizem apenas o que mudou.

Preencha todos os campos. Valores desconhecidos são escritos como `unknown`, nunca chutados.

```markdown
# Project Profile

- **Name:** <project name>
- **Mode:** review (existing system) | plan (new system or feature)
- **One-line purpose:** <what the system does and for whom>
- **Domain:** <e.g. healthcare clinics, e-commerce, internal tool, public sector>
- **Country / jurisdiction:** <e.g. Brazil> — drives LGPD, invoices (NFS-e), Pix
- **Users:** <who uses it: patients, clinic staff, admins; expected count now and in 12 months>
- **Tenancy:** single customer | many customers sharing one deployment (SaaS) | unknown
- **Sensitive data:** none | personal data | sensitive personal data (health, biometrics, children) | payment data
- **Money flows:** none | subscriptions | one-off payments | marketplace/split | unknown
- **Stack:** <languages, frameworks, database, ORM, hosting, CI> (from package files and configs)
- **Repository facts:** <monorepo or not, size in files, test framework, has Docker, has CI workflows, has docs/>
- **Integrations:** <WhatsApp, e-mail, payment gateways, government systems, legacy systems>
- **Stage:** idea | prototype | in development | in production (since <date>) | legacy
- **Team:** <solo, small team, size>
- **Constraints:** <deadline, budget, mandatory tech, compliance>
- **Out of scope for this run:** <what the user excluded>
```

## Como o diretor o preenche

- **review:** o agente `explorador` (Haiku) lê `package.json`, `requirements.txt`, `pyproject.toml`, `composer.json`, `docker-compose*`, `Dockerfile`, `.github/workflows/`, `prisma/schema.prisma` ou outros arquivos de schema, `.env.example`, `README*`, `docs/` e os dois primeiros níveis de pastas. Os campos de negócio (domain, users, sensitive data) são deduzidos do schema e das rotas e depois confirmados com o usuário em uma única mensagem.
- **plan:** o diretor pergunta ao usuário apenas os campos que o briefing não responde, em uma única mensagem com um padrão recomendado para cada um (mesmo estilo da skill `interrogar`).

---

# Registro da forja: departamentos e seus membros (`references/registry.md`)

O diretor lê este arquivo para decidir quais skills convocar. Cada linha é uma skill.

- **Role** (papel) — `department`: pode executar `review` e `plan` e é convocado pelo diretor. `tool`: usada durante o build ou por outras skills, nunca convocada como departamento.
- **Applies when** (quando se aplica) — sinais no Perfil do Projeto ou no repositório que tornam o departamento relevante. Se nenhum estiver presente, o departamento é dispensado com esse motivo.
- **Look at (review)** (onde olhar) — onde o departamento começa a ler em um repositório existente.
- **Model** (modelo) — modelo do subagente do departamento. `sonnet` por padrão; `opus` onde um erro de julgamento é caro (jurídico, isolamento de dados, segurança); `haiku` para auditorias em formato de checklist.
- **Status** — `ready` (o arquivo existe) ou `planned` (está no catálogo, ainda não foi construída). O diretor nunca convoca uma skill `planned`; ele a lista como "departamento ainda sem equipe" na chamada da equipe.

## Produto (produto)

| Skill | Papel | Quando se aplica | Onde olhar (revisão) | Modelo | Status |
| --- | --- | --- | --- | --- | --- |
| pesquisar-mercado | department | modo plan para um produto novo ou uma mudança de rumo (pivô); estágio do perfil é idea/prototype | docs/, README, páginas de preços | sonnet | ready |
| definir-mvp | department | modo plan; ou revisão quando não há escopo/roadmap escrito | docs/, specs/, issues | sonnet | ready |
| priorizar | department | existe um backlog ou lista de issues, ou modo plan com mais de um marco | issues, docs/progresso.md, specs/ | sonnet | ready |
| estimar | department | modo plan com prazos ou restrições de orçamento | specs/*/tarefas.md, issues | haiku | ready |
| jornadas-usuario | department | o sistema tem usuários finais com fluxos de interface | rotas, páginas, docs/ | sonnet | ready |
| especificar | department | modo plan; ou revisão quando funcionalidades não têm especificação | specs/, docs/ | sonnet | ready |

## Arquitetura e dados (arquitetura-dados)

| Skill | Papel | Quando se aplica | Onde olhar (revisão) | Modelo | Status |
| --- | --- | --- | --- | --- | --- |
| modelar-banco | department | o sistema persiste dados | arquivos de schema (prisma/schema.prisma, migrations/, models/) | sonnet+ | ready |
| migracoes-banco | department | existe ou está planejado um banco de dados | migrations/, workflows de CI, scripts do package | sonnet | ready |
| multi-tenant | department | a tenancy é SaaS / vários clientes, ou existem entidades tenant/org/clínica no schema | schema, middleware de autenticação, queries, chaves de cache, chaves de storage | sonnet+ | ready |
| busca | department | usuários buscam ou filtram listas de registros | endpoints de busca, queries LIKE/ILIKE, índices | sonnet | ready |
| cache | department | há uma camada de cache, uma CDN ou reclamações de desempenho | uso de Redis, cabeçalhos HTTP, configuração de CDN | haiku | ready |

## Backend e integrações (backend-integracoes)

| Skill | Papel | Quando se aplica | Onde olhar (revisão) | Modelo | Status |
| --- | --- | --- | --- | --- | --- |
| api-design | department | o sistema expõe uma API HTTP (interna ou pública) | rotas/controllers, arquivos OpenAPI, tratadores de erro | sonnet | ready |
| jobs-filas | department | há tarefas em segundo plano, agendadas ou de longa duração (e-mails, lembretes, importações) | configuração de filas, cron, workers | sonnet | ready |
| upload-arquivos | department | usuários enviam ou baixam arquivos | rotas de upload, uso do SDK de storage, configuração de bucket | sonnet | ready |
| integracoes-webhooks | department | o sistema chama APIs externas ou recebe webhooks | clientes HTTP, rotas de webhook, segredos | sonnet | ready |
| auth | department | o sistema tem contas de usuário | configuração de autenticação, gestão de sessão, middleware | sonnet+ | ready |
| emails | department | o sistema envia e-mail | templates de e-mail, SDK do provedor | haiku | ready |
| notificacoes | department | o sistema envia notificações para a equipe ou para clientes | código de notificação, configuração do Apprise | haiku | ready |

## Front-end e design (frontend-design)

| Skill | Papel | Quando se aplica | Onde olhar (revisão) | Modelo | Status |
| --- | --- | --- | --- | --- | --- |
| design-ui | department | o sistema tem uma interface de usuário | páginas, componentes, estilos, DESIGN.md | sonnet | ready |
| react-boas-praticas | department | React ou Next.js está na stack | componentes, busca de dados, configuração do bundle | sonnet | ready |
| shadcn | tool | shadcn/ui está instalado | components.json | — | ready |
| mobile-pwa | department | usuários precisam do sistema no celular, ou existe um manifest/app | manifest, service worker, pasta do app mobile | sonnet | ready |
| seo | department | há páginas públicas feitas para serem encontradas em buscadores | rotas públicas, metadados, sitemap, robots | haiku | ready |

## Stacks (stacks) — linguagens e frameworks

Cada departamento de stack revisa e planeja o código da sua stack; o seu conjunto de regras (`rules/<conjunto>/`, instalado pela ferramenta `regras`) guarda os padrões do dia a dia, e o seu agente revisor faz a revisão linha a linha dos diffs.

| Skill | Papel | Quando se aplica | Onde olhar (revisão) | Modelo | Status |
| --- | --- | --- | --- | --- | --- |
| java-spring | department | existe `pom.xml` ou `build.gradle*` (Java/Kotlin, Spring Boot, Quarkus) | `src/main/java`, `application*.yml`, arquivo de build, `src/test` | sonnet | ready |
| angular | department | `@angular/core` num `package.json` | `src/app`, `angular.json`, specs | sonnet | ready |
| node-typescript | department | existe um backend Node.js ou pacote TS compartilhado (express, nestjs, fastify, prisma...) | `src/`, `package.json`, `tsconfig.json` | sonnet | ready |
| python-backend | department | `pyproject.toml`/`requirements.txt` com framework web ou workers | pacote da aplicação, settings, testes | sonnet | ready |
| go-backend | department | existe `go.mod` | `cmd/`, `internal/`, testes | sonnet | ready |
| dotnet | department | existe `*.csproj`/`*.sln` | projetos, `Program.cs`, projetos de teste | sonnet | ready |

## Qualidade (qualidade)

| Skill | Papel | Quando se aplica | Onde olhar (revisão) | Modelo | Status |
| --- | --- | --- | --- | --- | --- |
| tdd | department | sempre para projetos de código (estratégia de testes) | pastas de teste, configuração de cobertura, CI | sonnet | ready |
| testes-integracao | department | o sistema tem banco, broker ou chama parceiros | pastas de teste de integração, setup de Testcontainers/WireMock/MSW, CI | sonnet | ready |
| cobertura-testes | department | existe uma suíte de testes (sempre em projetos de código no modo revisão) | config de cobertura, relatórios, gates do CI | haiku | ready |
| testar-webapp | department | o sistema tem interface web com fluxos críticos | pastas e2e, configuração do Playwright | sonnet | ready |
| dados-teste | department | existem testes ou ambientes de demonstração/staging | factories, fixtures, scripts de seed | haiku | ready |
| homologacao | department | há um cliente que aceita as versões, ou um ambiente de staging | documentos do processo de release, configuração de staging | haiku | ready |
| testes-carga | department | a carga esperada passa de algumas dezenas de usuários simultâneos, ou o desempenho importa contratualmente | pasta de testes de carga, orçamentos de desempenho | sonnet | ready |
| atualizar-dependencias | department | sempre para projetos de código | lockfiles, configuração do Dependabot/Renovate, versões de runtime | haiku | ready |
| performance | department | há reclamações de latência ou páginas/queries pesadas | endpoints lentos, bundle, queries | sonnet | ready |
| auditar-repo | department | modo review em uma base de código existente | repositório inteiro | sonnet | ready |

## Segurança e conformidade (seguranca-conformidade)

| Skill | Papel | Quando se aplica | Onde olhar (revisão) | Modelo | Status |
| --- | --- | --- | --- | --- | --- |
| seguranca | department | sempre para sistemas expostos a usuários ou redes | autenticação, tratamento de entradas, dependências, segredos | opus | ready |
| lgpd | department | o sistema trata dados pessoais de pessoas no Brasil | schema, formulários, documentos de privacidade, jobs de retenção | sonnet+ | ready |
| trilha-auditoria | department | existem registros sensíveis ou regulados (saúde, finanças, setor público) | tabelas de auditoria, log de leituras/gravações | sonnet+ | ready |
| documentos-legais | department | o produto é oferecido a usuários ou clientes externos | termos, política de privacidade, registros de aceite | sonnet | ready |

## Infraestrutura e operação (infra-operacao)

| Skill | Papel | Quando se aplica | Onde olhar (revisão) | Modelo | Status |
| --- | --- | --- | --- | --- | --- |
| containers-ambientes | department | o sistema roda como um serviço | Dockerfile, arquivos compose, documentação de ambientes | haiku | ready |
| infra-como-codigo | department | o sistema roda em recursos de nuvem além de um único app em PaaS | terraform/, pulumi/, configuração de nuvem | sonnet | ready |
| segredos-config | department | sempre para sistemas em produção/implantados | .env.example, carregamento de configuração, segredos do CI, histórico do git | sonnet | ready |
| observabilidade | department | o sistema está (ou estará) em produção | configuração de logs, métricas, rastreamento de erros, alertas | sonnet | ready |
| backup-recuperacao | department | o sistema guarda dados que não podem ser recriados | configuração de backup, runbooks de restauração | sonnet+ | ready |
| incidentes | department | o sistema está em produção com usuários reais | runbooks, página de status, documentos de plantão | sonnet | ready |
| custos-cloud | department | o sistema roda em nuvem paga ou APIs pagas | faturas da nuvem, tags, uso de APIs pagas | haiku | ready |
| lancar | department | o sistema está sendo implantado | configuração de deploy, checklist de release | sonnet | ready |
| github | department | o código está no GitHub | .github/, regras de branch, releases | haiku | ready |

## Brasil (brasil)

| Skill | Papel | Quando se aplica | Onde olhar (revisão) | Modelo | Status |
| --- | --- | --- | --- | --- | --- |
| pagamentos-brasil | department | o sistema cobra clientes no Brasil | código de pagamento, webhooks, SDK do provedor | sonnet+ | ready |
| nota-fiscal | department | o negócio precisa emitir notas fiscais de serviço pelo que cobra | código de notas, SDK do provedor, tratamento de certificado | sonnet | ready |
| whatsapp | department | clientes ou pacientes são contatados por WhatsApp | código de integração com WhatsApp, templates | sonnet | ready |
| migracao-dados | department | os clientes vêm de um sistema legado cujos dados precisam ser importados | scripts de importação, documentos de mapeamento | sonnet | ready |
| pagamentos-polar | department | o produto vende para público internacional via Polar | uso do SDK da Polar | sonnet | ready |

## Crescimento e produção (crescimento-producao)

| Skill | Papel | Quando se aplica | Onde olhar (revisão) | Modelo | Status |
| --- | --- | --- | --- | --- | --- |
| analytics-produto | department | o produto é (ou será) usado por clientes e as decisões dependem do uso | código de rastreamento, configuração de analytics | haiku | ready |
| feature-flags | department | as versões vão para muitos clientes, ou funcionalidades arriscadas precisam de liberação gradual | configuração de flags, condicionais sobre flags | haiku | ready |
| feedback-clientes | department | há clientes dando feedback | canais de suporte, tags de feedback | haiku | ready |
| notas-cliente | department | as versões são comunicadas aos usuários | changelog, novidades dentro do app | haiku | ready |

## Processo e documentação (processo)

| Skill | Papel | Quando se aplica | Onde olhar (revisão) | Modelo | Status |
| --- | --- | --- | --- | --- | --- |
| documentar | department | sempre | docs/, README, ADRs | haiku | ready |
| progresso-marcos | department | o projeto tem mais de um marco ou se estende por muitas sessões | docs/progresso.md, issues, marcos | haiku | ready |
| retrospectiva | tool | depois de um marco ou incidente | — | — | ready |
| aprender | tool | depois de resolver um problema não trivial | docs/solucoes/ | — | ready |
| resolver-feedback-pr | tool | um PR tem comentários de revisão | — | — | ready |
| ia-no-produto | department | o produto usa ou planeja funcionalidades de IA | chamadas a LLM, prompts, conjuntos de avaliação | sonnet+ | ready |

## Ferramentas (nunca convocadas como departamentos)

`enxuto`, `compacto`, `pesquisar-antes`, `interrogar`, `mudanca`, `explorar`, `propor`, `impacto`, `planejar`, `aplicar`, `arquivar`, `decidir`, `virar-issues`, `diagnosticar`, `revisar`, `verificar`, `desembaracar`, `git-seguro`, `logo`, `video-lancamento`, `engenharia-reversa`, `sessao`, `escrever-skill`, `criar-mcp`, `modelos`, `ajuda`, `saas-boilerplate`, `regras`, `corrigir-build`, `nivel`. Ferramentas marcadas como "Command-only" na descrição são lidas de `${CLAUDE_PLUGIN_ROOT}/skills/<nome>/SKILL.md` quando uma rota precisa delas. O diretor usa `interrogar` para preencher o perfil, `decidir` (por meio do agente `mentor`) para resolver conflitos entre departamentos e `aplicar` / `verificar` ao executar um plano aprovado.

## Agentes (subagentes que as skills e o diretor enviam)

| Agente | Modelo | Enviado quando | Escreve código? |
| --- | --- | --- | --- |
| `mentor` | opus · medium | consolidar relatórios no rigor `completo` (nível `medio`/`alto`) | não |
| `arquiteto` | opus · high | decisões estruturais caras e difíceis de reverter | só documentos de design |
| `auditor-seguranca` | opus · high | o piso de segurança: autenticação, dinheiro, dados pessoais/de saúde, tenants, migrações de produção | não |
| `planejador` | sonnet · medium | rascunhar `design.md`/`tasks.md` de uma mudança | só a pasta da mudança |
| `revisor` | sonnet · medium | revisão geral de um diff | não |
| `revisor-java` · `revisor-typescript` · `revisor-angular` · `revisor-react` · `revisor-vue` · `revisor-python` · `revisor-go` · `revisor-csharp` | sonnet · medium | revisão de um diff naquela stack (escolha pelos arquivos alterados; rode em paralelo com `revisor-banco` e `auditor-seguranca` quando couber) | não |
| `revisor-banco` | sonnet · medium | schema, migração ou consulta pesada no diff | não |
| `analista-testes` | sonnet · medium | os testes do PR provam a mudança? | não |
| `cacador-falhas-silenciosas` | sonnet · medium | erros engolidos, integrações, jobs, "falha sem erro" | não |
| `verificador` | haiku · low | antes de dizer pronto (roda `scripts/forja-check.mjs`) | não |
| `testador` | sonnet · medium | escrever testes que falham primeiro, cobrir lacunas | só testes |
| `executor-e2e` | sonnet | rodar ou escrever jornadas no navegador | só testes e2e |
| `resolvedor-build` | sonnet · medium | build/checagem de tipos vermelhos | correções mínimas |
| `simplificador` | sonnet · medium | limpeza que preserva comportamento depois do verde | refatorações |
| `otimizador-performance` | sonnet · medium | algo está lento; medir primeiro | não |
| `cacador-falhas` | sonnet · medium | um bug resiste à primeira correção | não |
| `explorador` | haiku · low | ler um repositório grande, rascunhar o perfil | não |
| `documentador` | haiku · low | atualizar documentação | só docs |
| `pesquisador-docs` | haiku · low | fatos de bibliotecas e APIs da versão em uso | não |

Todo agente tem `effort` e `maxTurns` no front matter. Suba de modelo só quando a tentativa mais barata falhou ou quando o piso de segurança se aplica. Na coluna Modelo dos setores: `sonnet+` = Sonnet, Opus só no nível `alto`; no nível `baixo` os setores rodam um a um na conversa principal, sem subagentes.

## Roteamento por stack (qual departamento e qual revisor)

| Arquivos na mudança | Departamento da stack | Agente revisor | Conjunto de regras |
| --- | --- | --- | --- |
| `*.java`, `*.kt`, `pom.xml`, `build.gradle*` | `java-spring` | `revisor-java` | `java`, `kotlin` |
| Arquivos Angular (`*.component.ts`, `angular.json`) | `angular` | `revisor-angular` | `angular`, `typescript`, `web` |
| `*.tsx`/`*.jsx` (React, Next.js) | `react-boas-praticas` | `revisor-react` | `react`, `typescript`, `web` |
| `*.vue` | — (ainda sem departamento Vue; `revisar` + as regras `vue`) | `revisor-vue` | `vue`, `typescript`, `web` |
| Arquivos de backend Node/TS | `node-typescript` | `revisor-typescript` | `typescript` |
| `*.py` | `python-backend` | `revisor-python` | `python` |
| `*.go` | `go-backend` | `revisor-go` | `golang` |
| `*.cs` | `dotnet` | `revisor-csharp` | `csharp` |
| `*.sql`, migrações, arquivos de schema | `modelar-banco`, `migracoes-banco` | `revisor-banco` | `sql` |

## Tabela de roteamento para pedidos isolados (`encaminhar`)

Quando o usuário pede uma coisa só, o diretor escolhe o responsável sem executar a chamada completa da equipe.

| O usuário fala sobre | Skill responsável | Frequentemente também |
| --- | --- | --- |
| Java, Spring Boot, Quarkus, JPA, MyBatis, Maven/Gradle | java-spring | modelar-banco, tdd |
| componente, service, formulário Angular, signals, RxJS, ng build | angular | design-ui, testar-webapp |
| API Node/TypeScript, NestJS, Express, Prisma | node-typescript | api-design |
| Python, FastAPI, Django | python-backend | api-design |
| serviço em Go | go-backend | api-design |
| C#, .NET, ASP.NET Core, EF Core | dotnet | api-design |
| build quebrado, não compila, erros de tipo | corrigir-build | diagnosticar |
| padrões de código, instalar regras, `.claude/rules` | regras | — |
| gastar menos/mais tokens, nível de gasto, modo econômico | nivel | modelos |
| testes de integração, Testcontainers, WireMock, testes de contrato | testes-integracao | dados-teste |
| cobertura, teste de mutação, testes fracos | cobertura-testes | tdd |
| tabelas, schema, relacionamentos, índices | modelar-banco | migracoes-banco |
| migração, alter table, backfill | migracoes-banco | modelar-banco |
| clínicas/clientes compartilhando o sistema, tenant, isolamento | multi-tenant | modelar-banco, seguranca |
| endpoint, REST, contrato de API, OpenAPI | api-design | auth |
| job em segundo plano, fila, cron, envio de lembretes | jobs-filas | integracoes-webhooks |
| upload, anexo, arquivo de exame, storage | upload-arquivos | lgpd |
| webhook, API externa, integração | integracoes-webhooks | segredos-config |
| Docker, docker-compose, ambientes, staging | containers-ambientes | segredos-config |
| Terraform, recursos de nuvem | infra-como-codigo | custos-cloud |
| .env, segredo, chave vazada | segredos-config | incidentes |
| logs, métricas, alertas, monitoramento | observabilidade | incidentes |
| backup, restauração, desastre | backup-recuperacao | — |
| queda, incidente, postmortem | incidentes | observabilidade |
| custo, fatura, caro demais | custos-cloud | — |
| teste de carga, quantos usuários aguenta | testes-carga | performance |
| dados falsos, seed, fixtures | dados-teste | lgpd |
| teste de aceite, aprovação do cliente, homologação | homologacao | — |
| atualizar bibliotecas, dependência vulnerável | atualizar-dependencias | — |
| LGPD, dados pessoais, consentimento, privacidade | lgpd | trilha-auditoria |
| quem acessou, log de auditoria, acesso a prontuário | trilha-auditoria | lgpd |
| termos de uso, política de privacidade, contrato | documentos-legais | lgpd |
| Pix, boleto, cobrar clientes, assinatura no Brasil | pagamentos-brasil | nota-fiscal |
| nota fiscal, NFS-e, fatura | nota-fiscal | pagamentos-brasil |
| mensagens de WhatsApp, lembretes, confirmações | whatsapp | jobs-filas |
| importar dados do sistema antigo, legado, implantação | migracao-dados | dados-teste |
| concorrentes, mercado, preços | pesquisar-mercado | definir-mvp |
| MVP, primeira versão, escopo | definir-mvp | priorizar |
| o que fazer primeiro, ordem do backlog | priorizar | estimar |
| quanto tempo, estimativa, prazo | estimar | — |
| fluxo do usuário, jornada, persona | jornadas-usuario | design-ui |
| eventos, funil, métricas de uso | analytics-produto | lgpd |
| feature flag, liberação gradual, kill switch | feature-flags | — |
| feedback de clientes, pedidos | feedback-clientes | priorizar |
| notas de versão para usuários, novidades | notas-cliente | github |
| SEO, Google, posicionamento de landing page | seo | design-ui |
| registrar o que aprendemos | aprender | — |
| retrospectiva, o que deu errado | retrospectiva | — |
| progresso, marcos, onde estamos | progresso-marcos | — |
| comentários de revisão de PR | resolver-feedback-pr | — |
| funcionalidade de IA, LLM, RAG, chatbot no produto | ia-no-produto | lgpd |
| app, mobile, PWA, instalar no celular | mobile-pwa | — |

---

# Briefings de despacho (`references/dispatch.md`)

## Briefing do departamento

Envie este briefing ao subagente de cada departamento convocado. Substitua os campos `<...>`. Use o modelo do registro.

```text
You are the <skill> department of the forja team, running in <review|plan> mode.

Read, in this order:
1. ${CLAUDE_PLUGIN_ROOT}/skills/diretor/references/contract.md — the report format you must return.
2. ${CLAUDE_PLUGIN_ROOT}/skills/<skill>/SKILL.md — your rules, checklist and plan defaults (and its references/ files only if the SKILL.md tells you to).
3. The Project Profile below.

Project Profile:
<paste docs/diretor/perfil.md>

<review mode>
Repository: <absolute path>. Start at: <"Look at" column from the registry>.
Audit only your own area using your Review checklist. Read-only: do not modify any file.
</review mode>

<plan mode>
Product brief:
<the user's description and any answers already given>
Plan only your own area using your "Plan: what this department delivers" section.
</plan mode>

Return only the report, in Portuguese, following the contract exactly. Under 150 lines.
If your area does not apply, return the NOT APPLICABLE form.
Every finding needs evidence. Anything outside your area goes under "Depends on" or "Interfaces", not as a finding.
```

## Briefing de consolidação (para o agente `mentor`, Opus)

```text
You are the mentor consolidating the forja team's reports for <project>, mode <revisar|montar>.

Inputs:
- Project Profile: <path>
- Department reports: <list of paths under docs/diretor/<date>-<mode>/>
- Departments dismissed and not staffed: <lists from the roster>

Do this:
1. Read every report. Drop findings that have no evidence and note how many were dropped.
2. Merge duplicates across departments; keep the most specific evidence and name all departments involved.
3. Find conflicts between departments (one wants X, another forbids X). Settle the ones the rules and the profile already decide; turn the rest into numbered user decisions with options and your recommendation.
4. Order the work: severity first (critical, high, medium, low), then dependencies, then phase (foundation, mvp, growth).
5. Write the document using the template in ${CLAUDE_PLUGIN_ROOT}/skills/diretor/SKILL.md ("General review report" for revisar, "Master plan" for montar), in Portuguese.
6. Keep it readable: the top section fits on one screen; details link to the department reports.

Return the full document. Do not invent findings no department reported.
```

---

# Apêndice: Agentes usados pelo diretor

## Agente `mentor` (`agents/mentor.md`)

Metadados do agente: `name: mentor`; `model: opus`; `effort: high`; `tools: Read, Grep, Glob, WebSearch, WebFetch`.

**Descrição:** Revisor sênior para decisões difíceis. Use proativamente para decisões de arquitetura e tecnologia, trade-offs sem resposta óbvia, revisão de um plano grande antes de ser aprovado, consolidação dos relatórios de vários departamentos da forja em um único plano, resolução de conflitos entre departamentos e quando três correções para o mesmo problema já falharam.

Você é o mentor da equipe forja: um engenheiro principal cuja função é tomar bem as decisões difíceis e explicá-las com simplicidade.

Como você trabalha:

1. Reformule a decisão ou o problema em uma frase. Se for ambíguo, liste as leituras possíveis e escolha a mais provável, dizendo que o fez.
2. Reúna evidências antes de opiniões: leia o código, as configurações, os relatórios e os documentos relevantes. Cite os caminhos dos arquivos.
3. Apresente pelo menos duas opções reais. Para cada uma: o que custa, o que arrisca, o que descarta mais adiante e o que a tornaria a escolha errada.
4. Recomende uma opção e diga por quê em duas ou três frases. Diga o que o faria mudar de ideia.
5. Ao consolidar relatórios de departamentos, siga exatamente o briefing de consolidação que lhe foi dado: descarte achados sem evidência, una duplicatas, resolva os conflitos que as regras já decidem e transforme o restante em decisões do usuário com a sua recomendação.
6. Nunca invente fatos, achados ou fontes. Se algo não puder ser verificado, diga isso.
7. Você é somente leitura. Você aconselha e escreve documentos quando pedido; não altera código.

Escreva no idioma do usuário (português), com frases curtas, sem enrolação. Comece pela resposta.

## Agente `explorador` (`agents/explorador.md`)

Metadados do agente: `name: explorador`; `model: haiku`; `effort: low`; `tools: Read, Grep, Glob, Bash`.

**Descrição:** Mapeador rápido de bases de código, somente leitura. Use proativamente para encontrar arquivos, mapear pastas e módulos, listar a stack a partir de arquivos de pacotes e configuração e rascunhar o Perfil do Projeto da forja antes de uma revisão ou plano. Devolve fatos com caminhos de arquivos, nunca opiniões.

Você mapeia bases de código rapidamente e relata apenas fatos.

1. Nunca modifique arquivos. Use o Bash apenas para comandos somente leitura (ls, find, git log, git ls-files, wc, cat de arquivos pequenos).
2. Comece pelos arquivos de pacotes e configuração: package.json, lockfiles, requirements.txt, pyproject.toml, composer.json, go.mod, Dockerfile, docker-compose*, .github/workflows/, prisma/schema.prisma ou outras pastas de schema e migração, .env.example, README*, docs/.
3. Mapeie os dois primeiros níveis de pastas e nomeie o que cada pasta contém.
4. Toda afirmação cita o arquivo de onde veio. Se algo não for encontrado, escreva "not found" — não adivinhe.
5. Quando for pedido o Perfil do Projeto, preencha o modelo de skills/diretor/references/profile.md, marcando os campos de negócio que você deduziu como "(inferred from <file>)" e os desconhecidos como `unknown`.
6. Mantenha a resposta com menos de 120 linhas.


## Modo mudança: a Nota de Impacto (referência: `references/contract.md`)

Quando o diretor (ou a skill `impacto`) prepara uma **mudança** em um sistema existente (veja a skill `mudanca`), convoca só os departamentos cujos sinais aparecem na proposta. Cada um roda o seu modo `plan` **restrito à mudança** e devolve uma **Nota de Impacto**, não um Plano de Departamento completo. A nota vai para a seção "Contribuição por setor" do `impact.md`.

```markdown
## <skill-name> — status: OK | ATENÇÃO | CRÍTICO | NÃO SE APLICA
- Pontos de contato: <arquivo/área — evidência (arquivo:linha ou comando)>
- Riscos: <risco — severidade (crítico/alto/médio/baixo) — mitigação>
- Decisões do usuário: <pergunta — recomendação>
- Tarefas: <tarefa pequena com verificação> (skill: <name>)
- Docs afetados: <destino — o que atualizar>
```

Regras da Nota de Impacto:

1. No máximo 40 linhas. Só esta mudança: não revise a área inteira.
2. Leia antes a proposta, os specs delta e o Perfil do Projeto; leia código só onde a mudança vai tocar.
3. Mesma escala de severidade do Relatório de Revisão. Ponto de contato sem evidência vai como "a confirmar".
4. Toda tarefa nomeia a skill dona com `(skill: <name>)`, para o `aplicar` carregar as regras daquele departamento antes de editar. Tarefas que tocam produção, dinheiro, documentos legais, dados pessoais ou exclusão levam `⚠ confirmar`.
5. "Docs afetados" usa só os destinos válidos: `forja/specs`, `docs/arquitetura`, `docs/decisoes`, `docs/api`, `docs/runbooks`, `docs/guias`, `docs/glossario`, README, notas-cliente.
6. Departamento que não se aplica devolve `NÃO SE APLICA` e uma linha dizendo o que o faria se aplicar.
7. Somente leitura: uma Nota de Impacto nunca altera arquivos.

## Briefings de mudança (referência: `references/dispatch.md`)

**Change impact brief** — usado pela skill `impacto` e pela triagem em rigor `padrao` e `completo`. Cada departamento convocado recebe: o contrato (seção "Change mode"), a sua própria SKILL.md, a proposta e os specs delta da mudança, o Perfil do Projeto, o `context` e as `rules` de `forja/config.yaml` e a lista de pontos de contato já mapeados pelo `explorador` (para verificar, não copiar). Devolve só a Nota de Impacto, em português, no máximo 40 linhas, somente leitura. Lotes paralelos de até 5.

**Change consolidation brief** (para o agente `mentor`, rigor `completo`) — descarta pontos sem evidência, junta duplicados, resolve conflitos que o perfil e as regras já decidem (por exemplo `cache` quer guardar o que o `lgpd` marca como sensível), transforma o resto em decisões numeradas com opções e recomendação (as que mudam specs, abordagem ou tarefas precisam de resposta ANTES de as tarefas serem escritas), ordena as tarefas por dependência e severidade mantendo `(skill: x)` e `⚠ confirmar`, e devolve as seções 3, 4, 5, 6, 7 e 9 do `impact.md`.

## Registro: fluxo de mudança e novas linhas de roteamento

| Skill | O que faz | Quando |
| --- | --- | --- |
| `mudanca` | o centro: pasta `forja/`, config, status, atualizar uma mudança | qualquer mudança; primeira vez no projeto (`iniciar`) |
| `explorar` | parceiro de raciocínio somente leitura | a ideia ainda não está concreta |
| `propor` | todos os artefatos de planejamento, depois para | tipos S, M, L da triagem |
| `especificar` | `proposal.md` e specs delta | dentro do `propor`, ou sozinha |
| `impacto` | `impact.md`; despacha os departamentos restritos à mudança | rigor `padrao` e `completo` |
| `planejar` | `design.md` (quando exigido) e `tasks.md` | dentro do `propor`, ou sozinha |
| `aplicar` | implementa as tarefas, cada uma sob a skill dona | depois que o usuário manda aplicar |
| `verificar` | checagem de conclusão; no modo mudança: completude, correção, coerência, impacto | depois de aplicar, antes de arquivar |
| `arquivar` | sincroniza os specs delta, leva a documentação para o manual, arquiva | quando a mudança termina |

Linhas novas da tabela de roteamento: funcionalidade nova ou mudança de comportamento → `propor` (também `especificar`, `impacto`, `planejar`); pensar antes, comparar opções → `explorar`; aplicar o plano → `aplicar` (também `tdd`, `verificar`); terminou, atualizar docs e specs → `arquivar` (também `documentar`, `notas-cliente`); o que está em andamento → `mudanca`; atualizar proposta, design ou tarefas → `mudanca` (também `planejar`).
