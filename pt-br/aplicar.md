> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/aplicar/SKILL.md`; este texto nunca é carregado pelo Claude.

# Aplicar uma mudança (aplicar)

**Descrição:** implementa uma mudança de `forja/changes/<nome>/` tarefa por tarefa: lê proposal, specs, impact, design e tasks direto do disco, carrega a skill dona indicada em cada tarefa, aplica `tdd` ao comportamento, faz a edição mínima, roda a verificação da tarefa e mostra a saída antes de marcar a caixa, faz commit por grupo de tarefas em Conventional Commits na branch `mudanca/<nome>` e pausa quando a tarefa não está clara, o plano está errado, o escopo cresce, surge um bloqueio ou a tarefa está marcada `⚠ confirmar`. Substitui `implementar-plano`. Argumento: nome da mudança (opcional). Não serve para planejar (propor, planejar), uma edição rápida (enxuto), caçar bug (diagnosticar) nem a checagem final (verificar).

Executa fielmente o `forja/changes/<nome>/tasks.md`: cada tarefa é feita com as regras da skill dona, provada pela própria verificação, marcada só depois da prova e commitada por grupo. Quando a realidade contradiz o plano, para, corrige o artefato com o usuário e continua.

## Quando usar
- Uma mudança tem seus artefatos de planejamento (`proposal.md`, `tasks.md` e, conforme o rigor, specs, impact e design) e o usuário disse "aplica", "implementa", "continua a mudança".
- Retomar uma mudança pela metade numa sessão nova.
- Rodar só um grupo ou uma tarefa ("só o grupo 2").

**Não serve para:** criar ou editar o plano (`propor`, `especificar`, `impacto`, `planejar`, `mudanca atualizar`); uma edição pequena avulsa sem pasta de mudança (`enxuto`); descobrir por que algo falha (`diagnosticar`); a auditoria final (`verificar`); sincronizar specs e docs (`arquivar`).

## Princípios
1. O planejamento já fez o pensamento: execute exatamente e prove cada passo.
2. Uma tarefa está pronta quando a verificação rodou e passou, não quando o código foi escrito.
3. A realidade vence o plano, mas nunca em silêncio: pause, atualize o artefato, confirme, continue.
4. O disco é a memória: releia os artefatos a cada início e retomada, nunca confie na conversa.
5. Cada tarefa é regida pela skill dona (`(skill: x)`): as regras dela são carregadas antes de editar.
6. Comportamento especificado nunca é descartado, reduzido ou adiado para a tarefa caber.

## Fluxo
1. **Selecionar a mudança.** Nome dado: use-o. Senão, infira da conversa; se há exatamente uma mudança ativa em `forja/changes/` (sem `arquivo/`), use-a; senão liste as ativas (nome, rigor, progresso das tarefas, última modificação) e pergunte. Sempre anuncie: `Usando a mudança: <nome>` e como trocar (`/forja:aplicar <outra>`).
2. **Ler tudo do disco, de novo:** `forja/config.yaml` (idioma, contexto, regras), `.forja.yaml`, `proposal.md`, specs delta em `specs/`, `impact.md`, `design.md` (quando existir) e `tasks.md`. Se `tasks.md` não existe ou não tem linha com caixa, pare e mande o usuário para `planejar`. Se um artefato ainda contém `<!-- TODO`, diga e pergunte se continua.
3. **Mostrar o progresso:** `N/M tarefas concluídas`, grupos, a próxima tarefa e as linhas do Impacto que ainda não têm tarefa (só relatar). A contagem é `- [x]`/`- [X]` sobre todas as linhas `- [ ]`/`- [x]`; qualquer outra marca conta como não feita.
4. **Estado do git.** Rode `git status` e `git branch --show-current`. A convenção é a branch `mudanca/<nome>` (regras do `git-seguro`; nunca trabalhar na `main`). Se não estiver nela, pergunte uma vez: "crio a branch `mudanca/<nome>` e faço um commit por grupo de tarefas?" Não crie a branch nem nenhum commit antes do sim; lembre a resposta na sessão.
5. **Laço, uma tarefa por vez** (a primeira tarefa não marcada cujos grupos anteriores estão feitos):
   1. Anuncie `Tarefa 2.3/9: <texto>`.
   2. Se a tarefa está marcada `⚠ confirmar` ou toca produção, dinheiro, documentos legais ou exclusão de dados, mostre exatamente o que vai acontecer e espere um sim.
   3. Carregue a skill dona indicada em `(skill: x)` e siga as regras dela nesta edição (por exemplo `migracoes-banco` numa migração, `api-design` num endpoint). Sem dica: infira a skill mais próxima e diga qual.
   4. Tarefa de comportamento: aplique `tdd` (teste que falha citando o cenário da spec, código mínimo, verde, refatorar). Tarefas puramente de preparação, docs ou configuração não precisam de teste, só da verificação declarada.
   5. Faça a menor edição que cumpre a tarefa e os cenários da spec.
   6. Rode a `verificação:` da tarefa exatamente e mostre a saída. Se não der para rodar: diga `NÃO VERIFICADO` e o motivo; a caixa continua desmarcada.
   7. Só agora marque a caixa em `tasks.md` (`- [ ]` para `- [x]`). Releia a linha antes para confirmar que ainda corresponde à tarefa.
   8. Fim do grupo: rode os comandos de teste, tipos e lint do projeto para a área tocada e então faça o commit (regras 8-10).
6. **Pausar** (regra 4) sempre que surgir uma condição de pausa; apresente opções e espere.
7. **Fim ou pausa: resumo.** Tarefas concluídas nesta sessão, progresso geral, commits feitos, riscos abertos, desvios. Tudo pronto: sugira `verificar` (modo mudança) e depois `arquivar`; lembre que as tarefas de "Depois de aplicar" não são rastreadas.

## Regras
1. Leia os artefatos do disco no início de toda execução e de novo após qualquer pausa ou `/clear`; o estado é reconstruído de `tasks.md`, `git log` e `git status`, não da memória.
2. Execute uma tarefa por vez; nunca comece uma tarefa cujos grupos anteriores estão desmarcados, salvo se o usuário pedir e o plano permitir.
3. Nunca marque a caixa antes de rodar a verificação da tarefa e ler a saída. "Deve funcionar" não é prova. Tarefa feita pela metade ou adiada continua desmarcada.
4. Pause e pergunte quando: a tarefa não está clara ou é ambígua; a implementação mostra que o plano ou o design está errado (proponha a correção do artefato, aplique com `mudanca atualizar`, confirme com o usuário, continue; qualquer artefato pode mudar, até a proposta); o trabalho exige mais do que spec e tarefas descrevem, ou você está tentado a descartar, reduzir, adiar ou aceitar exceção ao comportamento especificado; surge erro ou bloqueio; uma verificação continua falhando após duas tentativas diagnosticadas (`diagnosticar`); o usuário interrompe.
5. Tarefas marcadas `⚠ confirmar`, e qualquer coisa que toque produção, dinheiro, documentos legais, exclusão de dados, force-push ou publicação, exigem um sim explícito ao comando ou à mudança exata antes. Migrações de banco só rodam depois de mostrar a migração, e nunca contra produção a partir daqui.
6. Fique dentro da tarefa: nada de limpeza sem relação, nenhuma dependência nova que o design não cite. Achados extras vão no resumo ou como proposta de nova tarefa, nunca como trabalho silencioso.
7. Não edite `proposal.md`, specs, `impact.md` nem `design.md` diretamente daqui: toda correção de artefato passa por `mudanca atualizar`, dizendo o que mudou. Acrescentar tarefas novas e marcar caixas em `tasks.md` é permitido; nunca apague, reordene nem renumere tarefas existentes.
8. Branch e commits seguem `git-seguro` e `github`: branch `mudanca/<nome>`, um Conventional Commit por grupo de tarefas (`feat(agenda): permite reagendar`), corpo com os ids das tarefas, nunca `--no-verify`, nunca force-push. Pergunte antes de criar a branch ou o primeiro commit se o usuário ainda não tiver dito.
9. Commite os testes junto com o código que eles provam, e os docs citados no grupo junto com esse grupo. Não commite arquivos de `forja/` com segredos; nunca escreva segredos, dados reais de pacientes ou credenciais em código, fixtures ou artefatos.
10. Marcar `tasks.md` faz parte do commit do grupo, para o progresso sobreviver a uma sessão nova.
11. Respeite o `forja/config.yaml`: os fatos de `context` e as restrições de `rules.tasks` valem durante a implementação; não provam conclusão e não são copiados para o código.
12. Delegação: tarefas independentes podem ir para subagentes só quando tocam arquivos disjuntos (ver "Trabalho em paralelo"); nunca dois subagentes no mesmo arquivo, nunca resultado de subagente junto sem revisão.
13. Depois de um grupo longo lembre o usuário do `/compact` (ver `compacto`); o estado já está no disco.
14. Se o código já cumpre uma tarefa, mostre a evidência, marque e diga isso; não reescreva código que funciona.
15. Relate bloqueios quando acontecem, com o id da tarefa, o que foi tentado e a decisão necessária.

## Trabalho em paralelo
Divida só quando tudo isto vale: as tarefas estão em grupos diferentes, ou no mesmo grupo sem ordem entre elas; as listas de arquivos (da seção 1 do impact.md e do texto da tarefa) não se sobrepõem; nenhuma é `⚠ confirmar`; cada uma tem verificação própria. Então:
- Dê a cada subagente um contexto novo: o texto da tarefa, os cenários da spec relevantes, as decisões do design, o nome da skill dona e os caminhos dos arquivos. Use `testador` para trabalho de teste primeiro numa tarefa (ele escreve só arquivos de teste) e `cacador-falhas` para uma verificação que falha sem causa óbvia (ele relata, não corrige).
- Peça a cada um os arquivos alterados e a saída da verificação. Rode a verificação você mesmo, revise o diff e só então marque e commite. Se dois resultados tocarem o mesmo arquivo, pare e junte à mão com o usuário.

## Exemplo
```markdown
## Aplicando: add-reagendamento-whatsapp (rigor: padrao)
Usando a mudança: add-reagendamento-whatsapp  (para trocar: /forja:aplicar <outra>)
Progresso: 3/9 tarefas · próximo: 2.1
Branch: mudanca/add-reagendamento-whatsapp (já criada)

Tarefa 2.1/9: Endpoint POST /agendamentos/{id}/reagendar — verificação: teste do cenário "horário ocupado" (skill: api-design)
- skill dona carregada: api-design; teste vermelho escrito em tests/reagendar.test.ts
- verificação: `npm test -- reagendar` → 4 passed, 0 failed
- [x] 2.1 marcada

Grupo 2 concluído · commit: feat(agenda): reagendar consulta pela API (tarefas 2.1-2.3)
⏸ Pausa: a tarefa 3.1 pede nova coluna `reagendado_em`, mas o design.md não prevê. Opções: 1) atualizar design e impact (recomendado) 2) adiar a coluna 3) outra.
```

## Anti-padrões
- Marcar caixas em lote no fim, ou porque "o código parece certo".
- "Melhorar" o plano no meio do caminho sem avisar; ou corrigir o artefato à mão em vez de `mudanca atualizar`.
- Pular a skill dona ("é só uma migração") e quebrar as regras dela.
- Reduzir um cenário da spec para o código passar.
- Um commit gigante no fim; ou um commit por marcação.
- Rodar a suíte inteira só no fim em vez da verificação de cada tarefa.
- Deixar subagentes editarem arquivos sobrepostos ou juntar o resultado sem revisar.
- Criar a branch ou commitar sem o sim do usuário.

## Encaminhamentos
- `mudanca` — status da mudança e `atualizar` quando o plano está errado.
- `planejar`, `impacto`, `especificar` — donos de tarefas, impacto e specs; devolva defeitos reais.
- `tdd` — o ciclo vermelho-verde-refatorar em toda tarefa de comportamento.
- A skill dona de cada tarefa (`migracoes-banco`, `api-design`, `auth`, ...).
- `diagnosticar` — quando uma verificação falha e a causa não é óbvia.
- `git-seguro`, `github` — branch `mudanca/<nome>`, commits e depois o PR.
- `verificar` (modo mudança) e depois `arquivar` — os próximos passos quando todas as tarefas estão marcadas.
- `progresso-marcos` — registro de progresso, quando o projeto tem um.

## Fontes
- [OpenSpec: openspec-apply-change](https://github.com/Fission-AI/OpenSpec/blob/main/skills/openspec-apply-change/SKILL.md) (MIT, Fission AI; lido) — selecionar a mudança, ler os arquivos de contexto, laço com edições mínimas, condições de pausa, nunca reduzir comportamento especificado, marcar só quando completo; as partes de CLI foram trocadas por leitura de arquivos.
- [OpenSpec: openspec-verify-change](https://github.com/Fission-AI/OpenSpec/blob/main/skills/openspec-verify-change/SKILL.md) (MIT, Fission AI; lido) — o que o verify espera, para o apply deixar evidência que ele consiga checar.
- [OpenSpec: docs/opsx.md](https://github.com/Fission-AI/OpenSpec/blob/main/docs/opsx.md) (MIT, Fission AI; lido) — o modelo fluido de "ações sobre uma mudança": o apply pode atualizar artefatos.
- [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/) — formato da mensagem de commit por grupo de tarefas.
- Mantido do `implementar-plano` removido (skill própria anterior, de github/spec-kit, obra/superpowers e addyosmani/agent-skills, MIT): prova antes de marcar, condições de parada, delegação com arquivos disjuntos e revisão, relato de bloqueios no momento em que acontecem.
