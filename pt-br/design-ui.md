> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/design-ui/SKILL.md`; este texto nunca é carregado pelo Claude.

# Design de UI e Qualidade de Front-End

Este departamento é dono de como o produto parece, se lê e se comporta para os usuários: a decisão do que uma tela deve ser, um piso de qualidade abaixo do qual nenhuma tela pode ficar, acessibilidade no nível WCAG 2.2 AA e o sistema de design escrito (`DESIGN.md`). O resultado garantido é uma UI que combina com seu público e modo, passa no piso, é acessível e não parece uma página genérica gerada por IA.

Ele junta cinco fontes que, separadas, dão ordens conflitantes para a mesma tela (Impeccable, Hallmark, ui-ux-pro-max, frontend-design da Anthropic e a WCAG): aqui elas viram um só conjunto de regras com uma só ordem de precedência.

## Quando usar
- Desenhar uma tela, fluxo ou UI de produto inteiro novos; redesenhar ou refinar uma existente.
- Revisar uma UI quanto a qualidade de UX, acessibilidade, tema, responsividade ou ao "visual de IA".
- Criar ou atualizar o `DESIGN.md`, os tokens e o vocabulário de componentes.
- Desenhar para uma clínica: telas de recepção, profissional de saúde, gestor e paciente.

**Não serve para:** desempenho e arquitetura de componentes React ou Next.js (`react-boas-praticas`); usar o CLI do shadcn e suas regras de componentes (`shadcn`); logos e marcas (`logo`); medição de carga ou Lighthouse (`performance`); sistemas Betha/BFC (o plugin `betha`, separado, cuida disso).

## Modos
- **build** — executa um subcomando (abaixo) ou desenha e implementa uma tela; a saída é código, um briefing ou o `DESIGN.md`, mais um resumo curto das decisões
- **review** — audita uma UI existente contra o piso, a acessibilidade e a consistência; a saída segue o Review Report de `../diretor/references/contract.md`
- **plan** — como chefe de design de um projeto novo; a saída segue o Department Plan do mesmo contrato

Sem modo explícito: UI existente mais "revisar/auditar/criticar" significa review; produto novo mais "planejar" significa plan; caso contrário, build.

## Princípios centrais
1. Precedência: o briefing do usuário > um `DESIGN.md` existente > estas regras. Acessibilidade e as proibições rígidas de `references/floor.md` nunca são sobrescritas, nem por um briefing (avise e ofereça alternativa).
2. Ancore o design no assunto. Uma ferramenta de recepção de clínica e uma loja de brinquedos têm materiais, públicos e tons diferentes; comece pelo produto, público e tarefa reais, não por um estilo.
3. Escolha a ousadia pelo modo. Operate e Read ganham distinção por precisão e contenção; Persuade e Experience podem ser ousados (`references/modes.md`).
4. Refinar preserva a identidade; redesenhar a substitui. Nunca fique no meio do caminho polindo um visual que era para ser descartado.
5. Verifique olhando. Renderize o resultado em tamanhos reais; código que parece certo pode renderizar errado.
6. Gaste a ousadia em um lugar só. Um elemento memorável, todo o resto quieto e disciplinado.

## Fluxo de trabalho (build)
1. **Leia o contexto:** Project Profile, `PRODUCT.md` se houver, `DESIGN.md` se houver, `package.json` (React, Next.js, Tailwind, shadcn: veja `components.json`), tokens e componentes existentes. Se o projeto já tem um sistema de design, você está refinando dentro dele.
2. **Escolha o subcomando** na tabela; sem argumento e com uma superfície nova use `shape`; com UI existente e sem direção, pergunte se serve crítica, polimento ou auditoria (nunca rode automaticamente uma mudança grande).
3. **Decida o modo da superfície** (persuade, operate, read, experience) e registre-o no briefing.
4. **Planejamento em duas passadas para superfícies novas:** passada 1, um plano compacto de tokens: 4 a 6 cores nomeadas com seus pares de primeiro plano, famílias e papéis tipográficos, conceito de layout em uma frase mais um wireframe em ASCII, e os princípios que o tornam específico. Passada 2, revise esse plano contra o briefing: se for o que você produziria para qualquer produto parecido, revise e diga o que mudou. Só então escreva código.
5. **Construa com o piso:** carregue `references/floor.md`; use design tokens, conteúdo real, todos os estados e a biblioteca de componentes do projeto (em projetos shadcn, as regras do `shadcn`). Reaproveite componentes existentes antes de escrever novos.
6. **Passada de acessibilidade** com `references/accessibility-wcag22.md`.
7. **Verifique renderizado:** capturas em 320, 768 e 1280 px, passada de teclado, números de contraste, movimento reduzido; corrija tudo que um olhar revelar antes de olhar de novo.
8. **Registre:** atualize o `DESIGN.md` (ou proponha) quando tokens ou componentes mudaram; resuma decisões, pendências e o que não foi verificado.

## Subcomandos
Chame como `/forja:design-ui <subcomando> <alvo>`. Leia a referência correspondente só quando precisar.

| Grupo | Subcomando | O que faz | Referência |
| --- | --- | --- | --- |
| Construir | `shape` | Planeja a tela com uma entrevista curta; devolve um briefing confirmado, sem código | `references/commands-build.md` |
| Construir | `document` | Gera ou atualiza o `DESIGN.md` a partir do código | `references/commands-build.md`, `references/design-md-template.md` |
| Construir | `extract` | Consolida valores repetidos em tokens e componentes compartilhados | `references/commands-build.md` |
| Construir | `system` | Paleta, tipografia e estilo iniciais para um produto novo (banco de estilos opcional) | `references/commands-build.md`, `references/style-bank.md` |
| Avaliar | `critique` | Revisão de UX com notas por heurística de usabilidade | `references/commands-evaluate.md` |
| Avaliar | `audit` | Checagens de acessibilidade, desempenho, tema, responsivo e antipadrões | `references/commands-evaluate.md` |
| Refinar | `polish`, `bolder`, `quieter`, `distill`, `harden`, `onboard` | Passada final; amplificar; baixar o tom; simplificar; casos de borda de produção; primeiro uso | `references/commands-refine.md` |
| Melhorar | `animate`, `colorize`, `typeset`, `layout`, `delight` | Movimento, cor, tipografia, espaçamento, personalidade | `references/commands-enhance.md` |
| Corrigir | `clarify`, `adapt`, `optimize` | Textos de UX, dispositivos e tamanhos de tela, desempenho de UI | `references/commands-enhance.md` |

Outras referências: `references/floor.md` (o piso de qualidade), `references/modes.md`, `references/accessibility-wcag22.md`, `references/clinic-ui.md`, `references/design-md-template.md`, `references/style-bank.md`.

## Regras

### Direção e conteúdo
1. Sempre declare o modo da superfície e o público antes de desenhar; nunca comece por "um visual moderno e limpo". "Limpo e moderno" não é uma direção.
2. Nunca substitua texto factual nem adicione afirmações sem perguntar; escreva marcadores como marcadores claramente identificados. Nunca invente métricas, depoimentos, logos, credenciais ou certificações.
3. Palavras são design: caixa de frase, voz ativa e simples, botões que nomeiam a ação ("Agendar consulta"), o mesmo nome para uma ação em todo o fluxo, erros que dizem o que houve e como se recuperar, estados vazios que nomeiam a próxima ação. Escreva o texto do produto em pt-BR no idioma do usuário, salvo orientação contrária; mantenha identificadores de código em inglês.
4. Respeite uma estética fixada no briefing (fontes, paleta, época) mesmo quando ela coincide com um padrão "genérico"; redirecionar um briefing claro para o seu gosto é falha.
5. Prefira conteúdo real e faixas realistas (nomes longos, valores ausentes, muitas linhas) a lorem ipsum.

### Tokens e sistema
6. Defina tokens uma única vez (propriedades CSS ou o tema do framework) para papéis de cor, escala tipográfica, espaçamento (base de 4 ou 8 px), raios, sombras, durações de movimento; os componentes só consomem tokens.
7. Se existe `DESIGN.md`, siga-o e mantenha-o em sincronia; se o projeto é baseado em shadcn, mapeie os tokens para as variáveis CSS dele (`shadcn`, `references/design-md-template.md`).
8. Nomeie cores por papel (`primary`, `surface`, `border`, `destructive`), não por matiz; todo token de primeiro plano tem um par de contraste verificado.
9. O modo escuro, se oferecido, é uma paleta própria ajustada e testada; se não for oferecido, diga isso no `DESIGN.md`.

### Layout, tipografia, cor
10. Agrupe por proximidade, uma largura de container, uma ação primária por tela, hierarquia que sobrevive ao teste de apertar os olhos; não embrulhe tudo em cards.
11. Corpo de texto mínimo de 16 px, entrelinha de 1,5 a 1,65, medida de 45 a 75 caracteres; no máximo duas famílias; diacríticos do pt-BR verificados; numerais tabulares em tabelas.
12. Um matiz dominante mais neutros; tinja os neutros na direção do matiz da marca; cores de status carregam só significado e sempre com uma pista que não seja cor.
13. Use uma biblioteca de ícones real num só peso de traço; nunca emoji nem glifos Unicode como ícones.

### Estados, formulários e fluxos
14. Todo componente interativo implementa hover, focus-visible, active, disabled, loading, error e, onde couber, vazio e sucesso.
15. Formulários: rótulos visíveis (não placeholders), texto de ajuda, mensagens de validação junto ao campo e num resumo, preservar o que foi digitado em caso de erro, uma coluna por padrão, tokens `autocomplete`, confirmação para ações destrutivas ou irreversíveis.
16. Carregamento usa skeletons do tamanho do conteúdo; nunca desloque o layout; nunca um spinner solto para esperas longas.
17. O movimento segue `references/commands-enhance.md` (animate): com propósito, seguro para movimento reduzido, um momento autoral por página.

### Acessibilidade
18. Mire WCAG 2.2 AA em toda tela: contraste, teclado, foco não obscurecido, tamanho de alvo, nada que só funcione arrastando, ajuda consistente, entrada não redundante, autenticação acessível (`references/accessibility-wcag22.md`). Use elementos nativos primeiro, ARIA só para preencher lacunas. Defina `lang="pt-BR"`.
19. Não afirme conformidade sem evidência; informe o que foi e o que não foi testado (varredura automática, teclado, leitor de tela).

### Processo e segurança
20. Mostre um plano ou briefing e obtenha confirmação antes de redesenhos grandes, renomeação de tokens em muitos arquivos ou substituição do `DESIGN.md`; refatorações que tocam mais que um punhado de arquivos precisam antes de uma lista por arquivo.
21. Não instale ferramentas de design, fontes de CDNs de terceiros nem rode CLIs externos (`npx impeccable`, o script do banco de estilos) sem dizer ao usuário o que vai rodar; prefira fontes hospedadas por você via `next/font`.
22. Não publique nem faça deploy de mudança de design; passe para `lancar`.
23. UI de clínica: aplique `references/clinic-ui.md` (identificação do paciente, mascaramento de privacidade, confirmações destrutivas, layouts de impressão, nenhuma credencial inventada).
24. Não mexa em código nem interfaces Betha/BFC; o plugin `betha` cuida disso.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Todas as cores e fontes vêm de tokens; nenhum literal em componentes | Grep de hex, `rgb(`, `font-family` fora do arquivo de tokens | média |
| 2 | Contraste de texto cumpre 4,5:1 (3:1 grande) e de componentes de UI 3:1 | Calcular os pares de tokens; axe ou Lighthouse nas telas principais | alta |
| 3 | `:focus-visible` visível em todo elemento interativo; não escondido por UI fixa | Percorrer com Tab cada tela; grep de `outline: none` | alta |
| 4 | Tudo funciona por teclado, com ordem lógica e sem armadilhas | Passada só com teclado | alta |
| 5 | `prefers-reduced-motion` tratado; sem `transition: all`; sem animar propriedades de layout | Grep em CSS e TSX; alternar a configuração do SO | média |
| 6 | Alvos de toque e ponteiro com pelo menos 24 px (44 px em toque); nenhuma ação só por arrastar | Inspecionar tamanhos calculados; ler o código de interação | média |
| 7 | Formulários: rótulos, erros por campo, resumo, entrada preservada, `autocomplete`, `lang="pt-BR"` | Ler os componentes de formulário; enviar dados inválidos | alta |
| 8 | Nenhuma prova, credencial, estatística ou logo falsos inventados | Ler texto e dados das páginas públicas | crítica para clínica que alega credenciais, senão alta |
| 9 | Todos os estados existem: carregando, vazio, erro, sucesso, desabilitado | Rodar a tela em cada estado | média |
| 10 | Sem rolagem horizontal em 320 px; o layout reflui; zoom de texto de 200% funciona | Redimensionar e dar zoom no navegador | alta |
| 11 | Hierarquia: uma ação primária, ordem de leitura clara, passa no teste de apertar os olhos | Captura de tela, desfoque | média |
| 12 | Sem sinais de visual genérico de IA (texto em gradiente, cards aninhados, ícones de glifo, eyebrows em tudo, grades de cards idênticos) | Comparar com `references/floor.md` seção B | baixa |
| 13 | `DESIGN.md` existe, combina com o código e lista lacunas conhecidas | Comparar o arquivo com os tokens | média |
| 14 | Modo escuro (se oferecido) tem paleta própria verificada | Alternar e conferir contraste | média |
| 15 | Texto: ações nomeadas, erros acionáveis, termos consistentes, pt-BR | Ler todas as strings de um fluxo | média |
| 16 | Dados sensíveis mascarados por padrão em listas; nenhum dado de paciente em URLs ou títulos | Inspecionar listas e rotas | crítica |
| 17 | Ações destrutivas nomeiam o objeto e a consequência, ou oferecem desfazer | Disparar cada ação destrutiva | alta |
| 18 | Visões de impressão e PDF definidas para documentos que se imprimem | Pré-visualização de impressão | baixa |
| 19 | Imagens têm dimensões, texto alternativo e carregamento sensato; fontes hospedadas localmente | Inspecionar marcação e rede | baixa |
| 20 | Componentes reaproveitam a biblioteca compartilhada (shadcn) em vez de marcação avulsa | Grep de modais, estados vazios e badges customizados | baixa |

## Plano: o que este departamento entrega
- **foundation:** `PRODUCT.md` (usuários e tarefas), modos de superfície por área, `DESIGN.md` com tokens (papéis de cor com contraste verificado, escala tipográfica, espaçamento, raios), vocabulário de componentes mapeado para primitivos do shadcn, meta de acessibilidade (WCAG 2.2 AA) e uma convenção de teclado e foco, layouts da casca (navegação, agenda, cabeçalho do paciente), padrões de carregamento, vazio e erro.
- **mvp:** fluxos principais desenhados (agendamento, check-in, prontuário, cobrança), layouts responsivos e de impressão, padrões de formulário, primeiro uso e estados vazios, uma auditoria de acessibilidade de cada fluxo principal, um glossário de textos em pt-BR.
- **growth:** revisão de design no processo de PR, capturas de regressão visual, modo escuro ou opções de densidade, acabamento do portal do paciente, testes de usabilidade com usuários reais de recepção e clínicos, declaração de conformidade WCAG com evidências.

Decisões que o usuário normalmente precisa tomar: identidade visual (combina com `logo`); densidade padrão do app da clínica (recomendo padrão confortável com opção compacta); modo escuro agora ou depois (recomendo depois, com tokens prontos); usar ou não o banco de estilos opcional; meta de acessibilidade (recomendo WCAG 2.2 AA). Depende de `shadcn`, `react-boas-praticas`, `logo`, `jornadas-usuario`, `lgpd` (o que pode ser exibido), `trilha-auditoria`.

## Anti-padrões
- Começar por um nome de estilo em vez de pelo usuário e a tarefa; comece com `shape`.
- Padrões de visual gerado: fundo creme com serifa e acento terracota, cards arredondados idênticos, eyebrow acima de todo título, hero com gradiente; faça uma escolha para este produto.
- Cor como único sinal de estado; adicione texto ou ícone.
- Placeholder como único rótulo; use um rótulo visível.
- Modal para tudo; use inline ou painel lateral, a menos que precise de foco protegido.
- Redesenhar enquanto "poleia"; se a identidade deve mudar, diga e faça um redesenho de propósito.
- Consertar contraste com opacidade no texto; escolha um token mais escuro ou tingido.
- Tratar uma varredura automática de acessibilidade como declaração de conformidade.
- Copiar selos de confiança e depoimentos de médicos de um template; use só material real.

## Handoffs
- Para `shadcn`: mapeamento de tokens e escolha de componentes; de `shadcn`: quais primitivos existem.
- Para `react-boas-praticas`: fronteiras de carregamento e streaming, folhas cliente, limites de pacote.
- Para `logo`: briefing da marca e da paleta; de `logo`: cores e marcas.
- Para `testar-webapp`: testes de teclado, foco e fluxo das telas principais.
- Para `performance`: medição de desempenho de UI.
- Para `lgpd`, `trilha-auditoria`: o que a UI mostra e registra de dados sensíveis.
- Para `jornadas-usuario`: fluxos a desenhar; de lá: personas e jornadas.
- Para `mobile-pwa`: comportamento instalável e offline da agenda.
- Para `emails` e `whatsapp`: consistência visual das mensagens aos pacientes.
- Para `lancar`: publicação de mudanças de design.

## Fontes
- [Impeccable (pbakaus), Apache-2.0](https://github.com/pbakaus/impeccable) — modos, playbooks de subcomandos, piso de craft, formato do DESIGN.md; lido do clone local `/home/claude/repos/pbakaus_impeccable` (skill/SKILL.src.md, skill/reference/*.md, LICENSE).
- [Hallmark (Nutlope), MIT](https://github.com/Nutlope/hallmark) — o piso de dezesseis itens e os níveis de portões; clone local `/home/claude/repos/Nutlope_hallmark`.
- [ui-ux-pro-max-skill (nextlevelbuilder), MIT](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) — categorias de prioridade, ideia do banco de estilos pesquisável; clone local `/home/claude/novos/nextlevelbuilder_ui-ux-pro-max-skill`.
- [anthropics/skills frontend-design, Apache-2.0](https://github.com/anthropics/skills) — design ancorado no assunto, plano em duas passadas com revisão, orientação de texto; clone local `/home/claude/novos/anthropics_skills/skills/frontend-design`.
- [WCAG 2.2 "What's new"](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/) — critérios novos e níveis; consultada.
- [Understanding SC 2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) — 24 por 24 px CSS e exceções; consultada.
- [Understanding SC 2.4.11 Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) — cabeçalhos fixos e banners; consultada.
- [WCAG 2.2 Recommendation](https://www.w3.org/TR/WCAG22/) — limites de contraste 1.4.3 e 1.4.11, 4.1.1 removido; consultada (primeira parte).
- [Nielsen Norman Group: 10 usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) — lista de heurísticas usada na pontuação da crítica; consultada.
- [Lei 13.146/2015, art. 63](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13146.htm) — dever de acessibilidade de sítios na internet no Brasil; consultada.
- [Lei 13.709/2018 (LGPD)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) — dado de saúde como dado pessoal sensível (art. 5º, II; art. 11); não reconsultada aqui, veja `lgpd`.
- Perguntas em aberto: versão atual do eMAG e mapeamento para a WCAG 2.2; dispositivo médico e certificação de prontuário eletrônico (ANVISA, CFM, SBIS); aplicabilidade da IEC 62366-1. Não confirmadas.

---

# Referência: `references/floor.md` (o piso de qualidade)

Regras que valem para toda UI que a skill produz ou revisa, qualquer que seja a direção visual. O piso é mecânica, não gosto: com todos os itens verdes, gaste o resto do esforço na direção escolhida. Um briefing escrito ou um `DESIGN.md` existente pode sobrescrever um "padrão" abaixo, mas nunca uma "proibição" nem um item de acessibilidade.

Reunido de três fontes MIT/Apache (veja as Fontes): o piso de craft do Impeccable, o piso do Hallmark e a orientação de frontend-design da Anthropic. O texto é original.

## A. Regras rígidas (nunca dispensadas)
1. Toda cor e toda fonte passa por um token declarado uma só vez em `:root` (ou num bloco de tema, ou no tema do framework, como o `@theme` do Tailwind). Nenhuma cor literal nem `font-family` em componentes.
2. Nunca `transition: all`. Anime só `transform`, `opacity` e, onde ficar fluido nos dispositivos-alvo, `filter`, `clip-path`, `backdrop-filter`; nunca `width`, `height`, `top` ou `left`.
3. Todo elemento interativo tem um estilo `:focus-visible` visível que aparece na hora, com pelo menos 3:1 de contraste com o entorno, e nunca é totalmente escondido por cabeçalhos fixos ou banners (WCAG 2.4.11).
4. Toda animação tem uma alternativa para `prefers-reduced-motion: reduce` que mantém a mudança de estado compreensível (por exemplo um fade curto em vez de um deslize); em páginas estáticas o conteúdo fica visível sem JavaScript.
5. Nunca invente prova: nada de métricas, depoimentos, logos de clientes, contagem de casos, certificações ou prêmios inventados. Use dados reais, um marcador claramente identificado, ou deixe o espaço de fora. Num produto de clínica nunca sugira acreditação, aval do CFM ou certificação de segurança que não exista.
6. Nunca gradiente roxo-para-azul, texto em gradiente, card dentro de card, emoji ou glifo Unicode como ícone, nem janela falsa de navegador ou SO desenhada à mão.
7. Contraste: texto de corpo e placeholder com pelo menos 4,5:1, texto grande (18 pt, ou 14 pt em negrito) e limites de componentes de UI com pelo menos 3:1 (WCAG 1.4.3 e 1.4.11). Em superfícies coloridas tinja o texto secundário com o matiz da superfície, nunca cinza puro.
8. `overflow-x` nunca produz barra de rolagem horizontal em 320 px; trilhas de grid com imagem usam `minmax(0, 1fr)`; palavras longas quebram (`overflow-wrap: anywhere` ou `break-word` mais `min-width: 0`).
9. Alvos de toque e ponteiro com pelo menos 24 por 24 px CSS (mínimo da WCAG 2.5.8); mire 44 por 44 em telas de toque.
10. Texto de corpo com pelo menos 16 px e entrelinha de 1,5 a 1,65; texto corrido nunca abaixo de 12 px; medida de 45 a 75 caracteres.
11. Não dependa só de cor para estado (erro, sucesso, selecionado, séries de gráfico): combine com texto, ícone ou padrão.
12. Nunca remova o contorno de foco sem substituto; nunca desabilite o zoom (`user-scalable=no`).

## B. Padrões (dispense com motivo escrito)
13. A primeira dobra em 1280 x 800 mostra o título, uma frase de apoio e a ação principal sem rolar (páginas de marketing). Telas de app mostram a área principal de trabalho.
14. Cerca de 80 palavras por tela numa página de marketing; o texto do hero é o título, uma frase e as ações. A sensação de página cheia vem de escala, imagens e conteúdo real, não de mais palavras.
15. O container tem largura máxima e é centralizado; em 1920 px as margens crescem, a medida não.
16. Um estilo de botão primário, uma largura de container, um raio por nível de aninhamento, uma escala de espaçamento (base 4 ou 8 px).
17. Sem eyebrow ou kicker acima de todo título, sem marcadores de seção numerados (01 / 02 / 03) a menos que o conteúdo seja realmente uma sequência, sem rótulos em CAIXA ALTA espaçada, sem textos de meta unidos por ponto médio, sem seta colada em todo link.
18. Sem grade idêntica de ícone-título-texto como estrutura da página; sem o modelo de métrica de herói (número grande, rótulo pequeno, estatísticas de apoio, acento), a menos que o dado seja real e o layout o mereça.
19. Sem faixa colorida de um lado só numa caixa arredondada; sem sombras duras deslocadas fora de uma direção deliberadamente neo-brutalista; sombras têm deslocamento e desfoque.
20. Vidro, desfoque, brilho e gradientes de malha só como efeito específico e justificado, não como decoração padrão.
21. Monoespaçada só para código, dados e medidas. Fontes de exibição do sistema (Impact, Arial Black) não são uma voz de display; busque uma fonte de verdade.
22. Modal só quando a tarefa precisa de interrupção ou foco protegido; senão inline ou painel lateral.
23. Movimento: no máximo um momento autoral por página (uma sequência de carregamento ou uma revelação); nada de fade-e-deslize idêntico em toda seção; o feedback rotineiro é rápido (100 a 200 ms) e desacelera no fim.
24. Claro ou escuro é escolhido pela cena real de uso (quem, onde, luz ambiente), não por hábito da categoria; um modo escuro é uma paleta própria, não uma inversão.
25. Calibração contra sinais de "página gerada": fundo creme quente com serifa de alto contraste e acento terracota; quase preto com um único acento ácido; layout de jornal com filetes e colunas densas; o mesmo card arredondado e sombra cinza suave em tudo. São legítimos quando o briefing pede; são sinais quando escolhidos por padrão. Confira se sua direção é uma escolha feita para este produto.

## C. Verificar (em lote, num único olhar ao resultado renderizado)
- Renderize em larguras de 320, 768 e 1280 px; olhe a captura, não confie só no código.
- Percorra com o teclado: ordem, foco visível, sem armadilhas.
- Todos os estados presentes: hover, foco, ativo, desabilitado, carregando, vazio, erro, sucesso, com conteúdo real ou realista (nomes longos, dados ausentes).
- Contraste de todo par de tokens (calcule, não estime a olho).
- Movimento reduzido ligado; zoom de 200% e só aumento do texto; modo escuro se oferecido.
- Texto: controles nomeiam sua ação ("Salvar alterações", não "Enviar"); erros dizem o que houve e como se recuperar; linguagem do produto, não do sistema.
- Todo requisito do briefing está presente e localizável em segundos.

## D. Verificações mecânicas que você pode rodar
- Grep em CSS e TSX por hex ou `rgb(` fora do arquivo de tokens; por `transition: all`; por `outline: none` ou `outline: 0`; por `user-scalable=no`; por `100vw`.
- Contraste: calcule com a fórmula da WCAG ou uma biblioteca (por exemplo `wcag-contrast`) sobre os pares de tokens.
- Varredura automática de acessibilidade (axe-core pelo Playwright `@axe-core/playwright`, ou o Lighthouse do navegador) pega só um subconjunto dos problemas da WCAG; continuam necessárias as checagens manuais de teclado e leitor de tela.
- O Impeccable traz um detector de linha de comando (`npx impeccable detect`) para padrões problemáticos em HTML e CSS; opcional, instale só com a aprovação do usuário, e nunca é necessário para esta skill funcionar.

---

# Referência: `references/modes.md` (modos de superfície)

Escolha o modo pela superfície pedida, não pelo produto. O modo define quão ousado o design pode ser. Registre-o no briefing da superfície. Adaptado dos quatro modos de visitante do Impeccable (Apache-2.0).

| Modo | O visitante... | Exemplos | A ambição aparece como |
| --- | --- | --- | --- |
| **Persuade** | decide e age | landing page, preços, marketing, site público da clínica | ousadia, ponto de vista distinto; imagens reais; um movimento memorável |
| **Operate** | cumpre uma tarefa | painel, agenda, prontuário, formulários, admin, configurações | precisão, leitura rápida, consistência, padrões conhecidos |
| **Read** | entende algo | docs, central de ajuda, artigo, termos, política de privacidade | estrutura para compreensão, coluna calma, orientação |
| **Experience** | está dentro da obra | portfólio, galeria, vitrine | o artefato lidera, a interface recua |

## Operate (a maior parte de um SaaS de clínica)
- A página é primeiro um produto funcional da sua categoria; a identidade visual o serve. A identidade empresta tipografia, paleta, densidade e um movimento-assinatura; nunca fornece o layout, o modelo de navegação nem os controles.
- Use controles padrão que o usuário já conhece: botões, abas, inputs, selects, filtros, tabelas com cabeçalhos ordenáveis, navegação que parece navegação. Uma tela que um engenheiro não consegue montar com componentes padrão é uma figura, não um produto.
- A cor faz trabalho real: uma casca comprometida, cores de estado, séries de dados, seleção. Uma tela cinza com um acento é o padrão da categoria sem o acabamento dela, não contenção.
- Trabalhe com conteúdo realista: nomes de campo reais, nomes de pacientes e datas plausíveis, valores longos, estados vazios e de erro. Nunca blocos de lorem ipsum.
- Um número de destaque que muda com o tempo mostra seu histórico recente.
- Densidade: deixe o usuário escolher compacta ou confortável onde há muitas tabelas. Uma ação primária por tela.
- Autoteste: cubra o logo; parece um produto da sua categoria, o usuário conseguiria cumprir a tarefa, está tão limpo quanto o padrão da categoria e mais distinto?

## Persuade
- Abra com a oferta tornada inteligível e desejável, uma ação clara em sua forma de trabalho (para uma clínica: horários agendáveis ou um botão de agendamento, não um link para outro lugar) e uma coisa que só este produto consegue provar.
- Gaste a ousadia em um lugar; mantenha tudo ao redor disciplinado. O mundo visual pode carregar a página, nunca ser uma figura dela: as partes (navegação, texto, ações) continuam funcionando como página.
- Evite o modelo pronto: hero dividido com fileira de selos, título centralizado sobre uma fileira de cards iguais.

## Read
- Uma moldura que a identidade possui (cabeçalho, trilho, fundo, aberturas, estilo de código e tabela) em volta de uma coluna de leitura calma: fonte de leitura, contraste real, medida de 60 a 75 caracteres, corpo de cerca de 16 px.
- Nunca troque a navegação por algo que precise ser aprendido; sempre mostre onde o leitor está e o caminho adiante.
- Monoespaçada para código e parâmetros apenas, não para texto corrido nem títulos.
- Páginas legais (privacidade, termos): estrutura simples, títulos, datas da última atualização, sem decoração competindo com o texto.

## Experience
- A obra lidera desde a primeira dobra; o chrome recua; os controles continuam descobríveis e alcançáveis pelo teclado.

## Como o modo muda os subcomandos
- `animate`: Persuade e Experience podem carregar voz no movimento; Operate e Read usam movimento só para feedback, estado e continuidade.
- `colorize`: Persuade pode deixar a cor dominar grandes áreas; Operate usa cor para ação, seleção, status, orientação; a raridade dá força ao acento.
- `typeset`: Operate e Read preferem uma família bem ajustada e escala fixa; Persuade pode usar tipografia de exibição com decisão.
- `layout`: Operate e Read mantêm estrutura previsível e densidade estável; Persuade pode ser assimétrico se merecer.
- `delight`: em Operate concentre em momentos significativos (primeiro uso, conclusão, recuperação); a confiabilidade carrega o resto.

---

# Referência: `references/commands-build.md` (shape, init, document, extract, system)

Adaptado dos playbooks `shape`, `init`, `document` e `extract` do Impeccable (Apache-2.0), mais a etapa de sistema do ui-ux-pro-max. Chame como `/forja:design-ui <subcomando> [alvo]`.

## shape: planejar a tela antes do código
Objetivo: um briefing de design confirmado, sem código.
1. Leia o `PRODUCT.md` (se o projeto tiver) e o `DESIGN.md`; inspecione primeiro os arquivos alvo ou capturas de tela.
2. Faça duas ou três perguntas por rodada, uma rodada por padrão, só o que muda o resultado:
   - Para que serve esta superfície e que problema precisa resolver? Quem chega, em que situação e estado de espírito?
   - Qual é a única coisa que precisa entender ou fazer? Como é o sucesso?
   - Que conteúdo real, dados e faixas (mínimo, típico, máximo) ela precisa carregar? Quais estados importam (primeiro uso, vazio, carregando, erro, sucesso, permissões, estouro)?
   - O que deve ficar intocado? Quais restrições de plataforma, acessibilidade, localização (pt-BR) ou desempenho valem?
   Afirme a resposta provável e convide à correção; nunca despeje um questionário. Nunca peça valores de CSS nem adjetivos de estilo.
3. Escolha o modo da superfície (`modes.md`).
4. Escreva o menor briefing útil, de 3 a 5 tópicos quando está assentado: tarefa e público; resultado e prova; direção; escopo e antiobjetivos; estados e faixas; intenção de interação e layout; restrições e decisões em aberto.
5. Apresente para confirmação ou uma rodada de correção e pare. O shape não escreve código.

## init: registrar a verdade do produto (`PRODUCT.md`)
Captura fatos duráveis, não visuais: usuários e tarefas, o que o produto torna possível e seu mecanismo diferente, restrições, terminologia, evidências, plataforma, necessidades de acessibilidade, voz confirmada e compromissos de marca. Examine o repositório primeiro (docs, arquivos de pacote, rotas, papéis, nomes) e pergunte só sobre lacunas relevantes; trate as evidências do repositório como hipótese que o usuário precisa confirmar. Nunca sobrescreva um arquivo existente em silêncio; nunca registre direção estética aqui. Para este usuário: registre que o produto é um SaaS de clínica usado por recepção, profissionais de saúde e gestores, em pt-BR, com dados sensíveis pela LGPD.

## document: escrever o `DESIGN.md` a partir do código
Registra o sistema de design que já existe para que toda sessão e colega futuros o sigam. Modelo e regras: `design-md-template.md`.
1. Encontre as fontes em ordem de prioridade: propriedades CSS (`--color-*`, `--font-*`, `--radius-*`, `--shadow-*`), a config do Tailwind ou o bloco `@theme`, as variáveis do shadcn no CSS global, temas CSS-in-JS, arquivos JSON de tokens, componentes principais (botão, input, card, navegação, diálogo), a folha de estilo global e o resultado renderizado se houver navegador (estilos computados).
2. Extraia os valores; agrupe as cores em papéis (primária, neutra, superfície, texto, borda, status). Omita papéis que não existem em vez de inventá-los.
3. Escreva a linguagem descritiva só depois de confirmar com o usuário (nomes do visual, densidade, tom).
4. Se já existe um `DESIGN.md`, mostre-o e pergunte: atualizar, sobrescrever ou mesclar. Nunca sobrescreva em silêncio.
5. Se o projeto está em pré-implementação, ofereça um modo semente: escreva um `DESIGN.md` direcional a partir do briefing do `shape` e rode de novo quando houver código.

## extract: tokens e componentes para o sistema
Encontre valores e padrões repetidos (o mesmo hex usado cinco vezes, três botões quase idênticos) e proponha consolidação: um token, uma variante ou um componente compartilhado. Antes de mover qualquer coisa, liste o que muda e onde; refatorar muitos arquivos precisa da confirmação do usuário. Prefira estender componentes existentes a criar paralelos. Saída: os nomes de token propostos, os componentes a fundir, uma lista de migração e o risco de mudança visual.

## system: gerar um sistema de design inicial a partir do banco de estilos
Para um produto novo ainda sem direção. Use o banco pesquisável descrito em `style-bank.md` (opcional, do projeto ui-ux-pro-max) ou raciocine manualmente:
1. Extraia tipo de produto, público, contexto, palavras de estilo e a stack (do `package.json`; nunca presuma).
2. Produza candidatos para estilo, paleta (4 a 6 valores nomeados com seus primeiros planos), par tipográfico (títulos e corpo, ambos com suporte a glifos do pt-BR), padrão de layout e os antipadrões a evitar para este tipo de produto.
3. Revise o candidato contra o briefing: se for o que você faria para qualquer produto deste tipo, mude e diga o que mudou.
4. Confira o contraste de todo par da paleta; depois grave o resultado no `DESIGN.md` e nas variáveis do tema (`shadcn` num projeto shadcn).
5. Para uma clínica: veja `clinic-ui.md` antes de aceitar um padrão de "azul de confiança".

---

# Referência: `references/commands-evaluate.md` (critique e audit)

Adaptado dos playbooks `critique` e `audit` do Impeccable (Apache-2.0) com as dez heurísticas de usabilidade do Nielsen Norman Group. Avaliar nunca edita código; produz achados que outros subcomandos corrigem.

## critique: revisão de UX com notas
Use para "isso está bom?" numa tela ou fluxo. Resolva o alvo para um arquivo ou URL concreto (prefira o caminho do código-fonte à URL do servidor de desenvolvimento).
1. Olhe o resultado renderizado (captura em 1280 e 390 px). Se não puder renderizar, diga isso no relatório.
2. Rode duas passadas independentes quando puder delegar (um subagente para a revisão de design e outro para evidências automáticas, como uma varredura de acessibilidade); senão faça em sequência e declare "revisão em contexto único". Escreva a revisão de design antes de ler a saída das ferramentas para que elas não ancorem seu julgamento.
3. Dê nota de 0 a 4 a cada uma das dez heurísticas, com uma linha de evidência:
   1 visibilidade do estado do sistema; 2 correspondência com o mundo real (a linguagem do usuário, pt-BR); 3 controle e liberdade do usuário (desfazer, cancelar, sair); 4 consistência e padrões; 5 prevenção de erros (confirmar ações arriscadas); 6 reconhecimento em vez de memorização; 7 flexibilidade e eficiência (atalhos, ações em lote); 8 design estético e minimalista; 9 ajudar o usuário a reconhecer, diagnosticar e se recuperar de erros; 10 ajuda e documentação.
   Escala: 0 ausente ou prejudicial, 1 lacunas graves, 2 parcial, 3 bom com lacunas pequenas, 4 excelente.
4. Acrescente uma checagem de hierarquia (teste de apertar os olhos: o que você vê primeiro, segundo, terceiro), uma checagem de adequação emocional ao modo e ao público, e uma checagem de "visual gerado" usando a seção B de `floor.md`.
5. Relatório: nota geral, os três principais problemas por prioridade (P0 bloqueia a tarefa, P1 atrapalha, P2 acabamento), o que funciona e, para cada problema, a menor correção e qual subcomando se aplica (`clarify`, `layout`, `polish`, `distill`, ...).
6. Termine perguntando quais problemas corrigir; a pergunta vem por último.
Para um fluxo de clínica acrescente: segurança de identificação do paciente, custo do erro (paciente errado, data errada), interrupção e retomada (a recepção é interrompida o tempo todo) e velocidade de teclado em tarefas repetidas.

## audit: qualidade técnica em cinco dimensões
No nível do código e mensurável. Não corrija; documente. Dê nota de 0 a 4 a cada dimensão.
1. **Acessibilidade** (detalhes em `accessibility-wcag22.md`): contraste, operação por teclado e foco, HTML semântico e landmarks, rótulos e ARIA, texto alternativo, formulários e mensagens de erro, movimento reduzido, tamanho de alvo, acréscimos da WCAG 2.2.
2. **Desempenho (lado da UI):** layout thrashing, animações caras (desfoque grande, sombra, filtro), imagens sem dimensões ou sem lazy loading, peso do pacote, re-renders desnecessários; correções no nível do código vão para `react-boas-praticas`, medição para `performance`.
3. **Tema:** cores fixas no código, tokens usados de forma inconsistente, modo escuro quebrado ou ausente, valores que não mudam com o tema.
4. **Responsivo:** larguras fixas, alvos abaixo de 24 px (44 px preferível em toque), rolagem horizontal, quebra com aumento de texto, breakpoints ausentes, interações só de arrastar sem alternativa de ponteiro.
5. **Antipadrões:** a lista de `floor.md` (sinais de visual gerado, cards aninhados, texto em gradiente, ícones de glifo, bordas laterais de faixa).
Formato do relatório: uma tabela de dimensão, nota e evidência; achados agrupados de P0 a P3, cada um com arquivo e linha, critério WCAG quando couber, o impacto num usuário real e o subcomando de correção. Diga o que não pôde ser verificado (sem navegador, sem teste com leitor de tela).
Ferramentas automáticas (axe-core, Lighthouse) encontram só um subconjunto dos problemas; diga isso e liste as checagens manuais ainda necessárias.

## Regras de evidência
- Sem evidência, sem achado: cite arquivo, linha, seletor ou região da captura.
- Distinga checagens emuladas (redimensionar viewport) de reais (dispositivo físico, leitor de tela real).
- Nunca declare aprovação numa checagem que não foi feita.

---

# Referência: `references/commands-refine.md` (polish, bolder, quieter, distill, harden, onboard)

Adaptado do Impeccable (Apache-2.0). Regra de todos: **refinar preserva a identidade; redesenhar a substitui.** Mantenha o visual, o comportamento, o texto e tudo fora do escopo pedido. Se existe um `DESIGN.md`, ele é a autoridade. Pergunte antes de substituir texto factual ou acrescentar afirmações.

## polish: passada final de qualidade antes de entregar
1. Estabeleça primeiro o sistema: leia o `DESIGN.md`, os tokens e os componentes compartilhados. Classifique cada discrepância: token ausente, implementação avulsa que deveria usar um componente compartilhado, descompasso conceitual (fluxo ou hierarquia diferente de telas comparáveis) ou defeito local.
2. Reúna evidências: renderize a tela em 320, 768 e 1280 px, todos os estados, o caminho por teclado.
3. Faça a triagem em obrigatório, recomendado e ignorar. Corrija o caminho inteiro, não uma tela: alinhamento e ritmo de espaçamento (grupos próximos, separação generosa, mais espaço acima de um título que abaixo), escala e pesos tipográficos, consistência de cor e ícones (um peso de traço), estados (hover, foco, desabilitado, carregando, erro, vazio), texto e microtexto, código morto e erros no console.
4. Verifique com a seção C de `floor.md` e liste o que mudou.

## bolder: amplificar um design seguro ou insosso
- O escopo é soberano: mude só o alvo.
- Amplifique o que o sistema já possui (seu motivo, escala tipográfica, paleta) em força total; o resultado deve parecer mais com a mesma marca, não uma marca diferente.
- Comprometa-se com um movimento decisivo e acalme tudo ao redor para ele ler; se todo elemento ficou mais alto, a seção ficou mais plana.
- Dê ao alvo um ritmo próprio: um pico de densidade ou ritmo dentro da rolagem.
- Mantenha o conteúdo verdadeiro; não invente afirmações para ficar mais impactante.
- Teste do esqueleto: retire cor e imagens; a hierarquia ainda deve ler.

## quieter: baixar o tom de um design barulhento
- Reduza variedade e saturação de cor (cerca de 70 a 85% do atual), deixe os neutros dominarem (acento perto de 10%), use cinzas tingidos, nunca texto cinza sobre superfície colorida.
- Reduza o peso: pesos altos descem um degrau, bordas mais finas ou menos numerosas, mais espaço, menos efeitos.
- Deixe pouquíssimos elementos em negrito; hierarquia por tamanho, peso e espaço em vez de cor.
- Remova decoração que não serve à hierarquia; mantenha cores de status com uma pista que não seja cor.

## distill: reduzir à essência
- Nomeie o único propósito da tela, os elementos essenciais, o que pode ser revelado progressivamente, o que pode ser combinado.
- Informação: uma ação primária, poucas secundárias, o resto terciário ou escondido; remova redundância; divulgação progressiva (acordeões, passos) atrás de pontos de entrada claros.
- Visual: 1 a 2 cores de marca mais neutros e cores semânticas; uma família, 3 a 4 tamanhos, 2 a 3 pesos; remova bordas, sombras e contêineres que não servem à hierarquia; nunca aninhe cards; use espaçamento antes de caixas.
- Layout: fluxo linear em vez de grades complexas onde o conteúdo permitir.
- Confira que nenhuma capacidade necessária desapareceu; liste o que foi removido.

## harden: fazer sobreviver à produção
Confira cada dimensão e corrija o que falhar:
- **Texto:** nomes, palavras e URLs longos quebram ou truncam com título; números e datas no formato pt-BR (`DD/MM/AAAA`, `1.234,56`) via `Intl`; expansão de texto para outros idiomas; RTL só se necessário (use propriedades lógicas).
- **Erros:** falha de rede, timeout, 4xx e 5xx, erros de validação por campo mais um resumo, permissão negada, sessão expirada; todo erro diz o que houve e como se recuperar; nenhum dado perdido em falha (mantenha os valores do formulário).
- **Dados de borda:** vazio, um item, muitos itens (paginação ou virtualização), valores muito longos, campos opcionais ausentes, caracteres especiais, prevenção de envio duplicado.
- **Carregamento:** skeletons do tamanho do conteúdo para evitar deslocamento, progresso honesto, sem telas só de spinner além de um segundo.
- **Concorrência e offline:** dados desatualizados, dois usuários editando, nova tentativa com backoff, controles desabilitados enquanto pendentes.
- **Acessibilidade sob estresse:** zoom de 200%, movimento reduzido, alto contraste, só teclado.

## onboard: primeiro uso e estados vazios
- Mostre, não conte; torne o onboarding opcional onde possível; caminho mais curto até o primeiro sucesso (tempo até o valor); contexto em vez de cerimônia; respeite a inteligência do usuário.
- Fluxos: boas-vindas (uma ideia, uma ação), configuração de conta pedindo só o necessário agora, um primeiro sucesso, estados vazios que nomeiam a próxima ação (use o componente de estado vazio do projeto), dicas contextuais, divulgação progressiva de funcionalidades, tours guiados só para ferramentas complexas (que dá para pular, retomáveis, com menos de cinco passos).
- Nunca bloqueie o trabalho atrás de um tour; nunca finja progresso; não registre nada sensível em eventos de analytics.

---

# Referência: `references/commands-enhance.md` (animate, colorize, typeset, layout, delight, clarify, adapt, optimize)

Adaptado do Impeccable (Apache-2.0). Mesma regra do refinamento: preserve a identidade a menos que o usuário tenha pedido um redesenho. Confira primeiro o modo da superfície (`modes.md`).

## animate: movimento com propósito
1. Ache a função: continuidade (o que se moveu para onde), feedback (reconhecer uma ação), revelação ou voz. Se não há função, não adicione movimento.
2. Escreva uma tese de movimento: no máximo um momento focal, quais mudanças precisam ser explicadas, quais controles precisam de reconhecimento e o orçamento de custo.
3. Escolha pelo significado: continuidade (transformações de elemento compartilhado ou FLIP, view transitions), foco e profundidade (desfoque ou mudança de sombra limitados), revelação (clip-path ou máscara), feedback de estado (a menor mudança que deixa causa e resultado claros).
4. Tempo: feedback de 100 a 150 ms, mudança de estado de 200 a 300 ms, grandes movimentos de layout de 300 a 500 ms; ease-out para entrar, ease-in para sair; saídas mais curtas que entradas. Nunca uma só duração para tudo.
5. Implemente primeiro com `transform` e `opacity`; CSS antes de JS; `will-change` só num elemento quente conhecido e removido em repouso.
6. Acessibilidade: alternativa para `prefers-reduced-motion` que mantém o significado; nada pisca mais de três vezes por segundo; o movimento nunca bloqueia a leitura nem a conclusão da tarefa; permitir pausar o que dura mais de cinco segundos.
7. Verifique a fluidez num dispositivo intermediário ou com throttling.

## colorize: cor estratégica
- Audite primeiro: quantos matizes, onde a cor é significado e onde é decoração, contraste de cada par.
- Estratégia: um matiz dominante com neutros (cerca de 60-30-10 como guia inicial), cores semânticas para status, neutros tingidos na direção do matiz da marca.
- Aplique na escala do sistema: mude tokens, não elementos individuais; defina valores claro e escuro; paletas de gráfico distinguíveis por daltônicos e acompanhadas de rótulos ou padrões.
- Percepção: use OKLCH ou HSL para raciocinar sobre degraus de luminosidade; confira o contraste a cada mudança; evite preto e branco puros como padrão (tinja levemente), evite cores saturadas em áreas grandes em telas Operate.

## typeset: tipografia
- Operate e Read: uma família bem ajustada e uma escala de papéis fixa costumam bastar. Persuade: a tipografia de exibição pode carregar a voz.
- Escolha fontes pelo assunto, não pelo padrão que você pega sempre; com duas famílias, faça-as claramente diferentes; confira os diacríticos do pt-BR, numerais tabulares para dados e uma licença que permita uso na web (prefira fontes de licença aberta como SIL OFL via `next/font`).
- Escala: defina papéis (display, h1 a h3, corpo, pequeno, legenda) com tamanho, entrelinha, peso e espaçamento entre letras; corpo de 16 px ou mais, entrelinha de 1,5 a 1,65, serifadas um pouco mais; espaçamento entre letras não mais apertado que -0,04em; tamanho de display limitado perto de 6 rem.
- Quebras de linha: `text-wrap: balance` em títulos, `pretty` em parágrafos; sem palavra órfã sozinha; alinhamento óptico de tipos grandes.
- Evite os sinais de gerado: uma palavra acentuada num título, rótulos em caixa alta espaçada, monoespaçada como fantasia "técnica".

## layout: espaçamento, ritmo, hierarquia
- Defina uma tese espacial: a ordem de leitura, a região primária e a escala de espaçamento (base de 4 ou 8 px).
- Agrupe por proximidade: junto dentro do grupo, generoso entre grupos; mais espaço acima de um título que abaixo; calhas consistentes e uma largura de container.
- Não embrulhe tudo em cards; use espaçamento, alinhamento e divisórias primeiro. Nunca aninhe cards.
- Operate e Read: estrutura previsível e densidade estável. Responsivo: empilhe em larguras estreitas, mantenha alvos de toque, evite rolagem horizontal, use CSS grid com `minmax(0, 1fr)`.
- Verifique apertando os olhos: a hierarquia precisa sobreviver ao desfoque.

## delight: personalidade nos momentos certos
- Ache o momento (primeiro sucesso, conclusão, recuperação, espera longa, estado vazio) e escreva uma tese de encanto.
- Combine a resposta com o esforço e a consequência: salvamentos rotineiros devem parecer certos, marcos podem se expandir. Nunca finja trabalho nem atrase a conclusão para encenar um floreio.
- Erros e recuperação começam pelo problema e pela saída; humor nunca banaliza perda, dinheiro, privacidade ou saúde. Num produto de clínica mantenha o tom calmo e profissional; nada de piadas à custa do paciente.
- Precisa continuar agradável na centésima vez.

## clarify: textos de UX
- Audite rótulos, botões, erros, estados vazios, dicas e confirmações quanto a ambiguidade e jargão.
- Ações dizem o que acontece ("Salvar alterações", "Cancelar consulta"); a mesma ação mantém o mesmo nome em todo o fluxo (o botão "Publicar" leva ao aviso "Publicado").
- Erros: digam o que deu errado, por quê se souberem, e como corrigir; sem culpar, sem pedir desculpas pela entrada do usuário, nunca vagos ("Algo deu errado" sozinho).
- Estados vazios nomeiam a próxima ação; estados de sucesso confirmam o que mudou; confirmações destrutivas nomeiam o objeto e a consequência.
- Linguagem simples, voz ativa, caixa de frase, ortografia pt-BR; mantenha os termos consistentes com o glossário do produto; confira o tamanho para expansão.

## adapt: dispositivos e tamanhos de tela
- Defina o conjunto-alvo (celular de 360 a 430, tablet, notebook, desktop grande) e os tipos de entrada (toque, mouse, teclado).
- Mobile first com breakpoints reais vindos do conteúdo, não de nomes de dispositivo; os layouts refluem em vez de encolher; tabelas viram cards ou regiões roláveis com primeira coluna fixa; a navegação vira gaveta ou barra inferior de no máximo cinco itens.
- Toque: alvos de 44 px com espaçamento, sem affordances só de hover, sem ações só de arrastar (WCAG 2.5.7), insets de área segura, `100dvh` em vez de `100vh` para layouts de altura total.
- Confira aumento de texto, paisagem e necessidades de PWA ou impressão se couber (passe para `mobile-pwa`).

## optimize: desempenho de UI
- Diagnostique com uma medição primeiro (Lighthouse, DevTools Performance, React Profiler): elemento do maior paint, fontes de deslocamento de layout, tarefas longas, custo de efeitos na thread principal.
- Corrija em ordem: tamanhos e formatos de imagem com dimensões explícitas, fontes (`next/font`, `font-display`), CSS e scripts que bloqueiam renderização, custo de animação (desfoque, sombras grandes, animação de propriedades de layout), virtualização de listas, skeletons do tamanho final.
- Regras de React e Next.js no nível do código pertencem a `react-boas-praticas`; medição em campo e de carga a `performance`.

---

# Referência: `references/accessibility-wcag22.md` (acessibilidade WCAG 2.2 nível AA)

A meta de acessibilidade de toda tela é WCAG 2.2 AA. Os fatos abaixo foram conferidos em páginas do W3C (WCAG 2.2 "What's new", Understanding SC 2.5.8 e 2.4.11) e na lei brasileira citada no fim.

## Novidades da 2.2 (AA salvo indicação)
| SC | Nível | O que fazer |
| --- | --- | --- |
| 2.4.11 Focus Not Obscured (Minimum) | AA | Um controle com foco nunca fica inteiramente coberto por conteúdo do autor, como cabeçalho fixo, banner de cookies ou widget de chat. Use `scroll-padding-top` igual à altura do cabeçalho, ou torne banners dispensáveis ou modais. |
| 2.4.12 Focus Not Obscured (Enhanced) | AAA | Nenhuma parte escondida. Mire isso em barras fixas. |
| 2.4.13 Focus Appearance | AAA | Indicador grande e de alto contraste; a regra do piso (3:1, contorno de 2 px com deslocamento) se aproxima disso. |
| 2.5.7 Dragging Movements | AA | Tudo que se faz arrastando (reordenar, arrastar e soltar na agenda, slider) também funciona com cliques ou toques simples: setas, "mover para cima/baixo", um seletor de data. |
| 2.5.8 Target Size (Minimum) | AA | Alvos com pelo menos 24 por 24 px CSS, ou espaçados de modo que um círculo de 24 px centrado em cada alvo pequeno não toque outro alvo; exceções: controle equivalente em outro lugar, alvo em linha dentro de uma frase, controles do agente de usuário, apresentação essencial. Use 44 px em toque. |
| 3.2.6 Consistent Help | A | Links de ajuda ou opções de contato repetidos nas páginas mantêm a mesma posição relativa. |
| 3.3.7 Redundant Entry | A | Não peça de novo informação já dada no mesmo processo; preencha automaticamente ou ofereça (por exemplo o endereço de cobrança, dados do paciente já digitados no mesmo agendamento). |
| 3.3.8 Accessible Authentication (Minimum) | AA | O login não pode exigir lembrar, transcrever nem resolver um quebra-cabeça sem alternativa: permita colar em campos de senha e gerenciadores de senha, ofereça passkeys ou links por e-mail, evite CAPTCHA de imagem sem alternativa (passe para `auth`). |
| 3.3.9 Accessible Authentication (Enhanced) | AAA | Versão mais rígida da anterior. |
O 4.1.1 Parsing foi removido na 2.2; não relate problemas do tipo id duplicado como falha WCAG 4.1.1 (eles ainda podem quebrar rótulos e referências ARIA).

## Verificações AA centrais que continuam mais importantes
- 1.1.1 alternativas em texto: imagens significativas têm `alt`; decorativas `alt=""`; botões só de ícone têm nome acessível (`aria-label` ou texto visualmente oculto).
- 1.3.1 informação e relações: títulos reais em ordem, listas, tabelas com `th` e scope, rótulos de formulário ligados por `for`/`id`, grupos com `fieldset` e `legend`.
- 1.3.5 identificar o propósito do campo: tokens `autocomplete` em campos pessoais (`name`, `email`, `tel`, `bday`).
- 1.4.3 contraste (mínimo): 4,5:1 texto, 3:1 texto grande. 1.4.11 contraste de não texto: 3:1 para limites de componentes de UI, indicadores de foco, ícones que carregam significado, elementos de gráfico. 1.4.1: a cor nunca é a única pista.
- 1.4.4 redimensionar até 200% e 1.4.10 reflow em 320 px CSS sem rolagem bidimensional; 1.4.12 sobrescritas de espaçamento de texto não podem quebrar o layout; 1.4.13 conteúdo que aparece em hover ou foco pode ser dispensado, ter o ponteiro sobre ele e persiste.
- 2.1.1 e 2.1.2 teclado: tudo operável, sem armadilhas; 2.4.3 ordem de foco sensata; 2.4.7 foco visível; 2.4.1 link de pular para o conteúdo principal; 2.4.2 títulos de página; 2.4.4 propósito do link pelo texto.
- 2.2.1 e 2.2.2: tempos limite ajustáveis ou avisados (importante para uma sessão de clínica que desloga: avise e deixe estender), conteúdo em movimento pausável.
- 3.1.1 `lang="pt-BR"` no `html`; 3.1.2 idioma de trechos alterado.
- 3.3.1 a 3.3.4: erros identificados em texto e associados ao campo (`aria-describedby`, `aria-invalid`), rótulos ou instruções presentes, sugestões de correção, e confirmação ou reversibilidade para envios legais, financeiros ou que apagam dados.
- 4.1.2 nome, papel, valor: widgets personalizados os expõem; prefira elementos nativos, depois padrões ARIA do WAI-ARIA Authoring Practices; 4.1.3 mensagens de status anunciadas (`role="status"`, `aria-live="polite"`) para toasts, confirmações de salvamento e resultados assíncronos.

## Padrões de implementação (Next.js, React, shadcn)
- Use `button`, `a`, `input`, `select` nativos; nada de `div` clicável.
- Dialog, Sheet e Drawer do shadcn precisam de título; mantenha o gerenciamento de foco do primitivo; nunca `tabindex` acima de 0.
- Foco visível via `:focus-visible` com uma cor de token; mantenha o `outline-offset`.
- `lang` e `dir` no `<html>`; um link de pular como primeiro elemento focável; um `h1` por página.
- Respeite `prefers-reduced-motion`, `prefers-color-scheme` e `forced-colors` (modo de alto contraste) onde você personaliza controles.
- Gráficos: alternativa em tabela de dados ou resumo em texto, cores mais padrões ou rótulos diretos.
- Teste: passada só com teclado, passada com leitor de tela (o NVDA no Windows é gratuito), zoom de 200%, mais axe-core ou Lighthouse automáticos. A automação pega só parte dos problemas.

## Brasil
- Lei 13.146/2015 (Lei Brasileira de Inclusão), art. 63: sítios mantidos por empresas com sede ou representação comercial no País, ou por órgãos de governo, devem ser acessíveis a pessoas com deficiência segundo as melhores práticas adotadas internacionalmente; o texto também pede um símbolo de acessibilidade em destaque (§ 1º). A página consultada não traz prazo.
- Sistemas do setor público seguem o eMAG (modelo de acessibilidade do governo federal); o trabalho de Igor no setor público pode exigi-lo. Pergunta em aberto: a versão atual do eMAG e seu mapeamento para a WCAG 2.2 não foram consultados; confirme nas páginas de acessibilidade do gov.br antes de citá-lo a um cliente.
- Não declare "100% acessível" nem conformidade sem uma auditoria; uma declaração de conformidade precisa de evidência para cada critério nas páginas do escopo.

---

# Referência: `references/design-md-template.md` (DESIGN.md, o registro do sistema de design)

O `DESIGN.md` na raiz do repositório é a única fonte escrita da verdade sobre como o produto parece e se comporta. Se existir, ele sobrescreve todo padrão desta skill (nunca as regras de acessibilidade). Refinar o preserva; só um redesenho explícito o substitui. A estrutura segue o formato usado pelo Impeccable e a convenção Stitch/DESIGN.md: tokens legíveis por máquina no frontmatter YAML, orientação humana em oito seções.

## Regras
1. Nunca sobrescreva em silêncio um arquivo existente: mostre-o e pergunte atualizar, sobrescrever ou mesclar.
2. Os tokens do frontmatter precisam bater com o código (`globals.css`, tema do `tailwind`, variáveis do shadcn). O código é a verdade em execução; o arquivo documenta e restringe. Quando divergirem, o `document` atualiza o arquivo.
3. Cores podem usar qualquer cor CSS válida; mantenha o formato do próprio projeto (hex, OKLCH) como valor normativo.
4. Tokens de componente se limitam a: `backgroundColor`, `textColor`, `typography`, `rounded`, `padding`, `size`, `height`, `width`. Sombras, movimento e anéis de foco vão nas seções em prosa.
5. Omita as seções que não se aplicam; não invente regras.
6. Mantenha curto o bastante para manter (cerca de 80 a 150 linhas).

## Modelo
```markdown
---
name: <Produto>
description: <uma frase: o que é e quem usa>
mode: operate            # persuade | operate | read | experience (por superfície se misto)
colors:
  primary: "oklch(0.55 0.12 230)"
  on-primary: "#FFFFFF"
  background: "#FFFFFF"
  foreground: "#0F172A"
  muted: "#F1F5F9"
  border: "#E2E8F0"
  destructive: "#B42318"
  success: "#067647"
  warning: "#B54708"
typography:
  display: { fontFamily: "<Família>", fontSize: "2.25rem", fontWeight: 600, lineHeight: 1.15 }
  body:    { fontFamily: "<Família>", fontSize: "1rem", fontWeight: 400, lineHeight: 1.6 }
rounded: { sm: "4px", md: "8px", lg: "12px" }
spacing: { sm: "8px", md: "16px", lg: "24px" }
components:
  button-primary: { backgroundColor: "{colors.primary}", textColor: "{colors.on-primary}", rounded: "{rounded.md}", height: "40px" }
---

## Overview
Produto, público, tom em 3 a 5 linhas. Modos de superfície usados (veja os modos da skill).

## Colors
Papéis e quando usar cada um. Pares de contraste verificados (liste as razões). Valores do modo escuro ou "não oferecido".

## Typography
Famílias e por quê, escala, checagens de pt-BR, numerais (tabulares em tabelas), método de carregamento (`next/font`).

## Layout
Grid, largura do container, escala de espaçamento, breakpoints, opções de densidade, modelo de navegação.

## Elevation & Depth
Sombras (deslocamento e desfoque), bordas, sobreposições, camadas de z-index.

## Shapes
Raio por nível de aninhamento, biblioteca de ícones e peso de traço, tratamento de imagens.

## Components
Por componente: variantes, estados (hover, foco, desabilitado, carregando, erro), notas de comportamento, qual primitivo do shadcn ele envolve.

## Do's and Don'ts
Específicos deste produto (por exemplo "Faça: mostrar nome e data de nascimento do paciente em toda tela clínica", "Não faça: usar vermelho para ênfase que não seja erro").

## Known gaps
O que ainda não foi desenhado ou verificado.
```

## Tokens para o código
- Tailwind v4 ou shadcn: mapeie todo papel de cor para as variáveis CSS da folha de estilo global (`--primary`, `--primary-foreground`, `--background`, `--foreground`, `--muted`, `--border`, `--destructive`, `--ring`, `--chart-*`) e exponha as personalizadas via `@theme inline` (veja `shadcn`).
- Confira o contraste de cada par primeiro plano/fundo antes de commitar; registre as razões na seção Colors.
- Versione o arquivo junto com o código; mudanças no `DESIGN.md` passam por revisão como código.

## Quando rodar `document`
Sistema novo e coerente sem arquivo; arquivo desatualizado depois de divergência; antes de um grande redesenho (para capturar o estado atual); depois da primeira implementação de uma direção nova.

---

# Referência: `references/clinic-ui.md` (considerações de UI para clínicas e saúde)

Contexto: um SaaS para clínicas no Brasil, usado por recepção, profissionais de saúde e gestores, em pt-BR. São considerações de design, não aconselhamento jurídico; pontos legais e regulatórios estão marcados e encaminhados para outras skills. Itens marcados como "pergunta em aberto" não foram confirmados numa página oficial.

## Segurança primeiro: erros são caros
1. **Identifique o paciente em toda tela clínica:** nome completo, data de nascimento ou idade e mais um identificador (número do prontuário) num cabeçalho persistente. Distinga nomes parecidos (mostre data de nascimento, nome da mãe onde o fluxo tiver). Uma ação no paciente errado é a falha de UI de maior gravidade neste domínio.
2. **Confirme ações destrutivas ou irreversíveis** (cancelar consulta, descartar registro, mesclar pacientes) com um diálogo que nomeia o objeto ("Cancelar a consulta de Maria Souza, 12/03 às 14:30?") e a consequência; prefira desfazer a confirmar em ações reversíveis.
3. **Nunca salve automaticamente por cima de conteúdo clínico em silêncio**: mostre "salvo às HH:MM"; proteja contra perda de alterações não salvas; mantenha rascunhos quando a sessão expirar.
4. **Prontuários são, em espírito, só de acréscimo:** edições criam versões com autor e hora; a UI mostra o histórico em vez de sobrescrever (veja `trilha-auditoria`). Regras de guarda de prontuário são assunto de dados e jurídico (`modelar-banco`, `lgpd`).
5. Datas e horas: `DD/MM/AAAA` e hora de 24 horas, fuso horário explícito quando importar, datas relativas ("hoje", "amanhã") só com a data absoluta por perto.
6. Unidades, doses e números: mostre a unidade ao lado do valor, nunca abrevie de forma perigosa; alinhe colunas numéricas à direita com algarismos tabulares. Funcionalidades de prescrição ou dosagem são regulamentadas: pergunta em aberto, confira as regras aplicáveis do CFM e da ANVISA e as implicações de software como dispositivo médico antes de construí-las.

## Usuários e contexto
- **Recepção:** rápida, repetitiva, interrompida o tempo todo, muitas vezes ao telefone. Precisa de fluxos pelo teclado, busca sempre visível, busca rápida de paciente (nome, CPF, telefone), uma agenda do dia com linha clara da hora atual e formulários retomáveis.
- **Profissionais de saúde:** pressão de tempo, alta carga cognitiva, querem o histórico relevante num relance, notas estruturadas mas flexíveis; layouts densos ainda precisam cumprir contraste e tamanho de alvo; ofereça opção de densidade compacta.
- **Gestores:** painéis, relatórios, exportações; tabelas de dados com filtros, visões salvas, exportação em CSV ou PDF.
- **Pacientes (portal ou página de agendamento):** muitos são idosos ou pouco familiarizados com tecnologia; texto grande (16 a 18 px), alto contraste, formulários curtos, familiaridade no estilo WhatsApp para confirmações, caminhos claros de cancelar e remarcar, linguagem simples sem jargão, boa em celular. Cumpra WCAG 2.2 AA no mínimo (`accessibility-wcag22.md`).
- Computadores compartilhados e balcões abertos: as sessões expiram com um aviso que permite estender (WCAG 2.2.1), bloqueiam a tela ou desfocam dados do paciente em inatividade, nunca deixam dados na tela depois do logout.

## Privacidade na tela (contexto da LGPD)
- Dado de saúde é "dado pessoal sensível" pela LGPD (Lei 13.709/2018); projetar para isso significa minimizar o que é mostrado: mascare CPF e telefone em listas (mostre os últimos dígitos), revele sob demanda com registro de auditoria e mostre só os campos de que o papel precisa. Base legal, texto de consentimento e guarda pertencem a `lgpd` e `documentos-legais`; a UI os apresenta com clareza (consentimento em linguagem simples, caixas separadas, nunca pré-marcadas).
- Nenhum dado de paciente em URLs, títulos de página, títulos de aba, eventos de analytics ou toasts de erro; use ids opacos.
- Layouts de impressão e PDF (recibos, atestados, resumos de prontuário) são telas de primeira classe: defina uma folha de estilo de impressão, mostre identidade da clínica, identidade do paciente, data, nome do profissional e espaço para número de registro fornecido pelo usuário; nunca fabrique número de registro nem imagem de assinatura.
- Capturas de tela em ferramentas de suporte e replays de sessão devem mascarar campos de pacientes.

## Linguagem visual
- Calma, confiável, profissional; evite cores de medo como decoração. Muitos produtos de saúde usam "azul médico mais verde" por padrão; trate isso como padrão, não como decisão: escolha a paleta pela marca da clínica (`logo`) e verifique o contraste.
- Reserve o vermelho para erros e alertas críticos, o âmbar para avisos, o verde para sucesso; nunca use cores de status como decoração de marca; sempre combine com texto ou ícone.
- Evite clichês médicos nas imagens (estetoscópios de banco de imagens, apertos de mão); use fotos reais da clínica fornecidas pelo usuário, ou nenhuma. Nunca invente depoimentos de pacientes, credenciais de médicos, contagens de pacientes ou selos de acreditação.
- Gráficos e séries clínicas: eixos e unidades rotulados, paletas seguras para daltonismo, alternativa em tabela.
- Modo escuro útil em consultórios com pouca luz; teste o contraste separadamente.

## Fluxos que merecem desenho deliberado
- Agendamento: escolher serviço, profissional, data e hora numa tela só com disponibilidade ao vivo; mostrar endereço da clínica e pré-requisitos (jejum, documentos) antes de confirmar; confirmação por e-mail ou WhatsApp (veja `whatsapp`, `emails`); remarcação fácil.
- Check-in e status da sala de espera; agenda com cor mais texto para o status da consulta (agendado, confirmado, chegou, em atendimento, concluído, faltou, cancelado).
- Visão do prontuário: cabeçalho do paciente, linha do tempo, seções estruturadas, anexos (exames) com pré-visualização, entradas assinadas ou bloqueadas.
- Cobrança: valores em BRL com duas casas (`Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`), diferença clara entre particular e convênio, recibos (`nota-fiscal`, `pagamentos-brasil`).
- Erro e indisponibilidade: uma mensagem de status clara e um caminho seguro tolerante a offline para visões críticas como a agenda do dia (veja `mobile-pwa`).

## Perguntas em aberto (confirmar antes de confiar)
- Se uma funcionalidade torna o software um dispositivo médico regulado (ANVISA) ou exige certificação como a SBIS para prontuários eletrônicos (resoluções do CFM se aplicam a prontuários eletrônicos): confirme com assessoria jurídica e nas páginas do CFM e da ANVISA.
- Normas de engenharia de usabilidade para software de saúde (IEC 62366-1) e quando se aplicam.
- Versão do eMAG e mapeamento para a WCAG 2.2 em clientes do setor público.

---

# Referência: `references/style-bank.md` (integração com o ui-ux-pro-max, opcional)

O subcomando `system` pode usar o banco pesquisável do projeto `nextlevelbuilder/ui-ux-pro-max-skill`, de licença MIT: estilos, paletas por tipo de produto com primeiros planos pareados por contraste, pares de fontes com links do Google Fonts, diretrizes de UX, tipos de gráfico e notas por stack (dados em CSV mais um script de busca em Python sem dependências). Os dados somam cerca de 3 MB, então NÃO estão incluídos no forja. Baixe só se o usuário concordar e trate os resultados como sugestões que precisam ser conferidas contra o briefing e contra a acessibilidade.

## Baixar
```bash
git clone --depth 1 https://github.com/nextlevelbuilder/ui-ux-pro-max-skill.git /tmp/uipro
# dados e script ficam em src/ui-ux-pro-max/ (data/*.csv, scripts/search.py)
python /tmp/uipro/src/ui-ux-pro-max/scripts/search.py "healthcare clinic booking calm" --design-system
python /tmp/uipro/src/ui-ux-pro-max/scripts/search.py "form error summary" --domain ux
```
Use `python`, `python3` ou `py -3` conforme a máquina (no Windows normalmente `python` ou `py -3`). Alternativas do README dele: instalação como plugin do Claude Code ou o pacote `ui-ux-pro-max-cli`; leia o README antes de rodar qualquer instalador e pergunte ao usuário primeiro.

## Como usar os resultados
1. Uma intenção dominante por consulta, de dois a cinco termos mais uma restrição (tipo de produto, plataforma). Verifique se o domínio devolvido e a primeira linha combinam com o produto; tente de novo uma vez com uma consulta mais estreita; se continuar fora, diga que não houve correspondência verificada e marque a orientação como geral.
2. Prefira `--design-system` para um produto novo; `--domain ux|style|color|typography|chart|product` para uma preocupação específica.
3. Não grave arquivos gerados no projeto (`--persist`, `--output-dir`) sem mostrar o caminho de destino e obter aprovação; nunca use `--force` para sobrescrever um arquivo mestre existente sem aprovação explícita do usuário.
4. Reconcilie com as regras do forja: as linhas "Healthcare App" e "Medical Clinic" do banco sugerem azul calmo mais verde e citam HIPAA; HIPAA é lei dos EUA e não se aplica a uma clínica brasileira (aplica-se a LGPD). Trate as linhas de paleta como ponto de partida e recalcule o contraste.
5. Suas dez categorias de prioridade (acessibilidade, toque e interação, desempenho, escolha de estilo, layout e responsivo, tipografia e cor, animação, formulários e feedback, navegação, gráficos) concordam com a ordem desta skill: correção e acesso primeiro, gosto depois.

## Sem o banco
Raciocine direto: escolha tipo de produto, público, modo; escolha duas ou três direções candidatas contrastantes em uma frase cada; escolha papéis de paleta, um par tipográfico e um padrão de layout; teste a escolha com a pergunta "qualquer produto deste tipo ficaria assim?"; depois registre no `DESIGN.md`.

## Atribuição
Conteúdo resumido do README e do SKILL.md do ui-ux-pro-max (MIT, Copyright 2024 Next Level Builder), lido de `/home/claude/novos/nextlevelbuilder_ui-ux-pro-max-skill`.
