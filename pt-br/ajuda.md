> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/ajuda/SKILL.md`; este texto nunca é carregado pelo Claude.

# Ajuda do forja

O índice do plugin forja. Diz ao usuário qual comando serve para a situação dele e como as peças funcionam juntas, e sempre lê a lista atual de um arquivo em vez de adivinhar.

## Quando usar
- O usuário não sabe qual comando rodar, pergunta o que o forja faz ou como o diretor funciona.
- O usuário descreve uma situação ("tenho uma ideia solta", "algo está lento", "vou lançar") e precisa do ponto de entrada certo.
- Alguém quer a lista de skills prontas e das ainda não construídas.

**Não serve para:** fazer o trabalho (chame a própria skill), dúvidas sobre o Claude Code em geral, ou editar o plugin (`escrever-skill`).

## Princípios centrais
1. **O registro é a fonte da verdade.** `skills/diretor/references/registry.md` lista toda skill, seu papel, quando se aplica, seu modelo e seu status. Leia-o e a pasta `skills/` a cada vez; não confie em uma lista decorada e não copie a tabela para a sua resposta.
2. **Responda à situação, não ao catálogo.** Recomende um comando (dois no máximo), diga por quê e mostre a linha exata para digitar.
3. **Nunca apresente uma skill `planned` como disponível.** Diga que ainda não foi construída e ofereça a alternativa pronta mais próxima.
4. **Curto.** O usuário pediu direção, não um manual.

## Fluxo de trabalho
1. **Ler a lista.** Abra `../diretor/references/registry.md` (a coluna Status: `ready` ou `planned`) e liste as pastas de `skills/`. Resultado: o conjunto atual de skills prontas.
2. **Decidir a intenção.**
    - Sem argumento, ou "lista" / "ajuda": mostre a visão geral (Regra 2) e pergunte o que o usuário quer fazer.
    - Uma situação: mapeie com a tabela de situações (Regra 3), confirme que a skill está pronta, responda.
    - "Como funciona" ou "diretor": explique a Regra 7.
    - "O que está pronto": imprima só a coluna Status agrupada por setor, a partir do arquivo lido no passo 1.
    - "Como desligo a triagem automática", "o que é uma mudança": explique as Regras 5 e 6.
3. **Responder** com a linha de comando, uma frase de por quê, o que ela vai produzir e o próximo passo.
4. **Oferecer rodar.** Não rode sem um sim quando a skill altera arquivos.

## Regras

### O que é o forja
1. O forja é um plugin de skills que se comportam como setores de uma empresa, coordenados pelo `diretor`. Cada setor pode ser chamado direto (`/forja:<skill>`) ou convocado pelo diretor. Um segundo tipo, as ferramentas, é usado durante a construção e nunca é convocado como setor. Dois agentes dão apoio: o `mentor` (Opus; decisões difíceis e consolidação de relatórios) e o `explorador` (Haiku; mapeamento do repositório somente leitura). As versões de leitura em português de todas as skills estão em `pt-br/`.

### Visão geral a mostrar (grupos, não a lista completa)
2. Apresente os grupos com uma linha cada, citando dois ou três comandos típicos, e mande o usuário ao registro para o resto:
    - **O fluxo da mudança (todo pedido novo ou mudança):** `explorar` (pensar a fundo), `propor` (caminho rápido: proposta, specs, impacto, design, tarefas), `especificar` (proposta e specs delta), `impacto` (onde mexe, quem é afetado, quais docs), `planejar` (design e tarefas), `aplicar` (implementar as tarefas), `verificar` (conferir contra as specs), `arquivar` (levar specs e docs para o sistema), `mudanca` (o hub: iniciar `forja/`, listar mudanças, status).
    - **Começar uma ideia:** `interrogar` (afiar uma ideia vaga), `pesquisar-mercado`, `definir-mvp`, `priorizar`, `estimar`.
    - **Planejar e decidir:** `decidir`, `virar-issues`, `tdd`.
    - **Design e front-end:** `design-ui`, `shadcn`, `react-boas-praticas`, `angular`, `logo`.
    - **Linguagens e frameworks:** `java-spring`, `node-typescript`, `python-backend`, `go-backend`, `dotnet`, `angular`; padrões por linguagem com `regras`.
    - **Dados e back-end:** `modelar-banco`, `migracoes-banco`, `multi-tenant`, `api-design`, `jobs-filas`, `upload-arquivos`, `integracoes-webhooks`, `auth`, `emails`.
    - **Qualidade e revisão:** `revisar`, `verificar`, `diagnosticar`, `corrigir-build`, `auditar-repo`, `desembaracar`, `tdd`, `testes-integracao`, `cobertura-testes`, `testar-webapp`, `performance`, `testes-carga`.
    - **Segurança e conformidade:** `seguranca`, `lgpd`, `trilha-auditoria`, `documentos-legais`, `segredos-config`, `git-seguro`.
    - **Lançamento e operação:** `lancar`, `github`, `containers-ambientes`, `observabilidade`, `backup-recuperacao`, `incidentes`, `custos-cloud`.
    - **Brasil:** `pagamentos-brasil`, `nota-fiscal`, `whatsapp`, `migracao-dados`.
    - **Processo e memória:** `documentar`, `progresso-marcos`, `aprender`, `retrospectiva`, `sessao`, `resolver-feedback-pr`.
    - **Extras:** `video-lancamento`, `engenharia-reversa`, `saas-boilerplate`, `criar-mcp`, `escrever-skill`, `modelos`, `enxuto`, `compacto`.
   Algumas dessas podem estar `planned`: confira o registro antes de recomendar uma.
3. Situação para comando (confira o Status primeiro):

| O usuário diz | Sugira |
| --- | --- |
| "Tenho uma ideia solta" | `interrogar`, depois `definir-mvp` |
| "Planejar um sistema inteiro ou uma feature grande" | `/forja:diretor montar <descrição>` |
| "Confere meu projeto todo" | `/forja:diretor revisar` |
| "Não sei qual skill" | `/forja:diretor encaminhar <pedido>` |
| "Feature ou mudança nova" | `propor` (ou `forja <pedido>` e deixar a triagem escolher), depois `aplicar`, `verificar`, `arquivar` |
| "Quero pensar a fundo primeiro" | `explorar` |
| "Quais mudanças estão abertas, qual o status" | `mudanca` |
| "Aplica o plano / termina e atualiza a documentação" | `aplicar`, depois `arquivar` |
| "Bug esquisito" | `diagnosticar` |
| "Antes do commit ou PR" | `revisar`; antes de dizer pronto, `verificar` |
| "Algo está lento" | `performance` (carga pesada: `testes-carga`) |
| "Vou para produção" | `lancar` |
| "Escolha difícil" | `decidir` |
| "Pausando ou retomando" | `sessao salvar` / `sessao retomar` |
| "Qual modelo?" | `modelos recomendar <tarefa>` |
| "Respostas longas demais ou muitos tokens" | `compacto`, `enxuto` |
| "Fazer uma skill" | `escrever-skill` |
| "O build quebrou / não compila" | `corrigir-build` |
| "Instalar padrões de código / regras da minha stack" | `regras instalar` |
| "Quanto está coberto / testes fracos" | `cobertura-testes` |
| "Testar com banco real / simular parceiros" | `testes-integracao` |
| "Gastar menos tokens / modo econômico" | `/forja:nivel baixo` |
| "Quanto contexto a forja usa?" | `node "${CLAUDE_PLUGIN_ROOT}/scripts/forja-custo.mjs"`, depois `/context` e `/usage` |
| "A forja está bem instalada?" | `node "${CLAUDE_PLUGIN_ROOT}/scripts/forja-doctor.mjs"` |

4. Se a situação não combina com nada, diga isso e ofereça o `diretor encaminhar`, que roteia por uma tabela no registro.

### O fluxo da mudança
5. Uma mudança é uma pasta `forja/changes/<nome>/` com `proposal.md`, specs delta, `impact.md`, `design.md` e `tasks.md`, escritos antes de qualquer código; `forja/specs/` guarda o comportamento atual do sistema e só o `arquivar` o atualiza (junto com as partes certas de `docs/`). O rigor é `leve`, `padrao` ou `completo` e define quantos artefatos são escritos. As skills de planejamento escrevem só dentro da pasta da mudança e param; aplicar exige um novo pedido explícito. Se `forja/` ainda não existe, `mudanca iniciar` a cria depois que o usuário confirma. As regras detalhadas estão nas próprias skills; não as repita.

### Triagem automática e configurações
6. Sem nomear nenhuma skill, um pedido dentro de um projeto é triado pelo `diretor`, que chama as skills de que o trabalho precisa (também quando o usuário escolheu a errada). Escrever `forja ...` no início de uma mensagem sempre o inicia. As configurações vão no bloco `env` do `settings.json` do Claude Code:
    - `FORJA_AUTO=off` (ou `prefix`): sem aviso de triagem em mensagens comuns; só mensagens que começam com `forja` ou um comando `/forja:` são tratadas.
    - `FORJA_ROUTER=off`: desliga o hook roteador por completo.
    - `FORJA_GIT_GUARD=on`: liga o `hooks/git-guard.mjs`, que pede confirmação antes de comandos git arriscados (desligado por padrão; também ligado no perfil `strict`).
    - `FORJA_HOOK_PROFILE=minimal|standard|strict` (padrão `standard`): quanto os outros hooks fazem. `minimal` mantém só o roteador, a nota de início de sessão e os bloqueios de segurança (segredos, comandos destrutivos); `standard` acrescenta proteção de configs, avisos de restos de depuração, checagem da mensagem de commit, o retrato antes da compactação, lembretes de compactar e a checagem ao parar; `strict` transforma avisos em confirmações, liga o git-guard e o formatador.
    - `FORJA_DISABLED_HOOKS=id,id`: desliga hooks específicos (`router`, `git-guard`, `bash-guard`, `edit-guard`, `output-trim`, `post-edit`, `session-start`, `pre-compact`, `suggest-compact`, `stop-check`); `FORJA_HOOKS=off` desliga todos.
    - **Nível de gasto** `baixo` | `medio` (padrão) | `alto`: quantas skills e agentes a forja pode rodar, quais modelos, profundidade da revisão, tamanho das respostas e quantas linhas de log o `output-trim` mantém. Defina com `/forja:nivel` (projeto em `forja/config.yaml`, `--pessoal`, `--sessao`), por tarefa com "forja alto: ...", ou como padrão do usuário com `FORJA_NIVEL`. `node "${CLAUDE_PLUGIN_ROOT}/scripts/forja-custo.mjs"` mostra o custo de contexto da forja.
    - `FORJA_FORMAT=on` (roda o formatador do projeto depois das edições), `FORJA_TYPECHECK=on` (tsc depois de editar TypeScript), `FORJA_COMPACT_AT` / `FORJA_COMPACT_EVERY` (limites do lembrete de compactar).
   A tabela de todos os hooks, evento, perfil e efeito é `hooks/hooks.metadata.json`; a explicação está em `docs/hooks.md`. Hooks só acrescentam notas, perguntam ou bloqueiam segredos; nunca reescrevem o prompt. Leia os arquivos dos hooks se o usuário perguntar o comportamento exato.
   **Regras e instalação.** Padrões de código por linguagem são instalados com `/forja:regras` (script `scripts/forja-regras.mjs`); `node "${CLAUDE_PLUGIN_ROOT}/scripts/forja-doctor.mjs"` confere a instalação inteira (Node, git, configuração dos hooks, regras da stack detectada, `forja/`, `.gitignore`) e diz como corrigir cada problema.

### O diretor
7. Explique em cinco linhas: `/forja:diretor revisar [caminho]` audita um sistema existente (cada setor relevante relata sobre a própria área, o mentor resolve conflitos, um relatório consolidado é salvo em `docs/diretor/`); `montar <descrição>` planeja um sistema novo ou uma feature grande por fases; `continuar` executa um plano aprovado um item por vez; `encaminhar <pedido>` escolhe a única skill dona de um pedido; `equipe` mostra a lista de setores. Ele monta primeiro um perfil do projeto (com no máximo duas perguntas), mostra o custo antes de começar (quantos subagentes, quantos em Opus), não altera nada além de `docs/diretor/` em `revisar` e `montar`, e pede confirmação antes de tocar produção, dinheiro, documentos legais, dados pessoais ou exclusões. Um setor que ainda não foi construído aparece como "sem responsável ainda", nunca é simulado. Os detalhes estão em `skills/diretor/SKILL.md` e em suas `references/`.

### Tom e limites
8. Responda no idioma do usuário (português para este usuário), mantenha identificadores e comandos como estão escritos e nunca invente um comando. Se perguntarem algo que o forja não tem, diga isso e aponte a skill mais próxima ou o `escrever-skill`.
9. As skills de temas jurídicos e fiscais (`lgpd`, `documentos-legais`, `nota-fiscal`, `pagamentos-brasil`, `trilha-auditoria`) são orientação de engenharia, não aconselhamento jurídico ou contábil; diga isso ao recomendá-las. Os sistemas da Betha e o código BFC pertencem ao plugin `betha`, separado.

## Anti-padrões
- Colar o catálogo inteiro: o usuário perguntou o que fazer a seguir.
- Responder de memória quando o registro pode ter mudado.
- Recomendar uma skill planejada como se funcionasse.
- Rodar uma skill (e alterar arquivos) só porque o usuário perguntou o que ela faz.
- Explicar os internos do forja quando o usuário queria um comando.

## Encaminhamentos
- `mudanca`: estrutura, status e atualização do fluxo da mudança. `propor` / `explorar`: pontos de entrada de uma mudança nova.
- `diretor`: `encaminhar` para pedidos únicos, `equipe` para a lista de setores, `montar` e `revisar` para sistemas inteiros.
- `modelos`: dúvidas de modelo. `sessao`: pausar e retomar. `escrever-skill`: estender o plugin.
- Todas as outras skills: a ajuda só aponta para elas, não duplica o conteúdo delas.

## Fontes
- `skills/diretor/references/registry.md` — papéis, aplicabilidade, modelos, status e a tabela de roteamento (leia a cada vez).
- `skills/diretor/SKILL.md` e `skills/diretor/references/contract.md` — subcomandos do diretor e o contrato de relatórios.
- `hooks/forja-router.mjs`, `hooks/git-guard.mjs` e `hooks/hooks.json` — a triagem automática e as configurações do git guard (leia os comentários do cabeçalho).
- `docs/AUTHORING.md` — o padrão da casa que toda skill segue.
- [Extend Claude with skills (documentação do Claude Code)](https://code.claude.com/docs/en/skills) — skills de plugin têm o prefixo `/nome-do-plugin:nome-da-skill`.
- [Subagentes (documentação do Claude Code)](https://code.claude.com/docs/en/sub-agents) — agentes incluídos em um plugin e o campo model deles.
- [Documentação de plugins do Claude Code](https://code.claude.com/docs/en/plugins) — como plugins e suas skills são instalados e descobertos.
