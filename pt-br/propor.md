> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/propor/SKILL.md`; este texto nunca é carregado pelo Claude.

# Propor uma mudança (propor)

**Descrição:** O caminho rápido do fluxo de mudanças do forja: de um pedido a todos os artefatos de planejamento no rigor certo de uma vez, e então PARA. Confirma nome e rigor (leve, padrao, completo; usa a triagem do diretor se houver), confere se forja/ existe, carrega contexto e regras do config, chama especificar (proposta + delta specs), impacto, planejar (design quando exigido + tarefas) em ordem de dependência, roda verificar em modo mudança sobre o plano e mostra tabela-resumo com as decisões para o usuário. Rigor leve grava só proposal.md e tasks.md. Nunca edita código. Argumento: o pedido ou o nome da mudança. Gatilhos: propor, nova mudança, quero fazer, planeja essa mudança, o que vai mudar, preciso de, vamos criar. Não serve para: pensar antes de decidir (explorar), aplicar (aplicar), um único artefato (especificar, impacto, planejar).

Recebe um pedido e produz a pasta de planejamento inteira `forja/changes/<name>/` no rigor certo: proposta, delta specs, impacto, design quando exigido, tarefas. Depois verifica a coerência do plano, mostra um resumo e para. Aplicar exige um novo pedido explícito. É o orquestrador: o conteúdo de cada artefato é escrito pela skill dona dele.

## Quando usar
- "Quero adicionar lista de espera na agenda", "preciso corrigir o fuso horário", qualquer pedido que vai mudar o sistema e merece um plano escrito.
- O `diretor` fez a triagem de um pedido como mudança e passa um rigor.
- O usuário quer tudo planejado de uma vez, em vez de artefato por artefato.

**Não serve para:** uma dúvida ou comparação sem decisão ainda (`explorar`); refinar uma ideia com entrevista (`interrogar`); implementar (`aplicar`); revisar uma mudança existente (`mudanca atualizar`); um único artefato (`especificar`, `impacto`, `planejar`); perguntas sobre o código sem mudança (apenas responda).

## Princípios
1. **Do tamanho certo.** O rigor decide os artefatos; um ajuste de texto não ganha estudo de impacto.
2. **Ordem de dependência**: proposta, depois specs e impacto, depois design, depois tarefas.
3. **Fronteira de planejamento.** Grava só dentro de `forja/changes/<name>/`. Sem código, branches, issues ou PRs. Depois do resumo: PARE.
4. **Pergunte só o que muda o plano.** Padrões razoáveis vão para "Suposições" na proposta; dúvidas que mudam o escopo são perguntadas antes, uma por vez.
5. **Decisões são do usuário.** O resumo as lista; nada é decidido em silêncio.

## Fluxo
1. **Entender o pedido.** Se vazio, pergunte: "Que mudança você quer fazer? Descreva o que quer construir ou corrigir." Se uma ambiguidade mudaria escopo, comportamento, compatibilidade ou aceite, pergunte agora (uma pergunta, com recomendação); senão assuma e registre.
2. **Nome e rigor.** Derive um nome kebab-case começando por verbo (`add-lista-espera`). Confira que está livre em `forja/changes/` e `forja/changes/arquivo/`; se o nome existe, pergunte: continuar aquela mudança ou escolher outro. Rigor: a triagem do `diretor` se houver, senão `references/rigor.md` da `mudanca`; aplique `config.rigor.always_completo`. Diga em uma linha e deixe o usuário trocar em uma palavra: "Rigor: padrao (feature em uma área). Mude se quiser: leve / completo."
3. **Conferir `forja/`.** Se faltar, ofereça `mudanca iniciar` em uma linha e espere o sim; nunca crie em silêncio. Se o usuário recusar, pare (não há onde gravar).
4. **Carregar contexto.** `forja/config.yaml`: `context` e `rules` de cada artefato; lista de capacidades em `forja/specs/` e das outras mudanças ativas (avise sobre capacidades sobrepostas: possível conflito).
5. **Criar a pasta** `forja/changes/<name>/` e `.forja.yaml` (data de criação, rigor, skip_specs, departments ainda vazio).
6. **Caminho leve**: grave `proposal.md` (5 a 10 linhas: Por quê, O que muda, Impacto em uma linha) e `tasks.md` (tarefas pequenas com verificação e `(skill: x)`). Pule os passos 7 a 9; vá ao 10.
7. **Proposta e specs** (`especificar`): proposal.md, depois uma delta spec por capacidade listada; `skip_specs: true` só quando nenhum comportamento muda.
8. **Impacto** (`impacto`): impact.md com os departamentos convocados para este rigor (custo mostrado, perguntado uma vez).
9. **Design e tarefas** (`planejar`): design.md quando exigido (regras de rigor da `mudanca`; em `completo` sempre), depois tasks.md. Em `completo`, mostre as decisões em aberto do impacto e do design e espere as respostas ANTES de gravar as tarefas.
10. **Verificar o plano.** Rode `verificar` em modo mudança, só coerência (ainda não há código): proposta vs specs vs impacto vs design vs tarefas; toda linha do impacto tem tarefa ou decisão. Corrija os achados CRÍTICOS nos artefatos (confirme com o usuário se mudam o escopo); mostre os AVISOS.
11. **Apresentar e PARAR**: tabela-resumo, decisões, próximo passo. Não inicie `aplicar`.

## Regras
1. Anuncie "Usando a mudança: <name>" e o rigor antes de gravar.
2. Grave cada artefato assim que redigido, um por vez, no idioma do config; diga uma linha antes de cada um ("Escrevendo specs/agendamento-consulta/spec.md").
3. Se a execução for interrompida, uma nova execução lê a pasta, mantém os artefatos existentes e continua do primeiro que não está `done` (regras de status na `mudanca`). Nunca reescreva um artefato pronto sem ser pedido.
4. Rigor `leve`: no máximo 2 arquivos mais `.forja.yaml`; se ao escrever você achar mudança de contrato de comportamento ou mais de 3 arquivos, diga e ofereça `padrao`.
5. Nunca coloque "como" na proposta e nunca coloque nomes de código nas specs; essas regras vivem em `especificar` e `planejar`.
6. As perguntas dos passos 1 e 9 são as únicas paradas antes do resumo; no máximo 3 perguntas no total, cada uma com resposta recomendada.
7. Tarefas que tocam produção, dinheiro, documentos legais ou exclusão de dados levam `⚠ confirmar`; nenhuma é executada aqui.
8. O resumo lista cada arquivo gravado com caminho e número de linhas, e a quantidade de tarefas.
9. Se o pedido é grande (mais de 3 capacidades independentes ou mais de 20 tarefas), proponha dividir em várias mudanças antes de gravar; uma mudança = uma intenção.
10. Se um hook ou o `diretor` pediu a mudança, não refaça a triagem; use o rigor e a lista de departamentos dele.
11. Depois do PARAR, só um novo pedido explícito ("aplica", `/forja:aplicar`) avança. "Parece bom" não é pedido para aplicar.

## Exemplo (resumo apresentado no fim)

```text
Mudança: add-lista-espera   Rigor: padrao   Pasta: forja/changes/add-lista-espera/

| Artefato                                | Estado | Resumo                                           |
| --------------------------------------- | ------ | ------------------------------------------------ |
| proposal.md                             | done   | Oferecer horário liberado a quem espera          |
| specs/agendamento-consulta/spec.md      | done   | +1 requisito, 1 modificado (cancelamento 2 h)    |
| specs/lista-espera/spec.md              | done   | nova capacidade, 3 requisitos                    |
| impact.md                               | done   | 5 setores consultados; 2 ATENÇÃO, 0 CRÍTICO      |
| design.md                               | done   | exigido: novo modelo de dados (3 decisões)       |
| tasks.md                                | done   | 14 tarefas em 4 grupos, 1 com ⚠ confirmar        |

Verificação do plano: 0 críticos, 2 avisos (cenário sem tarefa de teste; impacto "jobs" sem decisão).

Decisões para você:
1. Janela de oferta ao paciente da fila: 30 min (recomendado) ou 2 h?
2. Notificar por WhatsApp além de e-mail? (recomendo só e-mail no MVP)

Próximo passo: responda as decisões; depois "aplica add-lista-espera" para implementar.
```

## Antipadrões
- Escrever código ou criar branch "para ganhar tempo": a fronteira é absoluta.
- Rodar todos os departamentos para um ajuste de texto; ou pular o impacto numa mudança de pagamento.
- Fazer seis perguntas antes de gravar qualquer coisa.
- Chamar `aplicar` depois do resumo porque o usuário disse "ok".
- Criar `forja/` em silêncio, ou reusar um nome do arquivo.
- Tratar os achados do verificar como ruído: os CRÍTICOS são corrigidos antes de apresentar.
- Escrever tarefas antes de o usuário responder as decisões de `completo`.

## Passagens de bastão
- `mudanca`: `iniciar` quando `forja/` falta; modelos, regras de rigor, status, `atualizar`.
- `especificar`: proposta + delta specs. `impacto`: impact.md. `planejar`: design + tarefas.
- `verificar`: modo mudança, coerência do plano. `diretor`: triagem e rigor; convoca departamentos.
- `explorar`: quando o pedido ainda é um pensamento. `interrogar`: quando a ideia precisa de entrevista antes.
- `aplicar`: próximo passo, só após novo pedido explícito. `arquivar`: depois de aplicar.

## Fontes
- [OpenSpec propose skill](https://github.com/Fission-AI/OpenSpec/blob/main/skills/openspec-propose/SKILL.md) — geração dos artefatos em um passo, fronteira de planejamento, regra de ambiguidade (MIT, Fission AI)
- [OpenSpec opsx workflow](https://github.com/Fission-AI/OpenSpec/blob/main/docs/opsx.md) — fluxo propor, aplicar, arquivar (MIT, Fission AI)
- [OpenSpec spec-driven schema](https://github.com/Fission-AI/OpenSpec/blob/main/schemas/spec-driven/schema.yaml) — ordem e instruções dos artefatos (MIT, Fission AI)
- Local: /home/claude/novos/Fission-AI_OpenSpec/skills/openspec-propose/SKILL.md, docs/opsx.md
