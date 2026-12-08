> Versão para leitura em português. A skill em si é o arquivo em inglês `skills/progresso-marcos/SKILL.md`; este arquivo nunca é carregado pelo Claude.

# Progresso e marcos

Este departamento guarda a memória do projeto fora do chat. Garante que qualquer sessão nova leia um único arquivo e saiba os marcos, o que está pronto, o que está bloqueado, as próximas três ações e as decisões já tomadas, e que o atraso seja percebido enquanto ainda é barato corrigir.

## Quando usar
- Início de um projeto com mais de uma sessão ou mais de um marco.
- Retomar o trabalho ("onde paramos?") ou encerrar uma sessão.
- Alguém pergunta o status, o percentual pronto ou se uma data está em risco.
- Escopo ou datas mudaram e o plano precisa ser refeito.

**Não é para:** a retrospectiva em si (`retrospectiva`), documentar a correção de um bug (`aprender`), desenhar o plano-mestre do produto (`diretor`), refinamento de backlog num tracker externo (mantenha o tracker como fonte da verdade e linke para ele).

## Modos
- **build** — cria ou atualiza `docs/progresso.md`, calcula o progresso, sinaliza atrasos e propõe replanejamento
- **review** — audita como um projeto existente acompanha o progresso e se o status é confiável; a saída segue o Review Report em `../diretor/references/contract.md`
- **plan** — como chefe do acompanhamento de entrega num projeto novo; a saída segue o Department Plan do mesmo contrato

## Princípios centrais
1. **Um arquivo, lido primeiro, escrito por último.** Toda sessão começa lendo-o e termina atualizando-o; o chat não é memória.
2. **Progresso se mede em escopo concluído, não em tempo gasto.** "80% do tempo passou" não é "80% pronto".
3. **Status tem evidência.** Pronto significa integrado e verificado, com link; "quase pronto" não é status.
4. **Pequeno e atual vale mais que grande e velho.** Menos de ~150 linhas; o histórico vai para um arquivo morto.
5. **Atraso é sinal, não fracasso.** Detecte cedo com uma regra, depois corte escopo, mova a data ou aumente a capacidade, às claras.

Guardar o estado em arquivos estruturados que sobrevivem às sessões e trabalhar uma fase por vez (discutir, planejar, executar, verificar, entregar) é o padrão do GSD (get-shit-done / GSD Core); o BMAD também tem um ciclo de "aprender e ajustar" depois de construir e verificar.

## Fluxo (build)
1. **Localizar ou criar o arquivo.** Procure `docs/progresso.md`, `ROADMAP.md`, `STATE.md`. Se não houver, crie `docs/progresso.md` com o modelo das Regras 1. Resultado: arquivo existe.
2. **Ler também `forja/changes`** quando a pasta existe (Regras 6.4-6.6). **Lê-lo inteiro** no início da sessão e declare em uma linha: marco atual, status, principal bloqueio, próxima ação.
3. **Trabalhar contra as próximas ações**; registre decisões no momento em que são tomadas.
4. **Verificar antes de marcar.** Marque um item como pronto só com evidência: PR integrado, verificação passando, URL publicada. Resultado: cada item pronto tem um link.
5. **No fim da sessão (sempre)** atualize: status dos itens, `Next actions` (máx. 3, concretas), bloqueios, decisões, `Last updated` com data e resumo curto da sessão.
6. **Recalcular o progresso** (Regras 3) e os sinais de atraso (Regras 4); se um sinal disparar, escreva em `Risks / slippage` e proponha opções ao usuário.
7. **Fechar um marco** quando os critérios de saída forem atendidos: congele a seção, mova para `docs/progresso-arquivo.md` e sugira uma `retrospectiva`.
8. **Relatar**: três linhas ao usuário (onde estamos, o que mudou, o que vem).

## Regras

### 1. Estrutura do arquivo
1. Mantenha o arquivo em `docs/progresso.md`; cite o mesmo arquivo no CLAUDE.md para toda sessão lê-lo primeiro.
2. Use este layout:

```markdown
# Progresso — <projeto>
Última atualização: AAAA-MM-DD (sessão: <uma linha>)
## Agora
Marco: M2 <nome> | Fase: <fase> | Status: no prazo | em risco | bloqueado
Próximas ações (máx. 3):
1. <começa com verbo, concreta, com caminho ou link>
## Marcos
| ID | Marco | Critérios de saída (verificáveis) | Data alvo | Status | Feito / Total | Links |
## Fases do marco atual
| Fase | Itens | Status | Evidência (PR/issue) |
## Bloqueios
| Bloqueio | Desde | Responsável | O que destrava |
## Decisões
| Data | Decisão | Por quê | Alternativas rejeitadas |
## Riscos / atrasos
## Mudanças de escopo (adicionado / removido desde a linha de base)
```

3. Escreva critérios de saída que se verificam com um comando ou link ("`pnpm test` verde e staging publicado"), nunca "terminado direito".
4. Mantenha as decisões só com acréscimo; se revertida, adicione uma linha nova que referencie a antiga.
5. Linke cada item à issue ou PR (`#123`, URL completa) para o status ser verificável; não duplique os detalhes do tracker.
6. Mantenha o arquivo abaixo de ~150 linhas; mova marcos fechados para `docs/progresso-arquivo.md`.

### 2. Vocabulário de status
1. Use só: `todo`, `doing`, `blocked`, `done`, `dropped`. Cada `blocked` exige uma linha em Bloqueios.
2. `done` exige evidência; `doing` por mais de 3 sessões sem mudança vira `blocked` ou é dividido.
3. Status do marco: `on track` (previsão dentro da data base), `at risk` (previsão atrasada em até 20% da duração do marco), `blocked`, `late` (mais de 20% ou data vencida).

### 3. Medir o progresso
1. Meça por escopo: `feito / total` de itens do marco, ponderando por tamanho (P=1, M=3, G=5) quando os tamanhos diferirem muito.
2. Guarde uma linha de base (escopo total no início) e o total atual; o escopo adicionado aparece separado, para o crescimento ficar visível e não escondido na porcentagem.
3. Para marcos com mais de 2 semanas, mantenha uma tabela de burn-up (data, escopo total, feito) atualizada ao fim de cada sessão; mostre como texto ou gráfico quando pedido. Burn-up é preferível ao burn-down porque mostra a mudança de escopo.
4. Calcule a velocidade como itens (ou pontos ponderados) feitos por semana nas últimas 3 semanas; previsão = restante / velocidade.
5. Nunca informe porcentagem sem o denominador ("12 de 20 itens, 3 adicionados desde o início").
6. Para desenvolvedor solo, basta contar feitos vs total; dispense pontos.

### 4. Detectar atraso cedo
1. Dispare um sinal quando qualquer um for verdade: previsão depois da data alvo; velocidade caiu mais de 30% frente às 3 semanas anteriores; item `doing` por mais de 3 sessões; bloqueio com mais de 5 dias úteis; escopo adicionado sem escopo removido; nenhum commit de progresso em 7 dias.
2. Quando um sinal disparar, liste as opções com custo: cortar escopo (nomeie os itens), mover a data, aumentar capacidade ou simplificar; recomende uma.
3. Nunca mova a data alvo nem descarte um item em silêncio; registre em `Mudanças de escopo` e `Decisões` e avise o usuário.
4. Replaneje só a partir do status verificado: primeiro reconcilie o arquivo com o git e o tracker, depois refaça a previsão.

### 5. Passagem de sessão
1. Abra toda sessão lendo o arquivo e `git log --oneline -n 10`; se discordarem, corrija o arquivo primeiro.
2. Feche toda sessão atualizando o arquivo, mesmo que nada tenha andado (registre "sem progresso, bloqueado por X").
3. Em `Próximas ações` ponha o que um estranho consegue começar em 5 minutos: arquivo, comando ou issue exatos.
4. Registre pensamentos inacabados como uma linha em `Decisões pendentes`, não só no chat.

### 6. Links e sincronização
1. O tracker de issues ou os PRs continuam sendo a fonte da verdade do detalhe das tarefas; o arquivo guarda só o estado no nível de marco.
2. Use `gh issue list --milestone "<nome>" --state all --json number,title,state` e `gh pr list --state merged --search "milestone:<nome>"` para reconciliar as contagens.
3. Ao usar milestones do GitHub, espelhe título e data no arquivo e anote qual é a autoridade (recomendado: GitHub para datas, o arquivo para a narrativa).
4. Quando o projeto tem `forja/changes/`, conte cada mudança ativa como um item de progresso: o progresso das tarefas é `- [x]`/`- [X]` sobre todas as linhas com caixa do `tasks.md` (outras marcas não são feitas), com o nome e o rigor vindos do `.forja.yaml`; liste-a sob o marco que ela serve, ou em "mudanças sem marco". Não duplique as tarefas dela no arquivo de progresso; aponte para `forja/changes/<nome>/`.
5. Mudanças arquivadas (`forja/changes/arquivo/<data>-<nome>/`) são trabalho feito com evidência: a data é a data de conclusão, útil para a velocidade e para a contagem de "feito" do marco. Uma mudança com todas as tarefas marcadas mas não arquivada é "aplicada, aguardando verificar/arquivar", não feita.
6. Reconcilie a cada início de sessão: uma mudança cuja contagem de tarefas diverge do arquivo de progresso, ou uma mudança ativa sem commit há 7 dias, dispara um sinal de atraso (Regra 4.1). Relate; as mudanças só são editadas pelas skills delas.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Existe arquivo de progresso/roadmap/estado referenciado no CLAUDE.md | `ls docs/progresso.md`; grep no CLAUDE.md | medium |
| 2 | `Last updated` está a até 7 dias do último commit | comparar com `git log -1 --format=%cs` | medium |
| 3 | Marcos têm critérios de saída verificáveis | ler a tabela | medium |
| 4 | Todo item `done` linka PR, issue ou deploy | amostrar 5 itens | medium |
| 5 | O progresso mostra numerador e denominador | ler a seção Agora | low |
| 6 | Linha de base e mudanças de escopo são registradas | procurar a seção de mudanças de escopo | medium |
| 7 | No máximo 3 próximas ações concretas | contar | low |
| 8 | Bloqueios têm responsável e idade | ler a tabela | medium |
| 9 | Decisões registradas com o motivo | ler a tabela | low |
| 10 | O arquivo concorda com git e tracker (nenhum item feito no arquivo e não integrado) | comparar com `gh pr list` | high |
| 11 | Marcos com data vencida estão `late` e têm replanejamento | comparar datas | high |
| 12 | Itens `doing` por mais de 3 sessões | checar histórico no git (`git log -p docs/progresso.md`) | medium |
| 13 | Existe previsão para marcos abertos | procurar velocidade/previsão | low |
| 14 | Arquivo abaixo de ~150 linhas; marcos fechados arquivados | `wc -l` | low |
| 15 | Status usam o vocabulário fixo | grep dos status | low |
| 16 | Fechar um marco dispara uma retrospectiva | checar `docs/retros/` | low |
| 17 | Onde existe `forja/changes/`, as mudanças ativas e as arquivadas estão refletidas no arquivo (contagens batem com o `tasks.md` e o arquivo) | comparar com as pastas | medium |

## Plano: o que este departamento entrega
- **foundation:** `docs/progresso.md` a partir do modelo, marcos de linha de base com critérios de saída, linha no CLAUDE.md "leia docs/progresso.md no início da sessão e atualize no fim", limites de atraso combinados.
- **mvp:** tabela de burn-up por marco, itens ligados a issues/PRs, hábito de passagem de sessão, ritual de fechamento de marco com `retrospectiva`.
- **growth:** seção de velocidade e previsão, arquivo morto, sincronização opcional com GitHub Project/milestone, notas de release a partir dos marcos fechados.
- **Decisões do usuário:** nome do arquivo (recomendado `docs/progresso.md`, coerente com o catálogo), pontos vs contagem simples (recomendado: contagem, adicione pesos P/M/G só se os tamanhos diferirem muito), fonte da verdade das datas (recomendado: milestones do GitHub).
- **Dependências:** `diretor` (o plano-mestre alimenta os marcos), `retrospectiva` (consome planejado vs entregue), `aprender` (decisões e lições), `resolver-feedback-pr` (o fluxo de PR afeta a velocidade).

## Anti-padrões
- Status só no chat; a sessão seguinte começa às cegas. Escreva o arquivo.
- "90% pronto" sem denominador; mostre contagens.
- Mover datas em silêncio; registre e avise.
- Um arquivo de progresso de 600 linhas; arquive os marcos fechados.
- Marcar itens por sensação; exija links de evidência.
- Replanejar sem reconciliar com o git antes.

## Passagens de bastão
- `diretor`: fornece a quebra em marcos; recebe o resumo de status e risco.
- `retrospectiva`: recebe planejado vs entregue, causas de atraso e a data de fechamento do marco.
- `aprender`: recebe decisões e correções não triviais que valem registro.
- `resolver-feedback-pr`: a vazão de PRs aparece na velocidade.
- `mudanca`, `aplicar`, `arquivar`: as pastas de mudança são uma fonte de progresso (contagem de tarefas por mudança, mudanças arquivadas como trabalho feito); esta skill as lê e nunca as edita.

## Fontes
- [GSD Core (open-gsd/gsd-core)](https://github.com/open-gsd/gsd-core) — o README diz que artefatos estruturados como STATE.md e CONTEXT.md persistem entre sessões; ciclo de fases discutir/planejar/executar/verificar/entregar. O conteúdo dos arquivos não foi confirmado na documentação, então o layout aqui é desenho próprio desta skill.
- [OpenSpec: concepts.md](https://github.com/Fission-AI/OpenSpec/blob/main/docs/concepts.md) (MIT, Fission AI; lido) — mudanças em andamento versus arquivadas; lê-las como fonte de progresso é um uso próprio do forja.
- [Documentação do BMad Method](https://docs.bmad-method.org/) — a página inicial mostra épicos/iniciativas, a árvore de tickets e um ciclo de "aprender e ajustar" depois de construir e verificar; as páginas de sprint-status e correção de curso não foram lidas.
- [Manual do GitHub CLI: gh pr view](https://cli.github.com/manual/gh_pr_view) — campos de `--json` (milestone, state, mergedAt) usados na reconciliação.
- Burn-up vs burn-down, previsão por velocidade — prática ágil geral; nenhuma fonte única foi lida nesta rodada.
