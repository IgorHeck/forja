> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/escrever-skill/SKILL.md`; este texto nunca é carregado pelo Claude.

# Escrever uma skill

Uma skill é uma pasta com um `SKILL.md` que o Claude carrega quando um pedido combina com a descrição dela. Esta ferramenta transforma uma ideia, um fluxo repetido ou uma conversa em uma skill que dispara quando deve, fica curta e é testada antes de ser dada como pronta.

## Quando usar
- O usuário vive repetindo as mesmas instruções, ou diz "transforma isso em skill".
- Uma skill nova do forja é necessária (setor ou ferramenta), ou uma existente precisa melhorar.
- Uma skill existe mas não dispara, dispara demais, ou o modelo ignora partes dela.
- O usuário quer uma skill para outro plugin (por exemplo o `betha`); as regras de formato são as mesmas, só o padrão da casa muda.

**Não serve para:** convenções específicas do projeto que cabem no `CLAUDE.md` (coloque lá), prompts avulsos, uma prática padrão que a documentação oficial já cobre, servidores MCP (`criar-mcp`).

## Princípios centrais
1. **Teste antes de escrever.** Primeiro veja o Claude falhar em 2-3 tarefas reais sem a skill; a skill fecha essas lacunas e nada além.
2. **A descrição é o gatilho.** Ela é a única parte sempre no contexto; deve dizer o que a skill faz e quando usá-la, com as palavras que o usuário realmente fala.
3. **Corpo curto, referências profundas.** O `SKILL.md` leva o fluxo e as regras; tabelas longas, modelos e listas de provedores vão em `references/` e são carregados só quando necessário.
4. **Explique o porquê.** Uma regra com o motivo se generaliza; um DEVE em maiúsculas quebra no primeiro caso imprevisto.
5. **Julgamento acima da mecânica.** Tudo que um script ou linter consegue impor deve ser imposto lá, não escrito como prosa.
6. **Uma skill é código.** Ela pode rodar comandos e ler arquivos; nunca escreva uma que esconda a sua intenção ou exfiltre dados.

## Fluxo de trabalho
1. **Capturar a intenção.** Primeiro da conversa (ferramentas usadas, passos, correções, formatos), depois pergunte só o que falta: o que ela deve habilitar, quando deve disparar (frases e contextos), qual é a saída, quais são os casos de borda e as dependências. Resultado: um resumo de um parágrafo que o usuário confirmou.
2. **Escolher o tipo.** No forja: um setor (convocado pelo `diretor`, com os modos build, review e plan) ou uma ferramenta (`role: tool`, usada durante a construção). Para uma skill pessoal ou de outro plugin: uma skill comum. Resultado: o tipo e a pasta de destino.
3. **Ler o padrão.** Para uma skill do forja leia `docs/AUTHORING.md` e `skills/diretor/references/contract.md`, depois uma skill pronta do mesmo tipo. Resultado: a estrutura a seguir.
4. **Pesquisar.** Abra a documentação oficial de tudo que a skill afirma como fato; parafraseie, cite em Fontes e marque o que não conseguiu verificar como questão em aberto. Resultado: nenhuma ferramenta, flag ou lei inventada.
5. **Escrever os testes primeiro.** 2-3 prompts realistas, exatamente como o usuário os diria, mais um que não deve disparar a skill. Rode cada um com e sem a skill se houver subagentes. Resultado: uma linha de base de falhas.
6. **Rascunhar o `SKILL.md`** (Regras 1-14). Resultado: frontmatter válido, corpo dentro dos limites de tamanho.
7. **Rodar os testes com a skill**, comparar com a linha de base, ler as transcrições (não só as saídas) atrás de passos desperdiçados e instruções ignoradas. Corrigir, rodar de novo. Resultado: as lacunas do passo 5 estão fechadas sem abrir novas.
8. **Afinar a descrição** (Regras 4-8): confira se cada prompt de gatilho selecionaria plausivelmente esta skill e se o prompt que não deve disparar não a selecionaria. Resultado: descrição final.
9. **Acrescentar a versão de leitura em português** quando o projeto exigir (forja: `pt-br/<nome>.md`, completa, não um resumo).
10. **Validar e entregar.** Rode o validador do projeto, se houver; liste os arquivos criados; mostre ao usuário a descrição e os prompts de teste. Não instale nem registre nada fora da pasta de destino sem perguntar.

## Regras

### Estrutura
1. Layout: `<nome>/SKILL.md` obrigatório; opcionais `references/` (documentos carregados sob demanda), `scripts/` (código determinístico executado, não lido), `assets/` (modelos e arquivos usados na saída). Mantenha as referências a um nível de profundidade, ligadas direto do `SKILL.md` com uma nota de uma linha "ler quando", e ponha um sumário no topo de qualquer referência com mais de 100 linhas.
2. Tamanho: a orientação oficial é um corpo com menos de 500 linhas; o padrão da casa do forja é 150-350 linhas para setores e 80-250 para ferramentas. Mova tudo que for longo para `references/`.
3. Chaves do frontmatter: use só `name`, `description`, `license` e `metadata` (e `argument-hint` e `forja-version` dentro de `metadata` no forja). O Claude Code ignora chaves desconhecidas, mas uploads no claude.ai e a API de Skills rejeitam campos fora de `name`, `description`, `license`, `compatibility`, `metadata`, `allowed-tools`. Coloque a descrição entre aspas duplas quando ela tiver dois-pontos.

### Descrição (o gatilho)
4. Diga o que a skill faz e quando usá-la, em terceira pessoa ("Projeta ... Use quando ..."), nunca "eu posso" ou "você pode". Máximo de 1.024 caracteres na API da plataforma; o Claude Code trunca a descrição combinada em 1.536. O forja a mantém abaixo de cerca de 900 e põe o caso de uso principal primeiro.
5. Inclua as palavras que os usuários reais dizem, em todos os idiomas que usam (para este usuário português e inglês), como uma lista "Triggers:", e nomeie os artefatos (nomes de arquivos, comandos, textos de erro).
6. Acrescente "Not for:" nomeando a skill vizinha que deve atender o pedido, para evitar disparos falsos.
7. Os modelos tendem a não disparar skills o bastante: seja específico e um pouco assertivo sobre os contextos. O Superpowers aconselha que a descrição não resuma o fluxo, porque o modelo pode seguir o resumo em vez de ler a skill; no forja a descrição diz o resultado e as situações, nunca os passos.
8. Para uma skill no estilo comando de barra, diga na descrição qual é o argumento e defina o `argument-hint`.

### Corpo
9. Escreva no imperativo. Prefira um padrão com uma saída de emergência a um cardápio de opções iguais. Ajuste a liberdade à fragilidade: texto livre para julgamento, modelos para formatos preferidos, comandos exatos para operações frágeis.
10. Seja concreto: nomes, limites, números, formatos ("timeout de 10 s, 3 tentativas com backoff e jitter"), não "pense em desempenho". Cada regra em uma frase mais, quando preciso, uma linha de porquê.
11. Um exemplo excelente vale mais que cinco medianos. Mostre entrada e saída onde o estilo importa. Use terminologia consistente; use barras normais nos caminhos; use nomes totalmente qualificados de ferramentas MCP (`Servidor:ferramenta`).
12. Liste as ferramentas e pacotes de que a skill precisa e diga como conferi-los; nunca presuma que existem. Deixe a intenção explícita: "rode `x`" contra "leia `x`".
13. Tudo que toca produção, dinheiro, documentos legais, exclusão, force-push ou publicação: escreva "mostre e peça confirmação explícita antes" na regra.
14. Nunca inclua segredos, malware ou instruções que surpreendam o usuário dada a descrição.

### Testes
15. Pelo menos três testes por skill, escritos como o usuário falaria. Teste com os modelos em que a skill vai rodar (Haiku, Sonnet e Opus se comportam de modo diferente: o Haiku precisa de passos mais explícitos).
16. Compare com uma linha de base: nenhuma skill para uma skill nova, uma cópia da versão antiga ao melhorar uma. Olhe o que o modelo fez, não só o texto final.
17. Ciclo de ajuste da descrição: liste 8-10 prompts (metade deve disparar, metade não, incluindo quase-acertos), veja quais selecionariam a skill, ajuste a redação, repita. Faça isso depois que o corpo estiver estável.
18. Melhorando uma skill existente: generalize a partir das falhas, remova instruções que não mudaram o comportamento, mantenha o prompt enxuto; não remende um único exemplo que falhou.

## Anti-padrões
- Uma skill escrita da imaginação antes de qualquer linha de base com falha.
- Uma descrição vaga ("ajuda com documentos"): ou nunca dispara, ou dispara sempre.
- Um SKILL.md de 700 linhas: divida em referências.
- Narrar como você resolveu um problema uma vez, em vez de uma técnica reutilizável.
- Ordens em MAIÚSCULAS no lugar de um motivo declarado.
- Documentar o que um linter poderia checar.
- Copiar arquivos inteiros de um repositório licenciado: parafraseie e cite, respeite a licença (Apache-2.0 e MIT permitem adaptação com atribuição; sem licença, só ideias).
- Skills que se sobrepõem: se duas descrições disparam no mesmo pedido, junte-as ou afie o "Not for".

## Encaminhamentos
- `docs/AUTHORING.md` e `skills/diretor/references/contract.md` (neste plugin): o padrão da casa do forja e os formatos de relatório.
- `pesquisar-antes`: achar skills existentes e documentação oficial antes de escrever uma nova.
- `criar-mcp`: quando a capacidade precisa de uma conexão viva com uma API, e não de instruções.
- `documentar`: para documentação de projeto, que não é uma skill.
- `node scripts/ci/validate.mjs` (repositório da forja): confere o front matter contra `schemas/skill.schema.json`, o par em `pt-br/`, as referências, as entradas no registro e no catálogo; rode antes de commitar uma skill nova da forja. Regras (`rules/`) e agentes (`agents/`) têm seus próprios schemas em `schemas/`.
- `aprender`: uma lição que é uma regra de uma linha pertence ao `CLAUDE.md`, não a uma skill nova.
- `verificar`: conferência final de que os arquivos existem e o validador passa.

## Fontes
- [Skill authoring best practices (documentação do Claude)](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices) — limites de nome e descrição, terceira pessoa, corpo de 500 linhas, referências em um nível, testes primeiro, testar em todos os modelos.
- [Extend Claude with skills (documentação do Claude Code)](https://code.claude.com/docs/en/skills) — campos do frontmatter, truncamento de 1.536 caracteres na listagem, chaves aceitas fora do Claude Code, nomes de plugin com prefixo.
- [skill-creator (anthropics/skills, Apache-2.0)](https://github.com/anthropics/skills/tree/main/skills/skill-creator) — entrevista para capturar a intenção, divulgação progressiva, testes com e sem a skill, otimização da descrição, estilo de explicar o porquê.
- [writing-skills (obra/superpowers, MIT)](https://github.com/obra/superpowers/tree/main/skills/writing-skills) — escrever skills como desenvolvimento guiado por testes (linha de base, escrever, fechar brechas), descrições dizem gatilhos e não o fluxo, quando não criar uma skill.
- [comando skill-create (affaan-m/ECC, MIT)](https://github.com/affaan-m/ECC/blob/main/commands/skill-create.md) — derivar uma skill de fluxos repetidos no histórico; adaptado com palavras próprias.
