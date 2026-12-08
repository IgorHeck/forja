> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/criar-mcp/SKILL.md`; este texto nunca é carregado pelo Claude.

# Construir um servidor MCP

Um servidor MCP permite que o Claude (ou qualquer cliente MCP) use um serviço por meio de ferramentas. A qualidade do servidor se mede por um modelo conseguir concluir tarefas reais com ele, não por quantos endpoints ele envolve.

## Quando usar
- O usuário quer que o Claude leia ou aja em uma API ou sistema dele (o SaaS de clínicas, um serviço interno, uma ferramenta SaaS sem servidor oficial).
- Um servidor MCP existente precisa ser revisado, testado ou migrado para o SDK atual.

**Não serve para:** instruções reutilizáveis sem conexão viva (`escrever-skill`), projetar a própria API HTTP (`api-design`), um script avulso que chama uma API uma vez, e conectar um servidor já publicado (isso é `claude mcp add`; veja a Regra 18). Os sistemas da Betha são cobertos pelo plugin `betha`, separado.

## Princípios centrais
1. **Tarefas, não endpoints.** Projete as ferramentas em torno do que um modelo precisa realizar. Cubra a API de forma ampla onde for simples e acrescente poucas ferramentas de fluxo onde várias chamadas sempre andam juntas.
2. **Poucas ferramentas bem nomeadas valem mais que muitas espertas.** Nomes, descrições e textos de parâmetros são o único manual do modelo.
3. **Erros são instruções.** Um erro deve dizer ao modelo o que fazer em seguida.
4. **Saídas pequenas.** Pagine, filtre, limite o tamanho da resposta; a janela de contexto é o recurso escasso.
5. **Menor privilégio.** Comece somente leitura; toda ferramenta de escrita é declarada e controlada.
6. **Teste com perguntas que uma pessoa faria**, depois corrija as ferramentas, não as perguntas.

## Fluxo de trabalho
1. **Entender o serviço.** Leia a documentação da API: endpoints, autenticação, limites de uso, modelo de dados. Pergunte ao usuário quais 3-5 tarefas mais importam. Resultado: uma lista de tarefas e as chamadas de API por trás de cada uma.
2. **Ler a documentação do protocolo e do SDK** (Regra 1, Regra 2). Resultado: transporte e versão do SDK escolhidos e anotados.
3. **Projetar a lista de ferramentas** (Regras 5-10) em uma tabela: nome, finalidade, entradas, saída, somente leitura ou não. Mostre ao usuário antes de programar. Resultado: tabela de ferramentas aprovada.
4. **Montar o esqueleto** do projeto: `src/index.ts` (fábrica do servidor e transporte), `src/api.ts` (cliente, erros), `src/tools/`, constantes. Resultado: compila.
5. **Implementar** primeiro as peças compartilhadas (cliente da API com timeout e autenticação, tradutor de erros, auxiliar de paginação), depois cada ferramenta. Resultado: cada ferramenta pode ser chamada.
6. **Compilar e inspecionar.** `npm run build`, depois o MCP Inspector (Regra 14). Resultado: toda ferramenta listada com schema e anotações corretos, cada uma exercitada uma vez.
7. **Avaliar.** Escreva 10 perguntas realistas, somente leitura, com respostas verificáveis, rode um modelo contra o servidor, leia onde ele teve dificuldade (Regra 15). Resultado: ferramentas renomeadas ou remodeladas; arquivo de avaliação salvo.
8. **Proteger e documentar.** Percorra as regras de segurança (Regras 11-13); escreva um README com instalação, variáveis de ambiente, ferramentas e exemplos. Resultado: nenhum segredo no repositório.
9. **Registrar no Claude Code** (Regra 18) depois de mostrar ao usuário o comando exato e o escopo. Resultado: o servidor aparece e uma chamada real funciona.

## Regras

### Escolhas
1. Escolha o transporte conforme onde o servidor roda: stdio para um processo local iniciado pelo cliente; Streamable HTTP para um servidor remoto ou com vários clientes (respostas JSON sem estado são o padrão mais simples de escalar). Não construa sobre o transporte SSE, que foi descontinuado.
2. Linguagem e SDK: TypeScript é o padrão (SDK sólido, tipagem, linting). O SDK oficial de TypeScript tem duas linhas: v2 (`@modelcontextprotocol/server`, a versão estável atual) e v1 (`@modelcontextprotocol/sdk`, só correções de bugs e de segurança). Use a v2 em um servidor novo. Se um projeto já depende da v1, diga isso uma vez, ofereça o codemod oficial (`npx @modelcontextprotocol/codemod@latest v1-to-v2 .`) e continue na v1, a menos que o usuário concorde em migrar. Nunca misture imports das duas. Leia o README do SDK e o índice da documentação antes de escrever código; exemplos na internet costumam ser da v1.
3. Python (FastMCP) é uma boa escolha quando o serviço já tem um cliente Python; as mesmas regras valem.
4. Nomeie o servidor `{serviço}-mcp-server` (TypeScript) ou `{serviço}_mcp` (Python), sem números de versão.

### Projeto das ferramentas
5. Nomes das ferramentas: snake_case, prefixo do serviço, verbo primeiro (`clinic_list_appointments`, `clinic_create_appointment`), porque o servidor ficará ao lado de outros.
6. Cada ferramenta faz uma coisa, tem um `title`, uma descrição que diz o que faz e quando usar, e schemas de entrada validados com Zod (TypeScript) ou Pydantic (Python), com restrições e um `.describe()` em cada campo. Rejeite argumentos desconhecidos onde importar.
7. Defina anotações com honestidade em toda ferramenta: `readOnlyHint`, `destructiveHint`, `idempotentHint`, `openWorldHint`. São dicas para os clientes, não segurança.
8. Ferramentas de listagem e busca recebem `limit` (padrão 20-50) e `offset` ou cursor, e devolvem `has_more` e o próximo offset. Limite a resposta (um limite de caracteres, por exemplo 25.000) devolvendo menos itens e avisando.
9. Ofereça uma saída concisa e uma detalhada onde os registros são grandes; prefira nomes legíveis ao lado dos ids; devolva conteúdo estruturado com uma cópia em texto para clientes que só leem texto.
10. Mensagens de erro dizem o que falhou e o próximo passo: "Consulta não encontrada. Use clinic_list_appointments para ver os ids válidos." Nunca devolva stack traces ou nomes de hosts internos; registre-os no servidor.

### Segurança e autenticação
11. Servidores stdio não devem escrever no stdout texto que quebre o protocolo; registre logs no stderr. As credenciais vêm de variáveis de ambiente fornecidas pela configuração do cliente, nunca do código nem do repositório; valide a presença delas na partida com uma mensagem clara. A especificação do MCP diz que servidores stdio devem ler credenciais do ambiente, não executar o fluxo de autorização HTTP.
12. Servidores HTTP expostos além do localhost devem autenticar toda requisição. A especificação de autorização do MCP (opcional, para transportes HTTP) se baseia no OAuth 2.1: o servidor atua como servidor de recursos, publica o Protected Resource Metadata (RFC 9728), valida que cada token de acesso foi emitido para este servidor (audiência, resource da RFC 8707), rejeita tokens inválidos ou expirados com 401 e escopo insuficiente com 403, aceita tokens só no cabeçalho `Authorization: Bearer` (nunca na query string) e nunca repassa o token de um cliente a outro serviço. Com o SDK de TypeScript use o middleware de bearer e o gancho de verificação de token dele em vez de fazer à mão. Vincule servidores HTTP locais a `127.0.0.1` e valide os cabeçalhos `Host` e `Origin` (proteção contra DNS rebinding).
13. Valide toda entrada: higienize caminhos de arquivo (sem travessia de diretório), confira URLs e identificadores, limite tamanhos, nunca monte comandos de shell com argumentos de ferramenta. Trate o texto devolvido pela API de origem como conteúdo não confiável, pois pode carregar injeção de prompt. Ferramentas de escrita que alteram dados, enviam mensagens, cobram dinheiro ou apagam devem ser separadas, anotadas e descritas de modo que o cliente peça confirmação ao usuário; mantenha a primeira versão somente leitura. Um servidor que toca dados de pacientes ou clientes precisa da revisão de `lgpd` e `seguranca` antes de qualquer uso fora da máquina local.

### Testes e entrega
14. Teste com o MCP Inspector (`npx @modelcontextprotocol/inspector node caminho/do/servidor/index.js`; precisa de um Node recente, veja a documentação dele; o modo `--cli` lista as ferramentas com `--method tools/list` para scripts e CI). Chame cada ferramenta com entrada válida, inválida e vazia. O Inspector guarda tokens OAuth e valores de `env:` no chaveiro do sistema ou, sem um, em um arquivo sem criptografia: não use segredos reais de produção em máquinas compartilhadas.
15. Avaliação: escreva 10 perguntas independentes, somente leitura, realistas, que exijam várias chamadas de ferramentas, tenham uma única resposta verificável e não mudem com o tempo; resolva-as você mesmo primeiro para confirmar as respostas; rode um modelo com o servidor e leia as transcrições atrás de escolhas erradas de ferramenta e chamadas desperdiçadas. Salve-as como um arquivo XML ou JSON no repositório.
16. Portão de qualidade antes do lançamento: o build passa, tipos estritos, sem `any`, sem código duplicado, timeouts em toda chamada ao serviço de origem, cancelamento repassado onde o SDK oferece, README correto.
17. Não publique o pacote nem implante o servidor em lugar nenhum sem mostrar ao usuário o destino, as credenciais de que ele precisa e quem consegue alcançá-lo, e sem obter confirmação explícita.
18. Registre localmente no Claude Code: `claude mcp add --transport http <nome> <url>` para um servidor remoto, ou `claude mcp add --env CHAVE=valor --transport stdio <nome> -- <comando> [args]` para um local (o `--` separa as opções do Claude do comando do servidor). Escopos: `local` (padrão, só você neste projeto), `project` (gravado em `.mcp.json`, compartilhado pelo controle de versão, com pedido de aprovação), `user` (todos os seus projetos). Mostre ao usuário o comando e o escopo antes; nunca faça commit de um segredo no `.mcp.json` (use a expansão `${VAR}`). Conecte só servidores em que confia: conteúdo externo pode carregar injeção de prompt.
19. Windows: se servidores baseados em `npx` precisam de um invólucro `cmd /c` na configuração do Claude Code não foi confirmado nas páginas lidas; confira a página de MCP do Claude Code antes de documentar.

## Anti-padrões
- Uma ferramenta por endpoint com respostas JSON cruas de 100 KB.
- Nomes genéricos (`search`, `get`) que colidem com outros servidores.
- Erros como "400 Bad Request" sem nenhuma pista.
- Uma ferramenta de escrita sem anotação e sem descrição de que é perigosa.
- Credenciais no código, no `.mcp.json` ou em argumentos de ferramenta.
- Logar no stdout em um servidor stdio.
- Pular a avaliação: o primeiro uso real por um modelo acha o que testes unitários nunca acharão.
- Repassar o token de um usuário a uma API de terceiros (confused deputy).

## Encaminhamentos
- `api-design`: se a API por trás do servidor é sua e tem lacunas (paginação, formato de erro) que prejudicam as ferramentas.
- `integracoes-webhooks`: as chamadas ao serviço de origem e as novas tentativas.
- `segredos-config`: como chaves e tokens são guardados e rotacionados.
- `seguranca`, `lgpd`: revisão para servidores que expõem dados sensíveis.
- `testar-webapp`, `verificar`: testar o servidor pronto.
- `escrever-skill`: uma skill que diz ao Claude quando e como usar as ferramentas do servidor.

## Fontes
- [skill mcp-builder (anthropics/skills, Apache-2.0)](https://github.com/anthropics/skills/tree/main/skills/mcp-builder) — processo em quatro fases, nomes de ferramentas, paginação, anotações, método de avaliação (10 perguntas), orientação sobre TypeScript v2 contra v1, checklist de qualidade.
- [Build an MCP server (modelcontextprotocol.io)](https://modelcontextprotocol.io/docs/develop/build-server) — ferramentas, recursos, prompts; regra de logs para servidores stdio.
- [Especificação de autorização do MCP](https://modelcontextprotocol.io/specification/draft/basic/authorization) — opcional, baseada em OAuth 2.1, Protected Resource Metadata, validação de audiência, 401/403, só cabeçalho Bearer, stdio pega credenciais do ambiente.
- [README do SDK TypeScript do MCP](https://raw.githubusercontent.com/modelcontextprotocol/typescript-sdk/main/README.md) — `@modelcontextprotocol/server` é a linha estável atual; instalação e servidor mínimo.
- [Documentação do MCP Inspector](https://modelcontextprotocol.io/docs/tools/inspector) — modos web, `--cli` e `--tui`, aviso sobre armazenamento de segredos.
- [Connect Claude Code to tools via MCP](https://code.claude.com/docs/en/mcp) — `claude mcp add`, escopos, `.mcp.json`, aviso de confiança.
