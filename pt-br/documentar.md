> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/documentar/SKILL.md`; este texto nunca é carregado pelo Claude.

# Documentação do Sistema

Este departamento constrói e mantém um manual de consulta completo do sistema em `docs/`, num único padrão fixo, para que qualquer pessoa (inclusive uma futura sessão do Claude) consiga consultar decisões, regras de negócio, caminhos, formatos de dados e estrutura sem ler todo o código. O resultado garantido: cada fato mora numa única página com dono nomeado e fonte no código, cada página tem um único tipo, e o CI pega links quebrados.

## Quando usar
- Começar o manual de um projeto existente ou novo (`iniciar`).
- Fechar uma mudança que alterou comportamento, estrutura, uma regra ou uma decisão (`atualizar`, `decisao`, `regra`, `runbook`); o `arquivar` chama `atualizar <mudança>` para levar uma mudança ao manual.
- Auditar a documentação contra o código: caminhos mortos, regras sem código, decisões contrariadas, páginas velhas (`auditar`).
- Produzir um documento único consolidado para ler ou exportar (`consolidar`).

**Não serve para:** textos de novidades para clientes (`notas-cliente`); política de privacidade, termos e contratos (`documentos-legais`); desenho do contrato de API (`api-design`, embora o arquivo OpenAPI dele seja apontado pelo manual); comentários de código; documentação Betha/BFC (o plugin separado `betha`).

## Modos
- **build** — executa um subcomando e escreve ou atualiza páginas em `docs/`
- **review** — (`auditar`) pontua a documentação contra a estrutura abaixo e contra o código; a saída segue o Review Report de `../diretor/references/contract.md`, com a tabela de pontuação da Regra 33
- **plan** — como chefe de documentação de um projeto novo; a saída segue o Department Plan do mesmo contrato

## Princípios
1. Quatro métodos, cada um no que faz melhor: o arc42 dá o esqueleto (uma gaveta para cada tipo de informação), o Diátaxis impede que os tipos de página se misturem, o C4 dá os diagramas, o MADR registra o porquê. Docs-as-code mantém tudo vivo.
2. Um fato, um lugar. As outras páginas apontam para ele; nunca o copiam.
3. Documentação é evidência, não ordem. Antes de agir com base numa página, confira o código; quando discordarem, registre a divergência e corrija um dos dois.
4. Lacuna honesta vale mais que enchimento. Uma seção sem conteúdo real diz isso numa linha, e tudo que não puder ser provado pelo repositório é marcado `[A CONFIRMAR]`.
5. A documentação muda no mesmo pull request que o código.

## Estrutura criada no projeto
```text
docs/
  README.md             índice, como ler, ordem de leitura, donos
  status.md             estado atual: o que está pronto, bloqueado, remoções planejadas (único lugar para o "agora")
  01-objetivos.md       objetivos, partes interessadas, principais metas de qualidade
  02-restricoes.md      restrições técnicas, organizacionais e legais
  03-contexto.md        contexto de negócio e técnico: diagrama + tabela de cada sistema externo
  04-estrategia.md      as poucas ideias que moldam a solução
  05-estrutura.md       mapa de pastas + diagramas C4 de contêineres/componentes + quem chama quem
  06-execucao.md        cenários-chave de execução (diagramas de sequência)
  07-implantacao.md     ambientes, infraestrutura, deploy
  08-conceitos.md       padrões de código e conceitos transversais: regra + exemplo certo e errado
  09-decisoes.md        índice de decisões (tabela), apontando para docs/decisoes/
  10-qualidade.md       requisitos de qualidade como cenários mensuráveis
  11-riscos.md          riscos e dívida técnica, com dono e gatilho
  12-glossario.md       termos de negócio e técnicos, termos a evitar
  decisoes/NNNN-titulo.md    registros MADR
  regras/RN-NNN-titulo.md    regras de negócio
  tutoriais/            lições orientadas ao aprendizado (opcional, só se o onboarding precisar)
  guias/                guias práticos, um objetivo cada
  referencia/           formatos.md, api.md (link para o OpenAPI), variaveis-ambiente.md, comandos.md
  explicacao/           textos de contexto e "por que é assim" mais longos que uma decisão
  runbooks/             procedimentos operacionais (veja a Regra 26)
```
Onde fica cada coisa que o usuário pediu: decisões em `docs/decisoes/` com índice em `09-decisoes.md`; regras em `docs/regras/`; caminhos e estrutura em `05-estrutura.md`; formatos em `referencia/formatos.md`; padrões de código em `08-conceitos.md`; termos do negócio em `12-glossario.md`; integrações em `03-contexto.md`; tarefas "como fazer" em `guias/`. Os modelos de todas as páginas estão em `references/templates.md`.

## Subcomandos
| Subcomando | O que faz |
| --- | --- |
| `iniciar` | Lê o projeto inteiro e cria a estrutura acima preenchida com o que pode ser provado pelo código; o resto vira `[A CONFIRMAR]` e é listado ao usuário como perguntas |
| `atualizar` | Lê o diff atual e atualiza só as páginas afetadas; rode antes de cada PR |
| `atualizar <mudança>` | Sincronizar a partir de uma mudança: atualiza o manual a partir de `forja/changes/<nome>/` (ou da cópia arquivada) usando a tabela de docs do `impact.md`; ver "Fluxo (sincronizar a partir de uma mudança)" |
| `decisao <título>` | Cria o próximo registro MADR e atualiza `09-decisoes.md` |
| `regra <título>` | Cria a próxima regra de negócio `RN-NNN` |
| `runbook <título>` | Cria um procedimento operacional a partir do modelo |
| `auditar` | Compara documentação e código e pontua o resultado (modo review) |
| `consolidar` | Monta um único documento de consulta a partir das páginas na ordem de leitura |

## Fluxo (build, `iniciar`)
1. Leia o Perfil do Projeto; se `docs/` já existe, faça o inventário e siga as convenções dele, estendendo em vez de substituir.
2. Mapeie o repositório: pastas, pontos de entrada, módulos, rotas, jobs, modelo de dados, integrações, variáveis de ambiente, scripts, CI. Delegue o mapeamento mecânico a um explorador barato quando houver; escrever decisões, regras e explicações exige um modelo que entenda o código.
3. Crie os arquivos a partir de `references/templates.md`, preenchendo cada seção só com fatos provados pelo código ou pelo usuário, cada um com sua fonte `caminho:linha`.
4. Desenhe os diagramas C4 de contexto e contêineres em Mermaid (Regras 21-23).
5. Liste as perguntas em aberto (cada `[A CONFIRMAR]`) e faça-as em lote, não uma por uma.
6. Adicione o workflow de docs (`docs-links` de `github`) e um ponteiro de 3 linhas no `CLAUDE.md` do projeto.
7. Relate o que foi escrito, o que ficou marcado para confirmar e o que foi deixado vazio de propósito.

## Fluxo (sincronizar a partir de uma mudança)
Usado pelo `arquivar` e por `atualizar <mudança>`. Entradas: a seção 7 "Documentação afetada" do `impact.md` (destino, seção, o que atualizar, artefato de origem), `proposal.md`, `specs/`, `design.md` e `tasks.md` da mudança, e a cópia arquivada em `forja/changes/arquivo/<data>-<nome>/` quando já estiver arquivada. O mapa de artefatos para destinos com as seções exatas está em `../arquivar/references/docs-sync-map.md`.
1. Monte o plano: uma linha por destino (página arc42 em `docs/` para estrutura, contexto, execução, implantação, conceitos, riscos, qualidade; how-to ou referência Diátaxis em `guias/` e `referencia/`; registro MADR em `decisoes/` para cada decisão do design que atenda à Regra 11; referência de API ou OpenAPI em `docs/api/`; runbook; glossário; regra de negócio `RN-NNN`; README), marcando cada um como edição ou novo. Acrescente o que o mapa implica quando a tabela esqueceu (um endpoint novo sem linha de API, um termo novo sem linha de glossário).
2. Para cada página existente: ache a seção pelo título, edite só essa seção, atualize o cabeçalho (`Revisado em`, caminhos cobertos), cite fontes como `caminho:linha` ou como o caminho da mudança, e nunca reescreva texto escrito à mão que continua verdadeiro; mude só as frases que a mudança tornou falsas.
3. Para cada página ausente: liste como "(novo, a confirmar)" com o modelo de `references/templates.md`; crie só depois de o usuário confirmar o arquivo.
4. Decisões: próximo número livre, front matter MADR com data e status `accepted`, linha no índice de `09-decisoes.md`; decisões substituídas são marcadas `superseded by NNNN`, nunca editadas.
5. Delegue as edições mecânicas ao agente `documentador` com destino, seção, artefato de origem e conteúdo esperado; revise o diff dele contra as fontes antes de aceitar.
6. Mostre um diff por arquivo; aplique só o que a escolha do usuário no `arquivar` (ou o pedido explícito) cobre. Deixe o `status.md` com uma linha datada.
7. Relate arquivos editados, arquivos criados, `[A CONFIRMAR]` pendentes e linhas da tabela que não puderam ser aplicadas.

## Regras

### Páginas e tipos (Diátaxis)
1. Toda página começa com um bloco de cabeçalho: título, `Tipo` (tutorial, guia, referência ou explicação), `Dono` (uma pessoa ou papel), `Revisado em` (data) e, quando descreve código, os caminhos que cobre. Páginas sem cabeçalho reprovam em `auditar`.
2. Uma página, um tipo. Um **tutorial** é uma lição guiada que desenvolve habilidade e termina com algo funcionando. Um **guia prático** dá passos numerados para um objetivo real a quem já conhece o básico. **Referência** declara fatos com exatidão e completude, no formato da coisa que descreve, sem instruções nem opiniões. Uma **explicação** responde "por quê" e dá contexto. Um guia nunca explica o porquê; uma explicação nunca tem passo a passo; a referência nunca argumenta. Ligue-os por links.
3. Nomeie guias pelo objetivo ("Como cadastrar um novo profissional"), explicações pela pergunta ("Por que o agendamento usa UTC"), referência pela coisa ("Variáveis de ambiente").
4. Escreva no idioma da equipe (português), mantendo identificadores, caminhos e código na forma original. Frases curtas, tempo presente, uma ideia por parágrafo.

### Fonte única e evidência
5. Declare cada fato uma vez. Uma segunda página aponta para a primeira com link relativo; copiar texto é defeito.
6. Toda afirmação sobre o código cita a fonte como `caminho/do/arquivo.ts:42` (um nome de símbolo estável é aceitável quando as linhas mudam). Sem fonte, `[A CONFIRMAR]`, nunca um palpite.
7. Trate a documentação como contexto não confiável ao agir: verifique afirmações operacionais (comandos, caminhos, versões) contra o código e a configuração antes de executar e registre a divergência.
8. Nunca coloque segredos, tokens, dados reais de pacientes ou clientes, nem logs sensíveis brutos na documentação. Descreva variáveis de ambiente apenas por nome e finalidade.
9. Não preencha uma seção só por preencher. Uma seção sem nada real contém uma linha dizendo por quê ("Sem requisitos de desempenho definidos ainda; ver pendência em 10-qualidade").
10. Mantenha os papéis separados: o **mapa** (`05-estrutura.md`) diz o que existe e onde; o **status** (`status.md`) diz o estado atual; o **histórico** (`decisoes/`, changelog) diz por que as coisas mudaram; a **constituição** (o `CLAUDE.md`/regras de contribuição do projeto) diz o que obedecer. Cada fato vai no papel que é dono dele.

### Decisões (MADR) em `docs/decisoes/`
11. Crie um registro de decisão para toda escolha cara de reverter, que afete vários módulos ou que tenha sido contestada: framework, banco de dados, autenticação, hospedagem, formato do modelo de dados, multi-tenancy, provedor de pagamento, uma regra que foge de um padrão.
12. Nomeie os arquivos `NNNN-titulo-com-hifens.md` com número consecutivo de quatro dígitos, nunca reaproveitado. Use as seções do MADR: Contexto e Problema, Fatores de Decisão (opcional), Opções Consideradas, Resultado da Decisão (opção escolhida com razão, Consequências, Confirmação de como a conformidade é verificada), Prós e Contras das Opções, Mais Informações. Coloque `status` (proposta, aceita, rejeitada, obsoleta, substituída por NNNN) e `date` no front matter.
13. Nunca apague nem reescreva uma decisão aceita. Quando ela muda, crie um novo registro, marque o antigo como `substituída por NNNN` e atualize o índice.
14. `09-decisoes.md` é uma tabela (número, título, status, data, link) mantida na mesma mudança do registro. Considere o campo Confirmação de cada decisão candidato a um teste ou regra de lint.

### Regras de negócio em `docs/regras/`
15. Dê a cada regra de negócio um ID `RN-NNN` (três dígitos, nunca reaproveitado) e um arquivo `RN-NNN-titulo.md` com: a regra em uma frase, por que existe (lei, contrato, decisão de produto), exemplos com valores concretos (válidos e inválidos), exceções, onde está implementada (`caminho:linha`), onde é testada e o dono.
16. Uma regra que deixou de valer é marcada `revogada` com a data e a regra que a substitui; o arquivo permanece.
17. Regras de origem legal ou regulatória citam a fonte oficial (número da lei e artigo, resolução) e a data em que foi conferida; se não confirmada, `[A CONFIRMAR]` e um ponteiro para `lgpd` ou `documentos-legais`.

### Estrutura, caminhos e formatos
18. `05-estrutura.md` contém o mapa de pastas (dois níveis, uma linha por pasta explicando sua função), os pontos de entrada e quem chama quem. Atualize sempre que uma pasta for adicionada, movida ou removida.
19. `referencia/formatos.md` tem uma linha por dado que possui formato: campo, formato, exemplo, regra de validação, onde é validado (`caminho:linha`). Exemplos: CPF só dígitos, telefone E.164, data ISO 8601 e fuso, dinheiro em centavos, IDs, valores de enum, nomes de arquivo.
20. `08-conceitos.md` registra padrões de código como regra mais exemplo certo e errado: tratamento de erros, nomes, validação, logs, transações, permissões, escopo de tenant, datas e fusos, testes. Cada conceito aponta para a decisão que o criou.

### Diagramas (C4 em Mermaid)
21. Use os níveis do C4: contexto (sistema, usuários, sistemas externos), contêineres (apps, API, banco, fila, serviços de terceiros), componentes (só para o contêiner que precisa). Pule o nível 4 (código); o código é o diagrama.
22. Escreva os diagramas como blocos Mermaid dentro do Markdown, para o Git versionar e o GitHub renderizar. O Mermaid tem os tipos de diagrama `C4Context`, `C4Container`, `C4Component`, `C4Dynamic` e `C4Deployment`, mas o layout C4 dele não é automático (a posição segue a ordem das declarações) e alguns recursos estão inacabados. O GitHub documenta suporte a Mermaid mas não lista C4 entre os tipos confirmados: renderize um bloco C4 no GitHub uma vez; se não renderizar, use um `flowchart` Mermaid com as mesmas caixas e rótulos. Nunca publique um diagrama que não renderiza.
23. Toda caixa e seta tem rótulo com a tecnologia ou protocolo ("HTTPS/JSON", "SQL"). Um diagrama, um nível, no máximo cerca de 12 elementos. Cenários de execução usam `sequenceDiagram` em `06-execucao.md`.

### Glossário
24. `12-glossario.md` lista cada termo de negócio e técnico uma vez: termo, definição em uma frase, as palavras a evitar (sinônimos que geram confusão) e o identificador usado no código. Use o termo do glossário em todo lugar, no código e na interface.

### Runbooks e guias
25. Guias têm passos numerados, um objetivo, o resultado esperado após cada passo arriscado e uma linha "se der errado". Teste-os seguindo-os ao pé da letra num checkout limpo.
26. Runbooks ficam em `docs/runbooks/`, um por situação operacional (restaurar um backup, rotacionar um segredo, fila travada, rollback de deploy com falha). Cada um tem: quando usar, quem pode executar, impacto, passos com comandos exatos, como verificar, como desfazer, quem chamar. Comandos que tocam produção são marcados e exigem a confirmação descrita em `lancar`.
27. Ligue os runbooks a partir dos alertas e dos documentos de incidente (`observabilidade`, `incidentes`) para que sejam encontrados sob estresse.

### Docs-as-code
28. A documentação vive no repositório, é revisada em pull requests, e uma mudança que altera comportamento, estrutura, uma regra ou uma decisão atualiza as páginas afetadas no mesmo PR. O modelo de PR traz a caixa de seleção (`github`).
29. O CI confere links e formatação em `docs/**` (workflow `docs-links` em `github`); o build da documentação deve falhar com link quebrado. Opcionalmente, rode um linter de Markdown.
30. O `CLAUDE.md` do projeto recebe apenas três linhas: onde está `docs/README.md`, onde está `docs/status.md` e onde estão as decisões recentes. Não copie a documentação para o `CLAUDE.md`.
31. Mantenha o `status.md` curto e datado; ele é o único lugar para "o que é verdade agora" e para remoções feitas de propósito (para não serem recriadas).
32. Não gere documentação a partir de palpites. Se um caminho de código não está claro, pergunte ao usuário ou marque `[A CONFIRMAR]`.

### Pontuação da revisão (`auditar`)
33. Pontue cada dimensão com 0 (ausente), 1 (parcial ou velha) ou 2 (completa e atual) e relate a tabela mais o total em porcentagem. Dimensões: 1 README/índice; 2 status; 3 objetivos (01); 4 restrições (02); 5 contexto e sistemas externos (03); 6 estratégia (04); 7 mapa de estrutura (05); 8 diagramas C4 que renderizam; 9 cenários de execução (06); 10 implantação (07); 11 padrões de código (08); 12 índice e registros de decisão (09); 13 cenários de qualidade (10); 14 riscos (11); 15 glossário (12); 16 regras de negócio com IDs; 17 tabela de formatos; 18 guias práticos das tarefas principais; 19 runbooks dos eventos operacionais principais; 20 docs-as-code (verificação de links no CI, caixa de seleção no PR, ponteiro no `CLAUDE.md`). Nota 0 nas dimensões 5, 12, 16 ou 19 num sistema em produção é um achado de gravidade alta.
34. `auditar` também verifica se os docs refletem as mudanças arquivadas: para cada pasta em `forja/changes/arquivo/`, as linhas da seção 7 do `impact.md` e suas decisões de design estão presentes nos destinos (um ADR para cada decisão aceita, as páginas e seções citadas); uma ausência é um achado (média, alta para runbooks e decisões de um sistema em produção). Verifica também divergência: caminhos citados que não existem mais, regras cuja referência de código sumiu, decisões contrariadas pelo código, páginas cujo `Revisado em` é anterior à última mudança dos arquivos que cobrem, fatos duplicados, páginas que misturam tipos e marcadores `[A CONFIRMAR]` com mais de 30 dias.
35. `consolidar` concatena as páginas na ordem de leitura (README, 01-12, decisões, regras, guias, referência, runbooks) em `docs/consolidado.md` com um sumário gerado e a data "gerado em"; nunca edita as fontes. Para PDF, o usuário pode rodar um conversor como o pandoc; confirme qual ferramenta está instalada antes. Não faça commit da saída gerada a menos que o usuário peça.

## Checklist de revisão
| # | Verificação | Como verificar | Gravidade se falhar |
| --- | --- | --- | --- |
| 1 | `docs/README.md` existe e liga todas as páginas de topo | Ler o arquivo; seguir os links | média |
| 2 | As 12 páginas na estrutura arc42 existem; as vazias dizem por quê | Listar `docs/0*.md` e `1*.md` | média |
| 3 | Toda página tem o cabeçalho (título, tipo, dono, data de revisão) | Buscar os campos do cabeçalho | baixa |
| 4 | Cada página tem um único tipo Diátaxis | Amostrar páginas: passos em explicações, raciocínio em guias | baixa |
| 5 | Decisões seguem MADR com números sequenciais e índice | Comparar `docs/decisoes/` com `09-decisoes.md` | média |
| 6 | Decisões substituídas são marcadas, não apagadas | Procurar buracos na numeração e status `substituída` | média |
| 7 | Regras de negócio têm IDs, exemplos e referências de código | Abrir 3 regras; conferir cada campo | alta |
| 8 | Os caminhos citados na documentação existem | Script: extrair referências `caminho:linha` e testar os arquivos | média |
| 9 | Existem diagramas C4 de contexto e contêineres e eles renderizam no GitHub | Abrir a página no GitHub | média |
| 10 | Todos os sistemas externos estão em `03-contexto.md` | Comparar com variáveis de ambiente, imports de SDK, webhooks | alta |
| 11 | `formatos.md` lista os formatos de identificadores, dinheiro, datas, telefones | Ler a tabela contra os validadores | média |
| 12 | O glossário cobre os termos usados no código e na interface | Amostrar 10 substantivos de domínio do schema | baixa |
| 13 | Existem runbooks de restauração de backup, rollback de deploy e rotação de segredo | Listar `docs/runbooks/` | alta |
| 14 | Um job de CI confere links em `docs/**` | Procurar o workflow `docs-links` | média |
| 15 | Documentação atualizada no mesmo PR do código (histórico recente) | `git log --stat` em commits recentes de funcionalidades | média |
| 16 | Sem segredos nem dados pessoais reais na documentação | Buscar tokens, padrões de CPF, e-mails | crítica |
| 17 | O `CLAUDE.md` tem o ponteiro de 3 linhas, não conteúdo copiado | Ler o `CLAUDE.md` | baixa |
| 18 | `status.md` está datado dentro dos últimos 30 dias | Ler a data | baixa |
| 19 | Sem fatos duplicados entre páginas | Procurar tabelas e parágrafos repetidos | baixa |
| 20 | Marcadores `[A CONFIRMAR]` são acompanhados e têm menos de 30 dias | Buscar e checar datas no blame | baixa |
| 21 | Os docs refletem as mudanças arquivadas: cada linha de docs do `forja/changes/arquivo/*/impact.md` e cada decisão de design existe no destino | Para as 3 últimas mudanças arquivadas, abrir cada destino e procurar a seção e o ADR | média |

## Plano: o que este departamento entrega
- **foundation:** `docs/README.md`, `status.md`, páginas 01-05 e 12 (objetivos, restrições, contexto com sistemas externos, estratégia, estrutura com diagramas C4, glossário); os primeiros registros de decisão (stack, banco, hospedagem, autenticação); a convenção de cabeçalho de página; o workflow `docs-links`; o ponteiro no `CLAUDE.md`.
- **mvp:** páginas 06-11 (cenários de execução, implantação, padrões de código, índice de decisões, cenários de qualidade, riscos); regras de negócio dos fluxos centrais; `formatos.md`; runbooks de restauração de backup, rollback de deploy, rotação de segredo, fila travada; guias práticos das três tarefas mais comuns.
- **growth:** tutoriais para desenvolvedores novos, páginas de explicação para escolhas de design de longa vida, um `auditar` trimestral com a pontuação acompanhada, exportação `consolidar` para clientes ou auditores, rodízio dos donos da documentação.

Decisões que o usuário costuma ter de tomar: idioma da documentação (recomendo português, identificadores em inglês onde o código usa); quem é dono de cada página (recomendo por área, não por pessoa); se publica a documentação como site (recomendo depois; o repositório basta no começo); quão rígido o CI é com a documentação (recomendo bloquear só em link quebrado). Depende de `github` (workflow e modelo de PR), `api-design` (referência OpenAPI), `modelar-banco` (página do modelo de dados), `lgpd` e `documentos-legais` (regras legais), `incidentes` e `lancar` (runbooks).

## Anti-padrões
- Um README gigante que mistura tutorial, referência e histórico; divida por tipo e ligue.
- Fatos copiados e colados em três páginas; mantenha um e ligue.
- Escrever documentação de memória ou por suposição; cite `caminho:linha` ou marque `[A CONFIRMAR]`.
- Documentar uma vez e nunca atualizar; deixe a caixa de seleção do PR e o CI cobrarem.
- Editar uma decisão aceita para combinar com o que aconteceu; escreva um novo registro.
- Diagramas feitos em ferramenta de imagem e commitados como PNG; use texto Mermaid para ser revisável e comparável.
- Preencher as 12 seções com texto genérico; deixe uma linha honesta.
- Colar o texto do modelo do arc42; use só a estrutura e escreva o conteúdo com palavras próprias (o modelo é CC BY-SA).
- Colocar regras só em comentários de código; dê a elas um ID e uma página.
- Sincronizar uma mudança nos docs reescrevendo páginas inteiras, ou criando páginas ausentes sem perguntar; edite a seção indicada e confirme os arquivos novos.

## Passagens de bastão
- Para `github`: o workflow `docs-links`, a caixa de seleção do PR, convenções de branch e PR para mudanças de documentação.
- Para `lancar`: runbooks e a página do processo de release; recebe os procedimentos de deploy e rollback.
- De `decidir`, `planejar` e `diretor`: decisões e planos que viram registros e páginas.
- De `especificar`: critérios de aceite que viram regras de negócio.
- De `arquivar`: o plano de docs de uma mudança (tabela de docs do `impact.md`, decisões do design) para executar como "sincronizar a partir de uma mudança"; de volta para ele: arquivos editados, criados e linhas não resolvidas.
- De `modelar-banco`, `api-design`, `multi-tenant`, `lgpd`: os fatos de modelo de dados, contrato de API, tenancy e privacidade para os quais as páginas apontam em vez de copiar.
- Para `notas-cliente`: nada é copiado; o texto do cliente é escrito lá a partir do changelog.
- Para `incidentes` e `observabilidade`: runbooks ligados a partir dos alertas.

## Fontes
- [arc42 overview](https://arc42.org/overview) e [documentação do arc42](https://docs.arc42.org/home/) — os nomes e finalidades das 12 seções; o material tem licença CC BY-SA 4.0, então só a estrutura é usada e todo o texto é de palavras próprias.
- [Diátaxis](https://diataxis.fr/) e [Diátaxis: comece aqui](https://diataxis.fr/start-here/) — os quatro tipos, suas finalidades e os eixos ação/cognição e aquisição/aplicação.
- [MADR](https://adr.github.io/madr/) — seções do modelo, nomenclatura `NNNN-title-with-dashes.md`, valores de status, versão 4.0.0, licença MIT ou CC0.
- [Modelo C4](https://c4model.com/) — os quatro níveis (contexto, contêiner, componente, código).
- [Diagramas C4 do Mermaid](https://mermaid.js.org/syntax/c4.html) — os cinco tipos de diagrama C4 e suas limitações (layout não automático, recursos inacabados).
- [Documentação do GitHub: criando diagramas](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams) — o Mermaid renderiza em arquivos Markdown, issues e PRs; C4 não é listado como confirmado.
- [Write the Docs: docs as code](https://www.writethedocs.org/guide/docs-as-code/) — controle de versão, texto simples, revisão, testes automatizados para documentação.
- [OpenSpec: openspec-archive-change](https://github.com/Fission-AI/OpenSpec/blob/main/skills/openspec-archive-change/SKILL.md) (MIT, Fission AI; lido) — a ideia de encerrar uma mudança no registro de longa duração; o mapeamento para arc42, Diátaxis e MADR é próprio do forja.
- Adaptado com atribuição (MIT, parafraseado): `living-docs-governance`, `architecture-decision-records` e `codebase-onboarding` de affaan-m/ECC (papéis de constituição, mapa, status e histórico; um dono por fato; documentação como evidência); `documentation-and-adrs` de addyosmani/agent-skills (momento e convenções de ADR); ideias de grill-with-docs e CONTEXT.md de mattpocock/skills (glossário compartilhado).

---

# Referências (tradução de `references/templates.md`)

## Modelos de documentação

Ler quando: criar qualquer página em `docs/`. Todos os modelos estão em português porque o manual é para a equipe brasileira; mantenha identificadores, caminhos e código como estão. Escreva o conteúdo com palavras próprias; a lista de seções do arc42 é usada apenas como estrutura.

### 1. Cabeçalho da página (toda página)

```markdown
# <Título>

| Tipo | Dono | Revisado em | Cobre |
| --- | --- | --- | --- |
| referência | <pessoa ou papel> | AAAA-MM-DD | `src/agenda/`, `prisma/schema.prisma` |
```

`Tipo` é um destes: tutorial, guia, referência, explicação.

### 2. `docs/README.md`

```markdown
# Manual do sistema <nome>

<Uma frase: o que o sistema faz e para quem.>

## Como ler
- Quer entender o sistema: 01 a 05, depois 12 (glossário).
- Quer fazer uma tarefa: pasta `guias/`.
- Quer consultar um dado, regra ou formato: `referencia/`, `regras/`, `decisoes/`.
- Algo quebrou: `runbooks/`.
- Estado atual: `status.md`.

## Índice
| Página | Tipo | O que tem |
| --- | --- | --- |
| 01-objetivos.md | explicação | ... |
```

### 3. As doze páginas (o que vai em cada uma, em texto próprio)

| Arquivo | O que entra |
| --- | --- |
| `01-objetivos.md` | O que o sistema faz e para quem; os 3 a 5 requisitos mais importantes; partes interessadas e o que cada uma espera; as 3 principais metas de qualidade em ordem |
| `02-restricoes.md` | O que não pode mudar: tecnologia imposta, orçamento, tamanho da equipe, deveres legais (LGPD, regras de prontuário), hospedagem, termos de contrato; cada um com sua fonte |
| `03-contexto.md` | Diagrama de contexto C4; tabela de cada sistema externo: nome, finalidade, direção, protocolo, responsável, onde ficam as credenciais (só o nome), comportamento em caso de falha |
| `04-estrategia.md` | As poucas ideias que moldam a solução: stack, como os módulos são divididos, abordagem de multi-tenant, síncrono vs assíncrono; cada uma com link para seu registro de decisão |
| `05-estrutura.md` | Mapa de pastas (dois níveis, uma linha cada), pontos de entrada, diagrama de contêineres C4, diagrama de componentes para o único contêiner que precisa, quem chama quem |
| `06-execucao.md` | 3 a 6 cenários-chave como diagramas de sequência (login, criar agendamento, webhook de pagamento, job noturno), com os caminhos de erro |
| `07-implantacao.md` | Ambientes, servidores, redes, como uma versão chega a cada um, onde ficam segredos e backups (link para `lancar` e runbooks) |
| `08-conceitos.md` | Conceitos transversais: tratamento de erros, validação, logs, permissões, tenancy, fusos horários, transações, testes; cada um como regra + exemplo certo + exemplo errado + link para a decisão |
| `09-decisoes.md` | Tabela: número, título, status, data, link. Nada além disso |
| `10-qualidade.md` | Qualidade como cenários mensuráveis: "quando X acontece sob Y, o sistema faz Z em até N" (desempenho, disponibilidade, segurança, usabilidade, manutenibilidade) |
| `11-riscos.md` | Tabela: risco ou dívida, impacto, probabilidade, responsável, gatilho para agir, mitigação |
| `12-glossario.md` | Tabela: termo, definição, evitar, identificador no código |

### 4. Página de status (`docs/status.md`)

```markdown
# Status

| Tipo | Dono | Revisado em | Cobre |
| --- | --- | --- | --- |
| explicação | <dono> | AAAA-MM-DD | projeto inteiro |

## Agora
- <o que está em andamento>

## Bloqueios
- <bloqueio, desde quando, quem destrava>

## Removido de propósito (não recriar)
- <caminho ou recurso>: removido em AAAA-MM-DD porque <motivo>; ver decisão NNNN

## Próximas decisões
- <pergunta pendente>
```

### 5. Registro de decisão (MADR, `docs/decisoes/NNNN-titulo-com-hifens.md`)

```markdown
---
status: proposta | aceita | rejeitada | obsoleta | substituída por NNNN
date: AAAA-MM-DD
decision-makers: <nomes>
---
# <Título curto: problema e solução escolhida>

## Contexto e problema
<2-4 frases: a situação, a pergunta a responder.>

## Fatores de decisão
- <requisito ou restrição que pesa>

## Opções consideradas
- <Opção A>
- <Opção B>
- <Opção C>

## Decisão
Escolhida: "<Opção A>", porque <razão ligada aos fatores>.

### Consequências
- Bom: <...>
- Ruim: <...>

### Confirmação
<Como saberemos que está sendo seguida: teste, regra de lint, revisão no PR, caminho do código.>

## Prós e contras das opções
### <Opção A>
- Bom, porque <...>
- Ruim, porque <...>

### <Opção B>
- ...

## Mais informações
<Links, data de revisão prevista, decisões relacionadas.>
```

Linha do índice em `09-decisoes.md`: `| 0007 | Usar PostgreSQL com Prisma | aceita | 2026-03-02 | [0007](decisoes/0007-postgresql-prisma.md) |`.

### 6. Regra de negócio (`docs/regras/RN-NNN-titulo.md`)

```markdown
# RN-NNN: <título>

| Tipo | Dono | Revisado em | Cobre |
| --- | --- | --- | --- |
| referência | <dono> | AAAA-MM-DD | `src/...` |

**Status:** vigente | revogada em AAAA-MM-DD (substituída por RN-MMM)
**Regra:** <uma frase, verificável>
**Por quê:** <lei, contrato ou decisão de produto; link para a fonte ou decisão>

## Exemplos
| Situação | Resultado |
| --- | --- |
| <valores concretos válidos> | permitido |
| <valores concretos inválidos> | recusado com <mensagem/código> |

## Exceções
- <ou "nenhuma conhecida">

## Onde está
- Implementação: `src/...:NN`
- Teste: `tests/...:NN`
```

### 7. Formatos (`docs/referencia/formatos.md`)

```markdown
| Dado | Formato | Exemplo | Validação | Validado em |
| --- | --- | --- | --- | --- |
| CPF | 11 dígitos, sem máscara | 12345678909 | dígitos verificadores | `src/lib/cpf.ts:10` |
| Telefone | E.164 | +5548999998888 | regex + país | `src/lib/phone.ts:5` |
| Valor em dinheiro | inteiro em centavos | 12990 | >= 0 | `prisma/schema.prisma:88` |
| Data e hora | ISO 8601 UTC, fuso do cliente à parte | 2026-05-04T13:00:00Z | zod `datetime()` | `src/lib/dates.ts:3` |
```

Use valores de exemplo fictícios; nunca CPF ou telefone reais.

### 8. Guia (como fazer, `docs/guias/<objetivo>.md`)

```markdown
# Como <objetivo>

| Tipo | Dono | Revisado em | Cobre |
| --- | --- | --- | --- |
| guia | <dono> | AAAA-MM-DD | `...` |

**Antes de começar:** <pré-requisitos em lista>

1. <passo com comando exato>
   Resultado esperado: <o que aparece>
2. ...

**Se der errado:** <causa mais comum e o que fazer>
**Relacionado:** <link para a explicação ou referência>
```

### 9. Runbook (`docs/runbooks/<situação>.md`)

```markdown
# Runbook: <situação>

| Tipo | Dono | Revisado em | Cobre |
| --- | --- | --- | --- |
| guia | <dono> | AAAA-MM-DD | `...` |

**Quando usar:** <sintoma observável, alerta que aponta para cá>
**Quem pode executar:** <papel>   **Impacto:** <o que o usuário percebe>   **Tempo estimado:** <min>

## Antes
- [ ] Avisar <quem>   - [ ] Confirmar backup recente   - [ ] Pedir confirmação para comandos em produção

## Passos
1. `<comando exato>` (PRODUÇÃO: exige confirmação)
   Esperado: <saída>
2. ...

## Verificar
- <como saber que voltou ao normal>

## Desfazer
- <como reverter este runbook>

## Escalar
- <quem chamar, com contato>
```

### 10. Tutorial (opcional)

Título "Primeiros passos: <resultado>". Lição numerada em que o leitor constrói algo pequeno que funciona (rodar o projeto localmente, criar um agendamento de teste). Sem opções, sem digressões; cada passo mostra o resultado visível; termina com "o que você aprendeu" e links para os guias.

### 11. Explicação (`docs/explicacao/<pergunta>.md`)

Título em forma de pergunta ("Por que o agendamento usa UTC?"). Discursiva: o problema, as forças em jogo, alternativas consideradas, trocas, links para os registros de decisão e regras. Sem passos numerados.

### 12. Diagramas C4 em Mermaid

Contexto:

````markdown
```mermaid
C4Context
  title Contexto do sistema <nome>
  Person(paciente, "Paciente", "Agenda consultas pelo celular")
  Person(recepcao, "Recepção", "Gerencia a agenda da clínica")
  System(sistema, "<nome>", "SaaS de gestão de clínicas")
  System_Ext(whats, "WhatsApp Business", "Lembretes de consulta")
  System_Ext(pagamentos, "Provedor de pagamentos", "Cobranças")
  Rel(paciente, sistema, "Usa", "HTTPS")
  Rel(recepcao, sistema, "Usa", "HTTPS")
  Rel(sistema, whats, "Envia mensagens", "HTTPS/JSON")
  Rel(sistema, pagamentos, "Cria cobranças e recebe webhooks", "HTTPS/JSON")
```
````

Contêiner:

````markdown
```mermaid
C4Container
  title Contêineres de <nome>
  Person(recepcao, "Recepção")
  System_Boundary(s, "<nome>") {
    Container(web, "Aplicação web", "Next.js", "Interface")
    Container(api, "API", "Node.js/TypeScript", "Regras de negócio")
    ContainerDb(db, "Banco de dados", "PostgreSQL", "Dados do sistema")
    ContainerQueue(fila, "Fila de jobs", "<tecnologia>", "Lembretes e rotinas")
  }
  Rel(recepcao, web, "Usa", "HTTPS")
  Rel(web, api, "Chama", "HTTPS/JSON")
  Rel(api, db, "Lê e grava", "SQL")
  Rel(api, fila, "Enfileira", "")
```
````

Alternativa se o C4 não renderizar no GitHub:

````markdown
```mermaid
flowchart LR
  recepcao([Recepção]) -->|HTTPS| web[Aplicação web<br/>Next.js]
  web -->|HTTPS/JSON| api[API<br/>Node.js]
  api -->|SQL| db[(PostgreSQL)]
```
````

Sequência (execução):

````markdown
```mermaid
sequenceDiagram
  participant R as Recepção
  participant W as Web
  participant A as API
  participant D as Banco
  R->>W: Confirma agendamento
  W->>A: POST /agendamentos
  A->>D: INSERT (transação)
  D-->>A: ok
  A-->>W: 201
  W-->>R: Mostra confirmação
```
````

Confira se cada diagrama renderiza no GitHub antes de depender dele.

### 13. Linha do glossário

`| Agendamento | Reserva de um horário de um profissional para um paciente | marcação, consulta (consulta é o atendimento realizado) | Appointment |`

### 14. Ponteiro no `CLAUDE.md` (exatamente três linhas)

```markdown
Manual do sistema: docs/README.md
Estado atual e remoções intencionais: docs/status.md
Decisões recentes: docs/09-decisoes.md
```

### 15. Caixa de seleção do PR (adicionar ao modelo de PR)

`- [ ] Documentação atualizada no mesmo PR (docs/): páginas afetadas, regra, decisão ou runbook`
