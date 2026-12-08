> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/virar-issues/SKILL.md`; este texto nunca é carregado pelo Claude.

# Do plano para issues (virar-issues)

**Descrição:** transforma o tasks.md de uma mudança em `forja/changes/<nome>/` (ou um plano ou PRD aprovado) em issues do GitHub, uma por grupo de tarefas que qualquer pessoa consegue pegar sozinha, cada uma com o checklist das suas tarefas, critérios de aceite vindos dos cenários da spec, link de volta para a pasta da mudança, dependências e labels, usando os formulários de issue da skill github; cai para arquivos Markdown quando o projeto não usa GitHub. Mostra a lista completa antes e só cria issues depois de confirmação explícita do usuário, nunca em lote e em silêncio. Argumento: caminho da pasta da spec ou do plano (opcional). Não serve para escrever o plano (planejar) nem para triar issues existentes ou fluxo de PR (github).

Converte os grupos de tarefas de uma mudança (`forja/changes/<nome>/tasks.md`) em issues bem formadas, para o trabalho poder ser atribuído, acompanhado e paralelizado. Criar uma issue publica; nada é criado antes de o usuário ver e aprovar a lista.

## Quando usar
- Uma mudança tem `tasks.md` (planejado, não necessariamente aplicado) e o usuário quer no GitHub.
- O `tarefas.md` ou um plano fora do fluxo de mudanças está aprovado e o usuário quer no GitHub.
- Uma spec ou PRD precisa ser dividida em itens de tracker.
- O projeto não usa GitHub: produza arquivos Markdown de ticket.

**Não serve para:** escrever ou alterar o plano (`planejar`); configuração do repositório, formulários de issue, labels, regras de branch e fluxo de PR (`github`); triar bugs que chegam (`github`); uma issue avulsa que o usuário dita (crie depois de confirmar).

## Princípios
1. Uma issue por fatia vertical que uma pessoa consegue pegar sozinha e demonstrar.
2. Issue sem critério de aceite não é criada.
3. Dependências são explícitas, para a ordem do trabalho ficar visível.
4. Publicar é irreversível o bastante para merecer confirmação: mostrar primeiro, criar depois.
5. Siga as convenções do próprio repositório; relate as diferenças, não imponha.

## Fluxo
1. **Detectar o tracker.** Rode `gh auth status` e `gh repo view --json nameWithOwner` (somente leitura). Sem remoto GitHub ou sem autenticação: mude para arquivos Markdown e diga isso.
2. **Ler as convenções.** Formulários de issue existentes em `.github/ISSUE_TEMPLATE/`, labels (`gh label list`), milestones, e os formulários de issue e labels definidos pela skill `github`. Use os do próprio repositório se existirem.
3. **Carregar a fonte.** Anuncie `Usando a mudança: <nome>` e leia `forja/changes/<nome>/tasks.md` com `proposal.md`, as specs delta, `impact.md` e `design.md` (aceita-se o caminho de um plano ou PRD quando não há pasta de mudança). Confira se os artefatos estão prontos e aprovados; se não, pare e pergunte. Tarefas já marcadas são puladas.
4. **Rascunhar as fatias.** Padrão: uma issue por grupo de tarefas (`## 1. ...`) do `tasks.md`, levando o checklist dele. Um grupo grande demais para uma sessão focada é dividido; um grupo trivial é juntado ao que precisa dele; um grupo horizontal (só banco, só UI) é juntado à fatia que ele serve, nunca publicado sozinho.
5. **Rascunhar cada issue** pelo modelo abaixo: título, resumo, requisitos cobertos (nomes dos requisitos e cenários da spec que o grupo implementa), critérios de aceite (as `verificação:` das tarefas e os cenários da spec), tarefas como checklist com seus ids, link de volta para `forja/changes/<nome>/`, dependências (grupos anteriores), labels da skill `github` (`tipo:`, `prio:`, `area:`; ponha tarefas `⚠ confirmar` nas notas), tamanho.
6. **Sabatinar o usuário.** Apresente a lista numerada: título, bloqueada por, o que entrega, labels. Pergunte: a granularidade está certa? as dependências estão certas? juntar ou dividir algo? Itere até aprovar.
7. **Confirmar a ação.** Diga exatamente o que vai acontecer: "criar N issues em `dono/repo`, labels X, milestone Y". Espere um sim explícito.
8. **Criar em ordem de dependência** (bloqueadoras primeiro) para as seguintes poderem referenciar números reais. Prefira um único lote confirmado com a lista visível, relatando cada URL criada; pare no primeiro erro e relate.
9. **Ligar.** Use as relações nativas quando o `gh` instalado suportar (`gh issue create --blocked-by`, `--parent`; veja `gh issue create --help`); senão escreva "Bloqueada por #N" no corpo.
10. **Registrar.** Acrescente o número da issue ao título de cada grupo em `tasks.md` (`## 2. API (#45)`), sem mexer nas tarefas, e relate a lista. Os commits e o PR do `aplicar` referenciam esses números.

Modelo do corpo da issue:

```markdown
## Resumo
<o que esta fatia entrega, do ponto de vista do usuário>

## Requisitos cobertos
Requirement: Reagendar consulta; cenários: Horário livre, Horário ocupado (forja/changes/<nome>/specs/agendamento/spec.md)

## Critérios de aceite
- [ ] <critério observável e testável>
- [ ] <critério>

## Tarefas
- [ ] 2.1 <tarefa> — verificação: <como no tasks.md>
- [ ] 2.2 <tarefa> — verificação: <...>

## Mudança
`forja/changes/<nome>/` (proposta, impacto, design, tarefas); branch `mudanca/<nome>`

## Bloqueada por
#<n> ou "nenhuma - pode começar agora"

## Notas
<riscos, links para seções do plano.md, ADRs>
```

## Regras
1. Nunca crie, edite, rotule, feche nem comente issues antes de mostrar a lista exata e receber a confirmação explícita do usuário nesta conversa; um "pode seguir com o plano" genérico não basta, e a criação em lote nunca é silenciosa.
2. Nunca crie uma issue sem critérios de aceite, referência a requisito e declaração de bloqueio (mesmo "nenhuma").
3. Uma issue por fatia vertical; nunca uma issue por camada (banco, API, UI) do mesmo comportamento.
4. Use os formulários de issue do repositório quando existirem; senão use os formulários definidos pela skill `github`. Mapeie os campos do formulário para seções do corpo quando o `gh` não conseguir renderizar um formulário.
5. Use `--body-file` com um arquivo temporário ou entrada padrão para os corpos, nunca texto do usuário inline numa string de comando de shell; e nunca coloque segredos, credenciais nem dados reais de paciente em issues.
6. Aplique só labels que existem (`gh label list`); proponha labels novas em vez de criá-las em silêncio.
7. Crie as issues em ordem de dependência e pare na primeira falha; não repita às cegas, o que poderia duplicar issues.
8. Antes de criar, procure duplicatas (`gh issue list --search`) e relate as correspondências em vez de criar cópias.
9. Não feche, não altere nem reordene issues pré-existentes, e não mexa numa issue pai além de ligar.
10. Sem GitHub, grave um arquivo por issue em `docs/issues/<NN>-<slug>.md` (bloqueadoras primeiro, `Bloqueada por` com os números) e diga onde estão; não invente outro tracker.
11. Não atribua pessoas, defina milestones nem adicione a projetos sem pedido; proponha na lista.
12. Mantenha títulos abaixo de uns 70 caracteres, no imperativo e na língua do usuário.

## Antipadrões
- Criar dezenas de issues num laço silencioso.
- Issues horizontais ("criar tabelas", "montar todos os endpoints") que não entregam nada sozinhas.
- Copiar o `tarefas.md` inteiro numa única issue gigante.
- Issues com título mas sem critérios de aceite.
- Criar labels ou milestones na hora.
- Esquecer de ligar as bloqueadoras, e o trabalho começar na ordem errada.

## Encaminhamentos
- `planejar` — dono do `tasks.md`, fonte dos grupos e da ordem; devolva a ele os defeitos do plano.
- `mudanca` — status e local da mudança.
- `github` — formulários de issue, labels, milestones, convenções de branch e PR que esta skill usa.
- `priorizar`, `estimar` — ordenar e dimensionar as issues.
- `aplicar` — executa os grupos de tarefas; os números das issues podem ser citados em commits e PRs.
- `git-seguro` — protege as operações locais do repositório em volta do trabalho.

## Fontes
- [OpenSpec: opsx.md e concepts.md](https://github.com/Fission-AI/OpenSpec/blob/main/docs/opsx.md) (MIT, Fission AI; lido) — tasks.md como a lista de trabalho rastreada de uma mudança; o passo grupo-para-issue é próprio do forja.
- [mattpocock/skills: to-tickets, triage](https://github.com/mattpocock/skills) (MIT) — fatias tracer-bullet com arestas de bloqueio, sabatinar o usuário sobre a granularidade antes de publicar, criação em ordem de dependência, alternativa de arquivos locais.
- [github/spec-kit](https://github.com/github/spec-kit) (MIT) — a ideia do taskstoissues (tarefas viram issues no GitHub); o texto do comando em si não foi lido, só a ideia é usada.
- [Manual do GitHub CLI: gh issue create](https://cli.github.com/manual/gh_issue_create) — flags `--title`, `--body-file`, `--label`, `--milestone`, `--template`, `--parent`, `--blocked-by`, `--blocking` (buscado e lido).
- [Documentação do GitHub: adicionar sub-issues](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/adding-sub-issues) — até 100 sub-issues por issue pai e 8 níveis de aninhamento.
