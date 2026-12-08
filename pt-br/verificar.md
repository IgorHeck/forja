> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/verificar/SKILL.md`; este texto nunca é carregado pelo Claude.

# Verificação antes de concluir

O último portão antes de qualquer afirmação de sucesso. O resultado: um relatório que diz exatamente quais checagens rodaram, o que imprimiram e quais não puderam rodar.

## Quando usar
- Antes de dizer "pronto", "corrigido", "passando" ou "funciona", e antes de commitar, fazer push ou abrir um PR.
- Depois que um agente ou subagente relata sucesso (verifique de forma independente).
- No fim de cada etapa de um plano, antes de começar a próxima.

**Não serve para:** descobrir por que algo falha (`diagnosticar`); julgar o desenho (`revisar`); prontidão para produção, migrações e rollback (`lancar`); auditoria de segurança profunda (`seguranca`).

## Modos de uso
- **Padrão (verificação de conclusão):** o fluxo abaixo, sobre a árvore de trabalho atual.
- **Modo mudança:** quando o usuário nomeia uma mudança ou diz "verificar a mudança", ou quando o `aplicar` terminou todas as tarefas. Roda as fases padrão e depois o checklist da mudança em `references/modo-mudanca.md`. É consultivo: relata, nunca edita artefatos, implementa nem arquiva.

## Princípios centrais
1. Evidência antes de afirmações: uma afirmação só vale com um comando executado neste turno e sua saída lida.
2. Confiança não é evidência; "deve funcionar" significa que não foi executado.
3. Uma checagem que não pôde rodar é informada como não verificada, nunca pulada em silêncio.
4. Um comando diferente prova uma afirmação diferente: lint não prova o build, build não prova comportamento.
5. O verificador não confia no que não viu: relatos de agentes são conferidos contra o diff real.

## Fluxo de trabalho
1. Detecte os comandos a partir do projeto: scripts do `package.json`, `Makefile`, workflow de CI (`.github/workflows`), wrappers do Maven/Gradle, `pyproject.toml`, `go.mod`, `*.csproj`. Use os nomes do próprio projeto; não invente scripts. Atalho: `node "${CLAUDE_PLUGIN_ROOT}/scripts/forja-check.mjs" --simular` lista o que a forja rodaria por módulo (monorepos inclusive); sem `--simular` ele roda build, tipos, lint, testes, varredura de segredos, varredura de restos de depuração e diff, e imprime a tabela de relatório abaixo (`--cobertura` acrescenta cobertura, `--continuar` não para no primeiro vermelho, `--json` para máquinas). Compare o plano dele com o CI e acrescente o que o CI roda e ele não viu.
2. Dimensione pelo nível de gasto: e2e e cobertura rodam no `alto`, nas jornadas afetadas no `medio`, só a pedido no `baixo`; as fases principais sempre rodam. Rode as fases nesta ordem, cada uma completa e recente, parando para informar no primeiro vermelho quando as fases seguintes dependem dele: estado da instalação, build, checagem de tipos, lint, testes unitários, testes de integração ou e2e (se existirem e rodarem), busca de segredos, revisão do diff.
3. Leia a saída inteira e o código de saída, conte as falhas, não confie só na linha de resumo.
4. Confira a afirmação em si: para uma correção de bug, execute o sintoma original; para uma funcionalidade, percorra os critérios de aceite linha a linha contra a especificação ou o plano.
5. Revise o diff (`git status`, `git diff`): só os arquivos pretendidos mudaram, sem restos de debug, sem arquivos soltos, sem segredos.
6. Emita o relatório.

## Fluxo de trabalho (modo mudança)
1. Selecione a mudança (nome dado, inferido, a única ativa em `forja/changes/`, ou pergunte) e anuncie `Usando a mudança: <nome>`. Leia todos os artefatos do disco.
2. Rode o fluxo padrão (passos 1-5) para as fases de código terem evidência recente.
3. Percorra `references/modo-mudanca.md` em ordem: **Completude** (tarefas feitas, cobertura das specs por seção do delta), **Correção** (requisito para evidência de implementação como `caminho:linha`, cenários cobertos por testes), **Coerência** (aderência ao design, padrões de código), depois **Cobertura do impacto** (toda linha do impact.md tem tarefa ou decisão explícita) e **Cobertura de documentação** (a tabela de docs tem dono, os docs prometidos mudaram).
4. Classifique cada achado como CRÍTICO (bloqueia o arquivamento: tarefa aberta, requisito não encontrado, comportamento removido ainda presente, impacto crítico/alto sem tarefa), AVISO (convém corrigir: divergência, cenário sem teste, design não seguido) ou SUGESTÃO (desvio de padrão, lacunas pequenas). Todo achado tem uma recomendação concreta com `caminho:linha` quando possível.
5. Respeite omissões intencionais (`skip_specs`, `leve`, sem design): essas checagens são Não se aplica, não falhas. Uma checagem com evidência inutilizável é Não verificado, com o motivo.
6. Emita o relatório da mudança abaixo. Sugira `aplicar` para tarefas CRÍTICAS, `mudanca atualizar` para defeitos de artefato e depois `arquivar` quando não houver CRÍTICO.

Formato do relatório da mudança, no idioma da configuração:

```markdown
## verificar — mudança <nome>
| Dimensão | Estado |
| --- | --- |
| Completude | 8/9 tarefas · 5/6 requisitos com evidência |
| Correção | 5/6 requisitos mapeados · 9/11 cenários cobertos |
| Coerência | design seguido · 1 desvio de padrão |
| Impacto | 7/8 linhas com tarefa |
| Documentação | 2/3 linhas com dono |
**Resultado:** N crítico(s), N aviso(s), N sugestão(ões)
### CRÍTICO
1. Tarefa 3.2 aberta — concluir ou marcar se já implementada (tasks.md:14)
### AVISO
1. Cenário "horário ocupado" sem teste — adicionar teste em tests/reagendar.test.ts
### SUGESTÃO
1. Nome de arquivo foge do padrão: src/Reagendar.ts → src/reagendar.ts
**Avaliação:** corrigir os críticos antes de arquivar | pode arquivar com ressalvas | pronto para arquivar
```

## Regras
1. Nunca escreva "funciona", "pronto", "corrigido" ou "todos os testes passam" sem o comando e o resultado na mesma mensagem. Palavras como "deve", "provavelmente", "parece" são proibidas no status final.
2. Rode o comando completo, não um parcial: um único arquivo de teste não prova a suíte.
3. Uma fase que não pode rodar (sem script, banco ausente, sem rede, sem credenciais) é `NÃO VERIFICADO` com o motivo. O status geral pode ser, no máximo, `PASSOU PARCIAL`.
4. Nunca marque uma fase como aprovada a partir de uma execução anterior ou do CI de um commit mais antigo; o código pode ter mudado.
5. Um teste de regressão é verificado em vermelho-verde: com a correção revertida ele deve falhar, com a correção restaurada deve passar.
6. Busca de segredos: procure no diff e nos arquivos novos por chaves privadas, tokens e conteúdo de `.env` (por exemplo `git diff` filtrado por `BEGIN PRIVATE KEY`, `AKIA`, `sk_live`, `password=`), e use `gitleaks` ou `git-secrets` quando instalados. Qualquer ocorrência é FALHOU e o valor nunca é impresso por inteiro.
7. Não corrija falhas dentro desta skill além de formatação trivial; informe-as e passe para `diagnosticar`. Se corrigir, rode todas as fases de novo.
8. Quando um subagente diz que terminou, confira o `git diff` e rode você mesmo os comandos.
9. Nunca "verifique" produção ou um serviço externo pago com chamadas reais; use homologação, modo de teste ou informe NÃO VERIFICADO e pergunte ao usuário.
10. Nunca pule hooks ou checagens (`--no-verify`) para obter um resultado verde.
11. Formato do relatório, no idioma do usuário:

```markdown
## verificar — relatório
**Resultado:** PASSOU | FALHOU | PASSOU PARCIAL
| Fase | Comando | Resultado | Evidência |
| --- | --- | --- | --- |
| Build | `npm run build` | PASSOU | exit 0 |
| Tipos | `npx tsc --noEmit` | FALHOU | 3 erros, src/a.ts:12 |
| Testes | `npm test` | NÃO VERIFICADO | banco de teste indisponível |
**Requisitos:** <critério> — atendido | não atendido | não verificado
**Próximo passo:** <uma linha>
```

12. No modo mudança o relatório é consultivo: nunca edite artefatos, marque tarefas, implemente correções nem arquive daqui; um artefato opcional ausente não é um achado.
13. No modo mudança todo CRÍTICO ou AVISO cita a linha do artefato (requisito, cenário, tarefa, linha do impacto) e a evidência no código ou a ausência dela; "não encontrado" significa que a busca foi feita e os termos buscados são nomeados.

## Anti-padrões
- "O linter passou, então compila."
- Informar o último CI verde do commit anterior.
- Rodar só os testes que você escreveu para esta mudança e chamar a suíte de verde.
- Confiar em "o agente disse que passou".
- Expressar satisfação ("Perfeito!") antes de ler a saída.
- Commitar primeiro e verificar depois.
- No modo mudança: inventar um artefato de design ou spec que o rigor dispensou, ou tratar uma ocorrência de palavra em `forja/` ou nos docs como evidência de implementação.

## Handoffs
- Para `diagnosticar`: qualquer FALHOU cuja causa não seja óbvia.
- Para `revisar`: o passo 8 é uma checagem leve do diff; uma revisão de verdade é aquela skill.
- Para `lancar`: depois de PASSOU, o checklist de deploy.
- Para `git-seguro`: commit e push após um relatório verde.
- Para `arquivar`: depois do modo mudança sem CRÍTICO; para `aplicar` e `mudanca atualizar`: tarefas CRÍTICAS e defeitos de artefato.
- De `tdd`, `aplicar`, `desembaracar`: cada etapa termina aqui.
- Para `corrigir-build` (agente `resolvedor-build`): build ou checagem de tipos vermelhos; para `cobertura-testes`: cobertura abaixo do gate combinado.
- O agente `verificador` roda esta skill num contexto limpo; `scripts/forja-check.mjs` é o motor determinístico dela e compartilha os padrões de segredos e de depuração com os hooks `bash-guard`, `edit-guard` e `stop-check` (`scripts/lib/patterns.mjs`).

## Fontes
- [Superpowers: verification-before-completion](https://github.com/obra/superpowers) (MIT; clone local novos/obra_superpowers) — lei de ferro, função de portão, tabela de falhas comuns; parafraseado.
- [ECC: verification-loop](https://github.com/affaan-m/ECC) (MIT; clone local repos/affaan-m_ECC) — lista de fases e ideia do relatório PASSOU/FALHOU.
- [Git: documentação do git-diff](https://git-scm.com/docs/git-diff) — revisar o diff da árvore de trabalho.
- [OpenSpec: openspec-verify-change](https://github.com/Fission-AI/OpenSpec/blob/main/skills/openspec-verify-change/SKILL.md) (MIT, Fission AI; lido) — as três dimensões (completude, correção, coerência), severidades CRÍTICO/AVISO/SUGESTÃO, tratamento de REMOVED/RENAMED, postura consultiva; as checagens de Impacto e de Documentação são acréscimos do forja.
- [GitHub Actions: sintaxe de workflow](https://docs.github.com/en/actions/writing-workflows/workflow-syntax-for-github-actions) — onde ficam os comandos de CI do projeto (página não buscada nesta sessão; questão em aberto).


---

# Referência: checklist do modo mudança (`references/modo-mudanca.md`)

Entrada: a pasta da mudança `forja/changes/<nome>/` e a árvore de trabalho. Saída: o relatório da mudança do `SKILL.md` (placar + CRÍTICO / AVISO / SUGESTÃO). Só consultivo: não implementa, não arquiva, não edita artefatos. Respeite omissões intencionais (`skip_specs: true`, rigor `leve`, sem design): marque essas checagens como **Não se aplica**, nunca invente o artefato ausente para obter um relatório limpo. **Não verificado** é para checagens aplicáveis cuja evidência falta ou é inutilizável (artefato ilegível, nenhum requisito interpretado, nenhum código alterado identificável); diga o motivo. O estado dos artefatos vem dos arquivos: feito = existe, não vazio, sem `<!-- TODO`.

## 0. Carregar
1. Selecione a mudança (nome, ou inferida, ou a única ativa, ou pergunte) e anuncie `Usando a mudança: <nome>`.
2. Leia do disco: `.forja.yaml`, `proposal.md`, `specs/**/spec.md` (delta), `impact.md`, `design.md`, `tasks.md`, `forja/config.yaml` e as specs principais em `forja/specs/` de toda capacidade citada num delta.
3. Identifique o código alterado: `git diff <base>...HEAD --stat` para a branch `mudanca/<nome>` (base = branch padrão), mais `git status`. Se nada for identificável, marque as checagens de padrão de código e de design como Não verificado.
4. Rode os comandos do fluxo padrão (build, tipos, lint, testes) quando o usuário pediu a verificação completa; senão cite a última evidência mostrada pelo `aplicar` só se foi produzida nesta sessão, caso contrário marque Não verificado.

## 1. Completude
| Checagem | Como | Achado se falhar |
| --- | --- | --- |
| Tarefas concluídas | Conte `- [x]`/`- [X]` sobre todas as linhas `- [ ]`/`- [x]` do `tasks.md`; outras marcas não são feitas. Nenhuma caixa: Não verificado | CRÍTICO por tarefa aberta: "Concluir a tarefa X" ou "marcar como feita se já implementada" |
| Artefatos presentes | proposta e tarefas sempre; specs, impact, design conforme o rigor e o `.forja.yaml` exigem | AVISO por artefato obrigatório ausente |
| Cobertura das specs, ADDED/MODIFIED | para cada requisito procure no código evidência (rotas, funções, configuração, textos de UI) | CRÍTICO "Requisito não encontrado: <nome>" |
| Cobertura das specs, REMOVED | leia o requisito de base em `forja/specs/<capacidade>/spec.md` (ou no arquivo/histórico do git se já sincronizado); procure o comportamento que deve ter sumido | CRÍTICO "Requisito removido ainda implementado: <nome>" com arquivo:linhas; sem base utilizável: Não verificado, nunca contado como aprovado |
| Cobertura das specs, RENAMED | confira que o requisito TO mantém o comportamento de base; não exija renomear identificadores no código; pule se o nome TO também está em MODIFIED | CRÍTICO "Requisito renomeado sem o comportamento: <TO>" |

## 2. Correção
| Checagem | Como | Achado |
| --- | --- | --- |
| Requisito para implementação | para cada requisito ADDED/MODIFIED registre a evidência como `caminho:linha`; compare o código com a intenção do requisito e com o texto MODIFIED, não o antigo | AVISO "Implementação pode divergir da spec: <detalhe>" |
| Cobertura de cenários | para cada `#### Scenario:` sob ADDED/MODIFIED: a condição é tratada no código e há teste que a cita ou exercita | AVISO "Cenário sem cobertura: <nome>"; sem teste e sem código: CRÍTICO quando o requisito envolve segurança, dinheiro ou dados |
| Deltas só de remoção ou só de renomeação | Mapeamento de requisitos e Cobertura de cenários são Não se aplica; as checagens REMOVED/RENAMED da Completude são a evidência | |
| Evidência de verificação | as `verificação:` das tarefas que podem ser reexecutadas barato são reexecutadas agora | AVISO quando uma marcação não tem evidência reproduzível |

## 3. Coerência
| Checagem | Como | Achado |
| --- | --- | --- |
| Aderência ao design | extraia cada decisão do `design.md` ("Decisões") e confira que o código a segue (biblioteca, fronteira, forma dos dados, padrão). Sem design: Não se aplica. Design vazio: Não verificado | AVISO "Decisão de design não seguida: <decisão>" com as opções: mudar o código ou atualizar o design.md por `mudanca atualizar` |
| Consistência de padrões de código | código novo contra os padrões do projeto: nomes de arquivo, layout de pastas, estilo, tratamento de erros, as regras do `config.yaml` | SUGESTÃO "Desvio de padrão: <detalhe>" |
| Escopo | o diff toca só os arquivos da seção 1 do impact.md mais testes e docs citados nas tarefas | AVISO para arquivos sem explicação |

## 4. Cobertura do impacto (acréscimo do forja)
| Checagem | Como | Achado |
| --- | --- | --- |
| Toda linha das seções 1 e 2 do impact.md tem tarefa ou decisão explícita (design, "fora do escopo", resposta do usuário) | cruze as linhas do impacto com o tasks.md | CRÍTICO para severidade crítico/alto; AVISO para médio; SUGESTÃO para baixo |
| Tarefas dos setores incluídas | cada item de "Tarefas a incluir" da seção 3 existe no tasks.md | AVISO por item ausente |
| Itens de dados e migração (seção 4) e segurança (seção 5) implementados | evidência por item; migrações reversíveis conforme `migracoes-banco` | CRÍTICO quando ausente em dados ou segurança |
| Testes necessários (seção 6) existem | testes dos cenários citados | AVISO |
| Linhas marcadas "a confirmar" | liste como abertas | SUGESTÃO |
| Implantação e reversão (seção 8) | existe como tarefa ou nota para o `lancar` | AVISO |

## 5. Cobertura de documentação (acréscimo do forja)
| Checagem | Como | Achado |
| --- | --- | --- |
| A tabela de docs (seção 7) tem dono | cada linha mapeia para uma tarefa ou para o passo de arquivar (o `arquivar` fará) | SUGESTÃO quando deixada para o arquivamento; AVISO se uma linha aponta docs que as tarefas dizem estar prontos mas o arquivo não mudou |
| Docs prometidos nas tarefas mudaram no diff | `git diff --stat -- docs README.md` | AVISO por doc ausente |
| Variáveis de ambiente, comandos, endpoints e runbooks novos citados em docs ou tarefas | busque no diff por novas variáveis, rotas e scripts | AVISO se não documentados em lugar nenhum |
| Fonte da nota de versão | a proposta tem Por quê / O que muda | SUGESTÃO se vazio |

## 6. Relatório e prontidão para arquivar
Conte os achados por dimensão. Avaliação final: algum CRÍTICO: "N problema(s) crítico(s): corrigir antes de arquivar"; só AVISO: "sem críticos, N avisos: pode arquivar com ressalvas"; nenhum: "tudo certo, pronto para arquivar". Checagens Não verificado são listadas com o motivo e não bloqueiam, só limitam o relatório. Passe os itens CRÍTICOS para o `aplicar` (tarefas) ou `mudanca atualizar` (artefatos), e falhas de causa desconhecida para `diagnosticar`.
