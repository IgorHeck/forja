> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/pesquisar-antes/SKILL.md`; este texto nunca é carregado pelo Claude.

# Pesquisar antes de construir (pesquisar-antes)

**Descrição:** pesquisar antes de construir: antes de escrever um utilitário, integração ou dependência nova, procura no próprio projeto, depois em registros de pacotes e em skills ou servidores MCP existentes, e lê a documentação oficial da versão instalada em vez de lembrar uma API de memória. Termina com uma decisão de uma linha: adotar, estender ou construir. Carrega sozinha, sem comando. Não serve para pesquisa de mercado do produto (pesquisar-mercado) nem para escolher entre arquiteturas (decidir).

Corta dois hábitos caros: escrever código que um pacote mantido já oferece, e escrever chamadas de biblioteca de memória que já não batem com a versão instalada. Roda automaticamente quando uma integração, dependência ou utilitário novo está para ser criado; não há comando.

## Quando usar
- Prestes a criar um utilitário, helper, wrapper, parser, cliente ou integração.
- Prestes a adicionar uma dependência, ou a usar uma API de framework que pode ter mudado entre versões (Next.js, Prisma, React, Node).
- O usuário diz "integra com X", "adiciona suporte a Y", "qual biblioteca para Z".
- Escrevendo código específico de framework de memória.

**Não serve para:** pesquisa de mercado, concorrentes ou preços do produto (`pesquisar-mercado`); escolher entre arquiteturas ou fornecedores com trade-offs reais (`decidir`); edições triviais cuja correção não depende da versão de uma biblioteca (renomear, mover arquivos, laços simples).

## Princípios
1. O código mais barato é o que já foi escrito e é mantido por outra pessoa, mas só se servir.
2. A versão instalada é a verdade: a documentação de outra versão maior é uma armadilha.
3. Fontes oficiais valem mais que blogs, respostas de fórum e resumos de IA.
4. Uma decisão só serve se for visível: uma linha dizendo adotar, estender ou construir, com o motivo.
5. A pesquisa tem limite: pare quando a decisão estiver clara; não navegue por navegar.

## Fluxo
1. **Declarar a necessidade** em uma frase, com restrições (linguagem, runtime, licença, hospedagem, tamanho). Se a necessidade é vaga, passe para `interrogar`.
2. **Procurar primeiro no projeto.** Faça grep no repositório por helpers, componentes e padrões existentes; confira o `package.json` e o lockfile por pacotes instalados que já cobrem a necessidade. Resultado: "existe aqui" ou "não existe aqui".
3. **Detectar versões.** Leia o arquivo de dependências (`package.json`, `pyproject.toml`, `requirements.txt`, `go.mod`) e o lockfile para as versões exatas da stack envolvida. Declare: `Next.js 15.x (package.json)`. Se faltar ou for ambíguo, pergunte.
4. **Procurar fora** nesta ordem: biblioteca padrão ou recurso da plataforma, dependências instaladas, o registro de pacotes (`npm search`, `npm view <pacote>`; o site do registro em outros ecossistemas), skills ou servidores MCP existentes para a tarefa, depois o GitHub.
5. **Avaliar candidatos** (no máximo três) por: atende a necessidade, último release e manutenção, downloads semanais ou adoção, licença, tamanho e dependências transitivas, tipos TypeScript, avisos de segurança abertos.
6. **Ler a documentação oficial** da única página relevante da versão instalada (não a página inicial). Use a ferramenta ou servidor MCP de documentação do projeto quando houver; senão, busque a página oficial.
7. **Decidir e dizer em uma linha:** `adotar <pacote>@<versão>` / `estender <pacote> com um wrapper fino` / `compor A + B` / `construir, porque <motivo>`.
8. **Citar.** Quando o código segue um padrão documentado, deixe a URL da documentação na resposta (ou uma linha de comentário no código para escolhas não óbvias).
9. Para pesquisa pesada (muitos candidatos, documentação longa), delegue a um subagente de pesquisa somente leitura, para só a comparação voltar ao contexto principal.

## Regras
### Ordem da busca
1. Sempre procure no repositório antes da internet; uma segunda implementação de algo que já existe é o desperdício mais comum.
2. Prefira, nesta ordem: não construir; reusar no projeto; plataforma ou biblioteca padrão; dependência já instalada; dependência nova pequena e mantida; código próprio.
3. Nunca adicione uma dependência para economizar menos de umas 20 linhas, a não ser que seja uma primitiva sensível à segurança (criptografia, parsing de entrada não confiável, aritmética de datas e fusos), onde uma biblioteca avaliada vale mais que código próprio.

### Avaliando um pacote
4. Confira a licença antes de adotar; para um SaaS comercial evite licenças copyleft (GPL, AGPL), a menos que o usuário aprove depois de ver a consequência.
5. Confira se é mantido: release recente, tracker de issues que responde, sem aviso de descontinuação. Um pacote parado há anos é candidato a evitar, não rejeição automática se for minúsculo e estável.
6. Confira vulnerabilidades conhecidas (`npm audit` depois de instalar, ou a página de avisos) e o tamanho de instalação; prefira pacotes com tipos TypeScript.
7. Fixe a versão que o lockfile resolve; não instale `latest` às cegas, e mostre ao usuário o comando exato antes de rodar (instalar altera o projeto).

### Documentação
8. Nunca use uma função de biblioteca de memória quando a correção depende da assinatura ou do comportamento dela; abra a documentação da versão instalada.
9. Hierarquia de fontes: documentação oficial, depois changelog ou blog oficial, depois padrões da web (MDN, web.dev), depois tabelas de compatibilidade. Stack Overflow, tutoriais e resumos gerados por IA são pistas, não citações.
10. Quando a documentação e o código instalado divergem, confie no código instalado (leia os tipos em `node_modules/<pacote>`) e relate o conflito.
11. Se uma página não puder ser buscada ou um fato não puder ser confirmado, diga e marque como não verificado; nunca preencha a lacuna de memória.
12. Cite APIs descontinuadas encontradas na documentação e use a substituta atual.

### Relato
13. Mantenha a nota de pesquisa curta: necessidade, candidatos (no máximo três) com uma linha cada, decisão, links da documentação. Coloque na resposta, ou em `specs/<número>-<nome>/plano.md` quando alimenta um plano.
14. Respeite os padrões de stack do usuário (TypeScript/Node, React/Next.js, PostgreSQL/Prisma, GitHub Actions, Docker) ao ordenar candidatos, e avise quando a melhor opção está fora deles.

## Antipadrões
- Escrever um helper próprio de data, validação ou HTTP antes de ver o que o projeto e a plataforma já oferecem.
- Copiar um trecho de API de memória ou de um blog de anos atrás, de outra versão maior.
- Adotar o primeiro resultado da busca sem conferir licença, manutenção e tamanho.
- Navegar sem fim: três candidatos e uma decisão bastam.
- Pesquisar no contexto principal e inundá-lo de páginas: delegue a leitura volumosa.
- Aplicar isto a código BFC/Groovy da Betha: o plugin separado `betha` é o dono.

## Encaminhamentos
- `enxuto` — quando a decisão é "construir", manter mínimo.
- `decidir` — quando os candidatos têm trade-offs reais que pedem decisão registrada (ADR).
- `interrogar` — quando a própria necessidade não está clara.
- `seguranca` — revisão de risco de cadeia de suprimentos e dependências de um pacote novo.
- `atualizar-dependencias` — para atualizar o que já está instalado.
- `planejar` — consome a decisão e os links da documentação para o plano.

## Fontes
- [affaan-m/ECC search-first](https://github.com/affaan-m/ECC/tree/main/skills/search-first) (MIT) — necessidade, busca, avaliação, matriz de decisão adotar/estender/compor/construir; parafraseado.
- [addyosmani/agent-skills source-driven-development](https://github.com/addyosmani/agent-skills/tree/main/skills/source-driven-development) (MIT) — detectar stack e versões, buscar a página oficial específica, hierarquia de fontes, citar fontes.
- [Boas práticas do Claude Code](https://code.claude.com/docs/en/best-practices) — dar ao Claude algo contra o que checar e os fatos que ele não enxerga.
- [Documentação do npm: npm-view e npm-audit](https://docs.npmjs.com/cli/v10/commands/npm-view) — comandos de inspeção do registro citados no fluxo.
