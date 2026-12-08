> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/especificar/SKILL.md` (com os modelos em `skills/especificar/references/`); este texto nunca é carregado pelo Claude.

# Especificar (proposta e specs delta)

**Descrição:** desenvolvimento guiado por especificação dentro de uma mudança do forja: escreve `proposal.md` (por quê, o que muda, capacidades, fora do escopo, suposições) e as specs delta `forja/changes/<nome>/specs/<capacidade>/spec.md` (requisitos ADDED / MODIFIED / REMOVED / RENAMED, cada um com texto SHALL/MUST e cenários WHEN/THEN, só comportamento, nunca tecnologia); faz uma rodada de esclarecimento só para ambiguidade material; traz modelos de proposta, spec delta, checklist e princípios. Modos: build, review (audita a cobertura de `forja/specs` de um sistema existente), plan. Argumento: a descrição da mudança ou feature, ou review / plan. Não serve para design e tarefas (planejar), uma ideia solta (interrogar, explorar) nem o escopo do MVP de um produto inteiro (definir-mvp).

Este setor é dono da definição escrita do que uma mudança precisa fazer e por quê, antes de qualquer decisão de como. O resultado que garante: um `proposal.md` e uma spec delta por capacidade, dentro de `forja/changes/<nome>/`, em que todo requisito é observável e testável, todo cenário pode virar um teste, toda ambiguidade material está resolvida ou visivelmente marcada, e nada nomeia tecnologia.

O fluxo da mudança é `explorar` / `interrogar` (ideia) -> `propor` (caminho rápido) ou `especificar` (esta skill) -> `impacto` -> `planejar` (design e tarefas) -> `aplicar` -> `verificar` -> `arquivar`. O comportamento atual do sistema vive em `forja/specs/<capacidade>/spec.md`; só `arquivar` escreve lá. Esta skill escreve apenas dentro de `forja/changes/<nome>/`.

## Quando usar
- Uma feature ou mudança de comportamento que mexe em mais do que poucas linhas, ou cujos requisitos existem só como mensagem de chat, issue vaga ou na cabeça de alguém.
- O usuário pede proposta, spec, PRD, requisitos, critérios de aceite ou cenários.
- Existe a pasta da mudança e o `proposal.md` ou as `specs/` estão faltando, fracos ou velhos.
- Esclarecer requisitos antes do `planejar`.

**Não serve para:** decisões de design, modelo de dados e lista de tarefas (`planejar`); ideia ainda não formada (`interrogar`, ou `explorar` para investigação aberta); escopo de MVP e roadmap do produto todo (`definir-mvp`, `priorizar`); correções de uma linha e typos (rigor `leve`: só uma proposta curta, sem specs delta); como o sistema é construído e operado (`documentar` é dono de `docs/`); trabalho com BFC/Groovy da Betha (plugin `betha`, separado).

## Modos
- **build** — escreve o `proposal.md` e as specs delta de uma mudança, faz o esclarecimento quando preciso e um checklist de requisitos quando pedido. É o padrão.
- **review** — audita a cobertura de especificação de um sistema existente: `forja/specs/` existe, as capacidades cobrem o comportamento entregue, os requisitos são testáveis, batem com o que o código faz. A saída segue o Relatório de Revisão em `../diretor/references/contract.md`.
- **plan** — como chefe de especificação de um projeto novo; a saída segue o Plano do Setor do mesmo contrato. Veja "Plano: o que este setor entrega".

## Princípios
1. A spec declara comportamento observável, nunca implementação. Teste: se a implementação pode mudar sem mudar o que usuários ou sistemas vizinhos veem, não pertence a um requisito.
2. Todo requisito é testável e todo cenário é candidato a caso de teste. "Rápido" vira "responde em menos de 200 ms no percentil 95".
3. Capacidades têm nome de comportamento durável (`agendamento-online`), não do trabalho (`add-booking-endpoint`); uma capacidade coesa é dona dos requisitos relacionados conforme o sistema evolui.
4. Pergunte só sobre ambiguidade material (escopo, comportamento observável, compatibilidade, critérios de aceite); o resto vira um padrão razoável em "Suposições".
5. A cerimônia acompanha o risco: um typo não precisa de requisitos, uma mudança em isolamento de clínicas precisa de cenários para os casos de falha.
6. Os princípios do projeto valem mais que qualquer mudança: moram em `forja/config.yaml` e toda proposta é checada contra eles.

## Princípios do projeto (a antiga constituição)
Os princípios inegociáveis do projeto (isolamento por clínica, dinheiro em centavos inteiros, acesso auditado a dados de paciente, testes junto de toda mudança de comportamento) são escritos uma vez em `forja/config.yaml`: fatos em `context`, regras aplicáveis em `rules` por id de artefato (`proposal`, `specs`, `impact`, `design`, `tasks`). `mudanca iniciar` cria o arquivo; esta skill propõe os princípios a partir de `references/constitution.md` e os mostra antes de escrever, e nunca edita o `config.yaml` como efeito colateral de escrever uma proposta (alterá-lo é com `mudanca`). Ao escrever uma proposta, aplique essas regras e aponte qualquer conflito.

## Fluxo (build)
1. **Achar a mudança.** Anuncie "Usando a mudança: <nome>" (regra: uma mudança = uma pasta = uma intenção; infira da conversa, escolha sozinha se só houver uma ativa, senão liste e pergunte). Se `forja/` não existe, ofereça `mudanca iniciar` em uma linha e espere. Se a pasta `forja/changes/<nome>/` não existe e o `propor` não foi usado, crie-a com `.forja.yaml` (created, rigor, `skip_specs: false`).
2. **Ler o contexto.** `forja/config.yaml` (contexto e regras), o Perfil do Projeto se o diretor mandou, `CONTEXT.md`, `docs/decisoes/` ou `docs/adr/`, `forja/specs/` existentes, as outras mudanças em andamento (checagem de sobreposição) e o pedido do usuário. Nunca pergunte o que isso responde.
3. **Checar escopo e rigor.** Se o pedido junta várias intenções independentes (identidade, cobrança, notificações), proponha dividir em mudanças separadas (uma intenção que se diz numa frase). Confirme o rigor (`leve`, `padrao`, `completo`); em `leve` escreva só uma proposta de 5 a 10 linhas e pare. `skip_specs: true` só quando nenhum comportamento observável muda.
4. **Inventariar capacidades.** Liste as pastas de `forja/specs/`, leia as relacionadas por inteiro (requisitos e cenários) e decida por capacidade: nova, ou modificada (use o caminho existente exato). Reaproveite uma capacidade existente em vez de inventar um nome quase igual.
5. **Rascunhar o `proposal.md`** a partir de `references/proposal.md`: Por quê, O que muda (marque **BREAKING**), Capacidades (novas, modificadas), Fora do escopo, Suposições. Por quê e o quê, nunca como; uma a duas páginas.
6. **Esclarecer** (veja Regras, Esclarecimento) só quando restar ambiguidade material; senão registre padrões em Suposições. Escreva cada resposta de volta na proposta na hora.
7. **Escrever as specs delta**, um arquivo por capacidade listada na proposta, um de cada vez, dizendo em uma linha qual capacidade está sendo escrita: `specs/<capacidade>/spec.md` a partir de `references/delta-spec.md`. Em MODIFIED, copie o bloco inteiro do requisito existente de `forja/specs/` e edite.
8. **Portão de qualidade.** Rode a barra de qualidade de `references/delta-spec.md` e, quando a área é de risco (privacidade, pagamentos, acessibilidade, clínicas), gere e rode o `references/checklist.md` contra as specs. Corrija as falhas.
9. **Mostrar e parar.** Resuma: capacidades, quantidade de requisitos por tipo de delta, suposições, perguntas em aberto. Próximo passo: `impacto` (se ainda não foi feito) e depois `planejar`. Não aplique; aplicar exige um novo pedido explícito. Ofereça `/compact` só nessa fronteira (veja `compacto`).

## Regras

### Proposta
1. O `proposal.md` tem exatamente estas seções: Por quê, O que muda, Capacidades (Novas, Modificadas), Fora do escopo, Suposições; fique em 1-2 páginas. O texto é escrito no idioma do `forja/config.yaml` (padrão português); títulos e identificadores ficam como no modelo.
2. Liste uma capacidade em Modificadas só quando os requisitos dela mudam (não quando muda só a implementação); cada capacidade listada precisa de um arquivo de spec delta, e cada arquivo delta precisa estar listado.
3. Toda mudança declara pelo menos uma capacidade ou define `skip_specs: true` no `.forja.yaml`; nunca invente um requisito só para cumprir a regra.
4. Marque mudanças que quebram compatibilidade com **BREAKING** em "O que muda" e diga quem é afetado.
5. Sempre escreva "Fora do escopo"; "nada está fora do escopo" nunca é verdade.

### Specs delta
6. Mantenha as palavras-chave em inglês do OpenSpec exatamente: `## ADDED Requirements`, `## MODIFIED Requirements`, `## REMOVED Requirements`, `## RENAMED Requirements`, `### Requirement: <nome>`, `#### Scenario: <nome>` (exatamente quatro `#`), `**WHEN**`, `**THEN**` (`GIVEN`/`AND` permitidos), para a pasta continuar compatível se `forja/` for renomeada para `openspec/`. O texto descritivo pode ser em português.
7. O delta de uma capacidade nova começa com `## Purpose` (uma ou duas frases, no mínimo 50 caracteres). Nunca coloque `## Purpose` no delta de capacidade existente.
8. Cada requisito declara um comportamento com SHALL ou MUST (a frase em português pode usar "DEVE", mas mantenha SHALL/MUST em inglês se o projeto quiser a validação do OpenSpec), no máximo 500 caracteres antes do primeiro cenário; exemplos e casos de borda vão nos cenários. Use SHOULD só para exceção justificada, MAY para o realmente opcional.
9. Todo requisito tem pelo menos um cenário com gatilho (`WHEN` ou `GIVEN`) e resultado (`THEN`); um cenário que repete o requisito não testa nada, então faça dele uma situação específica com resultado específico. Dê nome ao caso no título ("Rejeita token expirado", não "Teste 2").
10. Cubra casos de borda e de erro, não só o caminho feliz: entrada vazia, duplicidade, concorrência, fusos horários, permissões, falha de sistema externo, grandes volumes.
11. MODIFIED leva o bloco INTEIRO do requisito atualizado (do título a todos os cenários), copiado de `forja/specs/<capacidade>/spec.md`; conteúdo parcial perde detalhe no arquivamento. Nunca divida, corte ou reescreva texto existente só para caber no limite de tamanho. Se só acrescenta uma preocupação nova, use ADDED.
12. REMOVED leva **Reason** e **Migration**; RENAMED usa `- FROM: ### Requirement: Antigo` e `- TO: ### Requirement: Novo`; remover o último requisito de uma capacidade exige `retire_capabilities: true` no `.forja.yaml`.
13. Nunca nomeie classes, funções, bibliotecas, frameworks, tabelas ou endpoints num requisito; uma restrição de tecnologia do usuário vai para "Suposições" e depois para o `design.md`. Exceção: um contrato público de que clientes dependem (endpoint ou formato de arquivo documentado) pode ser nomeado quando a forma observável dele é o requisito.
14. Para dados regulados (dados de paciente, pagamentos) declare o requisito em termos de negócio e marque a base legal ou o prazo de retenção exatos como abertos, a menos que haja fonte oficial citada; nunca invente números legais.
15. Use o glossário do projeto em `CONTEXT.md`; um termo novo vai para lá depois de combinado.

### Esclarecimento
16. Pergunte só quando a resposta muda escopo, comportamento observável, compatibilidade ou critérios de aceite. O resto vira suposição na proposta.
17. Varra a proposta e as specs nestas categorias (Claro, Parcial, Faltando): escopo e fora do escopo, papéis, entidades e ciclo de vida, fluxos do usuário e estados vazios ou de erro, não funcionais (desempenho, disponibilidade, segurança, privacidade, conformidade), integrações e modos de falha, casos de borda, terminologia, testabilidade dos cenários.
18. Faça no máximo 5 perguntas no total, uma por mensagem, ordenadas por impacto vezes incerteza, no formato do `interrogar`: uma linha de por que importa, 2 a 4 opções, uma opção recomendada com motivo. O usuário pode responder "recomendada".
19. Mantenha no máximo 3 perguntas em aberto ("a confirmar") numa proposta aprovada; transforme o resto em suposições. Atualize o arquivo após cada resposta e remova o marcador resolvido.
20. Termine com um resumo curto de cobertura: resolvido, adiado, claro, pendente.

### Arquivos e limites
21. Escreva apenas dentro de `forja/changes/<nome>/` (`proposal.md`, `specs/<capacidade>/spec.md`, `.forja.yaml`). Nunca edite `forja/specs/` (o arquivamento faz isso), código do projeto, branches ou issues.
22. Nunca sobrescreva um arquivo concluído que o usuário não pediu para refazer; atualize no lugar. Um artefato está "pronto" quando existe, não está vazio e não tem placeholder `<!-- TODO`.
23. Nunca apague nem renumere requisitos em silêncio depois que o plano existe: altere por MODIFIED ou REMOVED e avise o `planejar` para as tarefas continuarem alinhadas.

## Exemplo (curto)
Pedido: "pacientes devem poder agendar online". Delta para a capacidade nova `agendamento-online` (o modelo completo com texto em português está em `references/delta-spec.md`).
- Ruim: "O sistema usa um componente de calendário e é rápido."
- Bom: `### Requirement: Horários livres` "O sistema SHALL oferecer apenas horários em que o profissional escolhido está livre", com `#### Scenario: Horário ocupado não aparece`, `- **WHEN** o paciente abre a agenda de uma profissional com consulta às 10h`, `- **THEN** o horário das 10h não é oferecido`.
- Padrão escrito como suposição: janela de agendamento de 60 dias. Pergunta mantida: prazo de cancelamento (2 h, 24 h ou sem prazo), porque muda o comportamento.

## Checklist de revisão
| # | Verificação | Como verificar | Gravidade se falhar |
| --- | --- | --- | --- |
| 1 | `forja/` existe com `config.yaml` e `specs/` | `ls forja forja/specs` | média |
| 2 | Toda capacidade entregue (módulo, área) tem spec em `forja/specs/<capacidade>/spec.md` | Compare módulos e rotas do código com as pastas | alta |
| 3 | Specs têm nome de capacidade durável, não de item de trabalho | Leia os nomes das pastas | baixa |
| 4 | Todo requisito é um comportamento observável com SHALL/MUST | Leia cada requisito; aponte adjetivos sem medida | alta |
| 5 | Todo requisito tem pelo menos um cenário com WHEN/THEN | Procure requisitos sem `#### Scenario:` | alta |
| 6 | Cenários usam exatamente quatro `#` | `grep -n "^###\? Scenario" forja/specs -r` | alta |
| 7 | Requisitos cobrem erros, permissões e bordas, não só o caminho feliz | Leia os cenários contra a feature | média |
| 8 | Sem nomes de tecnologia nos requisitos | Procure nomes de framework, biblioteca, tabela, classe | média |
| 9 | As specs batem com o que o código faz | Compare cenários com testes e caminhos do código; liste comportamento sem spec e spec sem comportamento | alta |
| 10 | Toda mudança em andamento tem proposta e lista de capacidades consistente | Compare as capacidades do `proposal.md` com as pastas de `specs/` | média |
| 11 | Specs delta usam ADDED/MODIFIED/REMOVED corretamente contra `forja/specs/` | Títulos MODIFIED existem na spec principal; títulos ADDED não | alta |
| 12 | Blocos MODIFIED estão completos, REMOVED tem motivo e migração | Leia o delta | média |
| 13 | Requisitos de dados sensíveis declaram privacidade em termos de negócio, termos legais citados ou abertos | Leia as specs que tocam dados de paciente ou pagamento | alta |
| 14 | Specs principais têm `## Purpose` e nenhum `TBD` ou título delta sobrando | `grep -rn "TBD\|## ADDED" forja/specs` | baixa |
| 15 | No máximo 3 perguntas em aberto em propostas aprovadas | Leia "Suposições" e itens abertos | média |
| 16 | Os princípios do projeto existem em `forja/config.yaml` e as propostas os respeitam | Leia `context` e `rules` | média |
| 17 | Requisito com no máximo 500 caracteres antes do primeiro cenário | Leia os requisitos longos | baixa |
| 18 | Mudanças arquivadas ainda batem com `forja/specs/` (sem deriva) | Compare os últimos deltas arquivados com as specs principais | média |

## Plano: o que este setor entrega
**Se aplica:** sim para qualquer projeto que vai construir features; `depois` só para um spike puro sem usuários.

**Fase de fundação**
- `forja/config.yaml` com `context` e os princípios do projeto em `rules` (privacidade e clínicas, tratamento de dinheiro, testes, segurança) combinados com o usuário, criado por `mudanca iniciar` — aceite: todo modelo de proposta lê isso.
- Um mapa de capacidades quando o produto tem vários módulos independentes (módulo, responsabilidade, depende de, ordem de construção) — aceite: aprovado; ele fixa os nomes das pastas em `forja/specs/`.

**Fase de MVP**
- Uma mudança por feature do MVP com `proposal.md` e specs delta, esclarecida — aceite: barra de qualidade passada, no máximo 3 perguntas em aberto.
- Checklists de requisitos para áreas de risco (dados de paciente, pagamentos, acessibilidade) — aceite: revisados antes do `planejar`.
- Depois do arquivamento, `forja/specs/` guarda o comportamento atual de toda capacidade entregue.

**Fase de crescimento**
- Mudanças que alteram comportamento entregue por deltas MODIFIED; revisão periódica da deriva das specs contra o código — aceite: cada mudança liga a capacidade que estende.

**Decisões que o usuário costuma ter de tomar:** os princípios do projeto; quão fino dividir as capacidades; quais respostas de esclarecimento aceitar; se as regras legais para dados da clínica estão confirmadas (abertas até conferir em fontes oficiais).

**Dependências:** precisa do briefing do produto e do escopo do `definir-mvp`; alimenta `impacto`, `planejar`, `estimar`, `priorizar`, `tdd` e `virar-issues`; detalhes de privacidade vão para `lgpd`; telas para `jornadas-usuario`.

## Antipadrões
- Escrever a arquitetura dentro da spec: amarra o requisito a um palpite e esconde a necessidade real. Mova para o `design.md`.
- Vinte perguntas de uma vez: faça as principais, use padrão no resto.
- "O sistema deve ser rápido e amigável": não testável. Dê números.
- Capacidade com nome de tarefa (`add-login-endpoint`): nomeie o comportamento durável.
- MODIFIED com metade do requisito: copie o bloco inteiro.
- Cenários que só repetem o requisito, ou só o caminho feliz.
- Uma mudança gigante para várias intenções: divida.
- Uma spec nunca atualizada depois que o design muda o comportamento: atualize o delta primeiro, depois o design.
- Princípios feitos de slogans genéricos ("escreva código limpo"): fique só com regras testáveis.

## Encaminhamentos
- `explorar`, `interrogar` — antes desta skill quando a ideia é vaga; fornecem decisões e termos do `CONTEXT.md`.
- `propor` — o caminho rápido que produz proposta, specs, impacto, design e tarefas de uma vez; usa os modelos desta skill.
- `impacto` — lê a proposta e as specs e reúne as notas de impacto dos setores.
- `planejar` — consome proposta e specs; escreve `design.md` e `tasks.md`.
- `decidir` — decisões que o esclarecimento levanta e que pedem comparação real.
- `mudanca` — cria `forja/` e o `config.yaml`, mostra o status.
- `arquivar` — sincroniza os deltas em `forja/specs/` quando a mudança termina.
- `definir-mvp`, `priorizar`, `jornadas-usuario` — escopo do produto e jornadas alimentam a proposta.
- `lgpd`, `trilha-auditoria`, `documentos-legais` — requisitos de privacidade, auditoria e jurídicos.
- `diretor` — convoca este setor em modo plan ou review.

## Fontes
- OpenSpec (MIT, Fission AI): `schemas/spec-driven/schema.yaml` (instruções de proposal e specs: seções, contrato de capacidades, operações delta, formato de cenário, limite de 500 caracteres, regra do Purpose, fluxo do MODIFIED), `schemas/spec-driven/templates/`, `docs/writing-specs.md` e `docs/concepts.md`. Adaptado com palavras próprias; o forja não usa a CLI do OpenSpec. Clone local: `/home/claude/novos/Fission-AI_OpenSpec`.
- [Fission-AI/OpenSpec](https://github.com/Fission-AI/OpenSpec) (MIT) — o projeto de origem e o guia de como escrever specs.
- [github/spec-kit](https://github.com/github/spec-kit) (MIT) — taxonomia de esclarecimento e regras de pergunta, checklists de qualidade de requisitos, ideia da constituição; encurtado e adaptado.
- [spec-kit: spec-driven.md](https://github.com/github/spec-kit/blob/main/spec-driven.md) — a spec como fonte da verdade.
- [addyosmani/agent-skills: spec-driven-development](https://github.com/addyosmani/agent-skills) (MIT) — mapa de capacidades para pedidos com várias capacidades, trazer suposições à tona.
- [RFC 2119](https://www.rfc-editor.org/rfc/rfc2119) — significado de MUST, SHALL, SHOULD e MAY.

---

# Referências (modelos)

## Modelo: proposal.md

Escrito em `forja/changes/<nome>/proposal.md`, no idioma do `forja/config.yaml` (português por padrão). Mantenha os títulos abaixo. Responde por quê e o quê, nunca como; 1 a 2 páginas. Apague comentários; nunca deixe placeholders `<!-- TODO` numa proposta pronta (a checagem de status os trata como "não pronto").

````markdown
# Proposta: <título>

## Por quê
<1 a 2 frases: o problema ou a oportunidade e por que agora. Quem sofre o problema e o que custa hoje.>

## O que muda
- <mudança específica, em palavras de negócio>
- **BREAKING** <mudança que quebra compatibilidade: quem é afetado e o que precisa fazer>

## Capacidades
### Novas
- `<capability>`: <o que cobre>   (vira `specs/<capability>/spec.md`)
### Modificadas
- `<capability existente>`: <qual requisito muda>   (caminho exato em `forja/specs/`; deixe vazio se nenhum requisito muda)

## Fora do escopo
- <exclusão explícita, para que ninguém a presuma>

## Suposições
- <padrão razoável escolhido sem perguntar; quem pode derrubá-lo>
- <pergunta em aberto, no máximo 3: dono e prazo para responder>
````

Regras:
- Capacidades têm nome de comportamento durável (`agendamento-online`, `user-auth`), em kebab-case, nunca do trabalho (`add-login-endpoint`). Use um caminho com segmento de domínio (`identidade/user-auth`) só se o projeto já organiza as specs assim.
- Antes de preencher "Capacidades", liste `forja/specs/` e leia as specs relacionadas por inteiro; reaproveite o caminho exato existente em vez de um nome quase igual.
- "Modificadas" só quando requisitos mudam; se o comportamento não muda, a mudança não tem capacidade e define `skip_specs: true` no `.forja.yaml` (refatoração pura, ferramental, docs).
- Cada capacidade listada recebe exatamente um arquivo de spec delta; cada arquivo delta está listado.
- Rigor `leve`: encolha para 5 a 10 linhas: por quê, o quê, impacto em uma linha; sem seção Capacidades.
- Confira cada item contra as entradas `rules.proposal` do `forja/config.yaml`.

Exemplo (clínica):

````markdown
# Proposta: Agendamento online pelo paciente

## Por quê
A recepção perde cerca de uma hora por dia marcando consultas por telefone e pacientes desistem fora do horário comercial. Queremos que o paciente marque sozinho.

## O que muda
- O paciente escolhe profissional e horário livre e recebe confirmação.
- **BREAKING** A agenda deixa de aceitar dois pacientes no mesmo horário; hoje isso é permitido pela recepção.

## Capacidades
### Novas
- `agendamento-online`: marcação, confirmação e cancelamento pelo paciente
### Modificadas
- `agenda-profissional`: o horário passa a ter um único paciente

## Fora do escopo
- Pagamento antecipado da consulta
- Aplicativo móvel nativo

## Suposições
- Janela de agendamento de 60 dias à frente.
- Aberta: prazo para cancelar (2 h, 24 h ou sem prazo), dono: Igor, antes de planejar.
````

## Modelo: specs/<capacidade>/spec.md (delta)

Escrito em `forja/changes/<nome>/specs/<capacidade>/spec.md`, um arquivo por capacidade listada na proposta. Descreve só a MUDANÇA naquela capacidade; o `arquivar` a mescla em `forja/specs/<capacidade>/spec.md`. Mantenha as palavras-chave em inglês exatamente (`## ADDED Requirements`, `### Requirement:`, `#### Scenario:`, `**WHEN**`, `**THEN**`, SHALL/MUST); escreva nomes e descrições no idioma do `forja/config.yaml`. Omita as seções delta que não se aplicam.

````markdown
# Delta: <capability>

## Purpose
<Só para capacidade NOVA: uma ou duas frases (50+ caracteres) sobre para que serve. Não escreva Purpose no delta de capacidade existente.>

## ADDED Requirements

### Requirement: <nome curto do comportamento>
O sistema SHALL <um comportamento observável, até 500 caracteres>.

#### Scenario: <caso nomeado>
- **WHEN** <gatilho ou situação>
- **THEN** <resultado observável>

## MODIFIED Requirements

### Requirement: <nome EXATO do requisito existente>
<BLOCO COMPLETO copiado de forja/specs/<capability>/spec.md e editado: texto e TODOS os cenários>

#### Scenario: <cenário existente, mantido ou ajustado>
- **GIVEN** <estado>
- **WHEN** <gatilho>
- **THEN** <resultado>

## REMOVED Requirements

### Requirement: <nome do requisito que sai>
**Reason**: <por que sai>
**Migration**: <o que quem usava deve fazer>

## RENAMED Requirements
- FROM: `### Requirement: <nome antigo>`
- TO: `### Requirement: <nome novo>`
````

Regras:
- Teste de um requisito: um testador que nunca viu o código consegue dizer se ele vale? Comportamento observável, entradas, saídas, condições de erro, restrições externas (segurança, privacidade, confiabilidade, compatibilidade). Sem nomes de classes, bibliotecas, tabelas nem implementação passo a passo.
- Um comportamento e um SHALL/MUST por requisito; no máximo 500 caracteres antes do primeiro cenário; exemplos e casos de borda vão nos cenários.
- Todo requisito tem pelo menos um cenário com gatilho (`WHEN` ou `GIVEN`) e resultado (`THEN`); exatamente quatro `#` antes de `Scenario:`; três `#` ou marcadores falham em silêncio na ferramenta OpenSpec.
- MODIFIED: o texto do título bate com o requisito existente (espaços à parte); copie o bloco inteiro, depois edite. Preocupações novas sem mudar o comportamento existente são ADDED.
- Se uma operação removeria o último requisito de uma capacidade, `retire_capabilities: true` precisa estar no `.forja.yaml`.

Exemplo: uma capacidade nova de clínica (arquivo completo).

````markdown
# Delta: agendamento-online

## Purpose
Permite que o paciente marque, confirme e cancele consultas sozinho, sem ligar para a recepção.

## ADDED Requirements

### Requirement: Horários livres
O sistema SHALL oferecer ao paciente apenas horários em que o profissional escolhido está livre.

#### Scenario: Horário ocupado não aparece
- **WHEN** o paciente abre a agenda de uma profissional que tem consulta às 10h
- **THEN** o horário das 10h não é oferecido

#### Scenario: Dois pacientes disputam o mesmo horário
- **GIVEN** dois pacientes com o mesmo horário aberto na tela
- **WHEN** ambos confirmam ao mesmo tempo
- **THEN** só o primeiro agendamento é aceito e o segundo vê "horário indisponível" com novas opções

### Requirement: Confirmação ao paciente
O sistema SHALL enviar a confirmação da consulta ao paciente em até 1 minuto após o agendamento.

#### Scenario: Confirmação por e-mail
- **WHEN** o paciente conclui o agendamento
- **THEN** recebe um e-mail com profissional, data, horário e endereço da clínica em até 1 minuto

### Requirement: Cancelamento pelo paciente
O sistema SHALL permitir que o paciente cancele uma consulta futura até o prazo definido pela clínica.

#### Scenario: Cancelamento dentro do prazo
- **GIVEN** uma consulta marcada para daqui a 3 dias
- **WHEN** o paciente cancela
- **THEN** o horário volta a ficar livre e o paciente recebe a confirmação do cancelamento

#### Scenario: Cancelamento fora do prazo
- **GIVEN** uma consulta marcada para daqui a 1 hora e prazo de 24 horas
- **WHEN** o paciente tenta cancelar
- **THEN** o cancelamento é recusado e a tela indica o telefone da clínica
````

Barra de qualidade antes de marcar um delta como pronto:
- toda capacidade da proposta tem um arquivo e todo arquivo está listado na proposta;
- todo requisito tem um comportamento, SHALL/MUST, no máximo 500 caracteres e pelo menos um cenário;
- cenários nomeiam o caso, usam quatro `#`, têm gatilho e resultado, e incluem casos de falha ou de borda;
- nenhum framework, biblioteca, tabela, classe nem implementação passo a passo;
- blocos MODIFIED estão inteiros; REMOVED tem Reason e Migration; capacidades novas têm Purpose;
- números no lugar de adjetivos; fatos legais citados ou marcados como abertos.

## Modelo: checklists/<tema>.md

Um checklist aqui testa a qualidade dos **requisitos e cenários** (estão completos, claros, consistentes, mensuráveis, testáveis?), não se o código funciona. É o "teste unitário da spec". De posse do revisor: `[x]` significa que o critério de qualidade foi atendido, não que o código está pronto. Salve em `forja/changes/<nome>/checklists/<tema>.md` quando a área é de risco (privacidade, pagamentos, acessibilidade, clínicas, API pública); `impacto` e `verificar` podem lê-lo.

````markdown
# Checklist de <tema>: <nome da mudança>

**Objetivo**: <o que esta lista cobre, por exemplo requisitos de segurança, acessibilidade, retenção de dados>
**Criada em**: <AAAA-MM-DD>   **Mudança**: forja/changes/<name>/

## Completude
- [ ] CHK001 Há requisito para cada papel de usuário citado na proposta? [proposal]
- [ ] CHK002 Estados de erro e de vazio estão especificados em cenários? [Lacuna]

## Clareza
- [ ] CHK003 Todo adjetivo ("rápido", "seguro") virou número ou regra? [Ambiguidade]
- [ ] CHK004 Cada requisito tem um único comportamento e um único SHALL/MUST? [Requirement]

## Consistência
- [ ] CHK005 Dois requisitos concordam sobre quem pode cancelar a consulta? [Conflito]
- [ ] CHK006 Os deltas MODIFIED trazem o bloco inteiro e batem com forja/specs? [Delta]

## Testabilidade dos cenários
- [ ] CHK007 Cada cenário tem gatilho (WHEN/GIVEN) e resultado observável (THEN)? [Scenario]
- [ ] CHK008 Cada cenário poderia virar um teste automatizado sem conhecer a implementação? [Scenario]

## Cobertura
- [ ] CHK009 Edições concorrentes, repetição de pedido e falha parcial têm cenário? [Borda]
- [ ] CHK010 Existe cenário para o caso que mais incomodaria se quebrasse? [Risco]

## Não funcionais e conformidade
- [ ] CHK011 Desempenho, disponibilidade e privacidade têm número ou regra? [NFR]
- [ ] CHK012 Prazos de retenção e base legal estão citados de fonte oficial ou marcados como abertos? [Legal]

## Notas
- Marque `[x]` só depois de a revisão confirmar o critério; deixe itens abertos ligados à pergunta de esclarecimento.
````

Bons itens perguntam "X está especificado?" ("Os prazos de retenção de dados do paciente estão definidos?"). Itens ruins testam a implementação ("O botão funciona?"). Temas típicos para um SaaS de clínica: privacidade e LGPD, segurança, acessibilidade, desempenho, integrações, ciclo de vida dos dados, isolamento entre clínicas.

## Modelo: princípios do projeto em forja/config.yaml (a antiga constituição)

Os princípios inegociáveis do projeto. Moram em `forja/config.yaml`, não em arquivo separado: fatos de que todo artefato precisa vão em `context`; regras aplicáveis vão em `rules`, por id de artefato (`proposal`, `specs`, `impact`, `design`, `tasks`). `mudanca iniciar` cria o arquivo; `especificar` propõe os princípios com o usuário e mostra o rascunho antes de escrever qualquer coisa. Alterar o `config.yaml` depois é uma ação do `mudanca`. Toda proposta, design e lista de tarefas é checada contra essas regras; uma violação é justificada por escrito no artefato ou o artefato muda.

````yaml
language: pt-BR
context: |
  Projeto: <nome>. Stack: <TypeScript, Next.js, PostgreSQL/Prisma...>.
  Princípios (inegociáveis):
  - <I. nome: regra com DEVE / NÃO DEVE e o motivo>
  Restrições: <LGPD no tratamento de dados de paciente, hospedagem, orçamento>
rules:
  proposal:
    - Toda mudança que toca dados de paciente cita a base legal ou marca como aberta.
  specs:
    - Requisitos descrevem comportamento observável; sem nomes de tecnologia.
    - Todo requisito tem pelo menos um cenário de erro ou de borda.
  design:
    - Toda tabela nova é isolada por clínica (clinic_id).
  tasks:
    - Cada grupo entrega seus próprios testes e documentação.
````

Orientação: 3 a 7 princípios; cada um testável ("toda tabela tem `clinic_id`" vale mais que "seja seguro"); `context` fica bem abaixo de 50 KB; altere com a data e uma nota sobre quais mudanças em andamento precisam ser reconferidas; nunca ignore um princípio em silêncio.
Exemplos que servem a um SaaS de clínica (proponha, não imponha): todo acesso a dado de paciente é auditado; dinheiro é guardado em centavos inteiros; tabelas novas são isoladas por clínica; testes acompanham toda mudança de comportamento.
