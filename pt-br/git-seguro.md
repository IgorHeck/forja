> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/git-seguro/SKILL.md`; este texto nunca é carregado pelo Claude.

# Git seguro

Regras e um hook opcional que dificultam executar comandos git destrutivos por acidente. O resultado: nenhum commit, branch ou alteração na árvore de trabalho se perde sem que o usuário tenha lido o comando exato e dito sim.

## Quando usar
- Qualquer tarefa em que o Claude executa git: commitar, criar branches, mesclar, fazer rebase, push, limpar.
- O usuário diz "liga a guarda do git" ou "bloqueia force push" (argumento `ligar`; `desligar` remove).
- Algo foi perdido ou sobrescrito e precisa ser recuperado (use a seção de recuperação).
- Finalizar uma branch: decidir entre merge, PR ou manter.

**Não serve para:** CI do GitHub, issues, PRs, labels e rulesets (`github`); deploys em produção (`lancar`); desembaraçar um repositório bagunçado (`desembaracar`, que usa estas regras).

## Princípios centrais
1. Tudo o que descarta trabalho não commitado ou reescreve ou apaga histórico exige o comando exato mostrado e um sim explícito antes, com ou sem o hook.
2. O trabalho só está seguro depois de commitado: commite cedo em uma branch, para que um erro custe um incremento.
3. O histórico publicado pertence a todos; o histórico local é seu até o push.
4. Prefira a variante reversível de cada comando.
5. O hook é um cinto de segurança, não uma permissão: as regras valem mesmo onde ele não está instalado.

## Fluxo de trabalho
1. **Inspecionar primeiro.** Antes de qualquer ação git não trivial rode `git status`, `git branch --show-current`, `git log --oneline -5` e, antes de um push, `git diff origin/<branch>...HEAD --stat`. Diga a branch e o estado em uma linha.
2. **Branch.** Trabalhe em uma branch de vida curta chamada `tipo/descricao-curta` (`feat/agenda-recorrente`, `fix/login-timeout`). Nunca commite direto na `main`, a menos que o projeto faça assim.
3. **Commit.** Commits pequenos, uma mudança lógica cada, no formato Conventional Commits; adicione por arquivo ou trecho (`git add <arquivo>`, `git add -p`), nunca `git add -A` sem ler o `git status`.
4. **Antes de um passo arriscado** (rebase, reset grande, exclusão em massa) crie um ponto de salvamento: `git branch backup/<nome>` ou uma tag. Barato e removível depois.
5. **Pedido destrutivo.** Mostre o comando exato, diga o que ele vai destruir (quais commits ou arquivos, quantos), cite a alternativa mais segura, depois espere um sim. Nunca agrupe vários comandos destrutivos sob uma única confirmação.
6. **Finalizar a branch.** Rode `verificar`; com resultado verde ofereça exatamente três escolhas: mesclar localmente na branch base, fazer push e abrir um PR, ou manter a branch como está. Confirme a branch base antes de mesclar. Apague uma branch só depois que o usuário pedir e só se estiver mesclada.
7. **`ligar`.** O hook já vem com o plugin (`hooks/git-guard.mjs`, desligado por padrão). Pergunte o escopo (todos os projetos, este projeto versionado, este projeto só o usuário), mostre a mudança, depois defina `"env": { "FORJA_GIT_GUARD": "on" }` no arquivo de configuração correspondente sem sobrescrever outras chaves, e rode os comandos de teste de `references/hook.md`, mostrando a saída. **`desligar`:** remova essa chave; mostre a mudança antes.

## Regras

### Sempre perguntar primeiro (comando exato mostrado, sim explícito)
1. `git push --force`, `-f`, `+ref`, `--delete` e qualquer push que apague uma branch ou tag remota.
2. `git reset --hard`, `git clean -f/-fd/-fx`, `git checkout .`, `git restore .`, `git checkout -- <caminho>` em arquivos com edições não commitadas.
3. `git branch -d/-D`, `git tag -d`, `git stash drop/clear`, `git worktree remove --force`.
4. Reescrita de histórico: `git rebase` (também `-i`), `git commit --amend`, `git filter-branch`, `git filter-repo`, `git reflog expire`, `git gc --prune`.
5. `rm -rf`, `Remove-Item -Recurse -Force` e qualquer `--no-verify` que pule hooks.
6. Qualquer push para a branch padrão, qualquer merge nela, qualquer tag de release.

### Push e reescrita
7. Se uma atualização forçada for realmente necessária (após fazer rebase da sua própria branch não compartilhada), use `git push --force-with-lease`, de preferência a forma explícita `--force-with-lease=<branch>:<sha-esperado>`, porque um `git fetch` em segundo plano enfraquece a forma simples. Nunca `--force` em uma branch que outros usam, e nunca em `main`/`master`.
8. Não faça rebase nem amend de commits já enviados a uma branch compartilhada. Reescrever sua branch privada antes de um PR é aceitável depois de confirmado.
9. Prefira `git revert <sha>` a `reset` para desfazer commits publicados, e `git restore --staged <arquivo>` para tirar da área de stage.
10. Prefira `git stash push -m "<motivo>"` a `reset --hard` quando só quer uma árvore limpa, e `git clean -n` (simulação) antes de qualquer `git clean -f`.

### Commits
11. Use Conventional Commits: `<tipo>[(escopo)][!]: <descrição>`; `feat` é uma versão menor (minor), `fix` um patch; mudanças incompatíveis usam `!` ou um rodapé `BREAKING CHANGE:`. Outros tipos de uso comum: `docs`, `refactor`, `test`, `chore`, `perf`, `ci`.
12. Assunto no imperativo, cerca de 50 a 72 caracteres, sem ponto final; o corpo explica o porquê, não o quê; referencie a issue.
13. Uma mudança lógica por commit; refatoração e mudança de comportamento em commits separados. Testes e o código que cobrem andam juntos.
14. Nunca commite `.env`, chaves, tokens, dumps com dados pessoais ou de pacientes, nem saída de build; confira `git status` e `git diff --cached` antes. Se um segredo foi commitado, ele precisa ser revogado: reescrever o histórico não desfaz o vazamento.
15. Acrescente as linhas de atribuição que a sessão ou o projeto exigem; nunca invente autoria.

### Worktrees
16. Para trabalho em paralelo use `git worktree add -b <branch> ../<pasta>`; uma branch por worktree. Remova com `git worktree remove ../<pasta>` (sem `--force`) ao terminar, depois de conferir o `git status` lá.
17. Verifique que a pasta do worktree está ignorada ou fora do repositório antes de criá-la dentro do projeto.

### Recuperação
18. Erros locais geralmente são recuperáveis: `git reflog` lista onde o `HEAD` esteve; `git branch recovered <sha>` salva um commit perdido; `git reset --hard <sha>` volta (pergunte antes). As entradas do reflog expiram (padrões: 90 dias para alcançáveis, 30 dias para inalcançáveis) e são só locais, então aja rápido e nunca rode `reflog expire` ou `gc --prune`.
19. Trabalho não commitado que foi apagado geralmente não é recuperável pelo git; diga isso antes de executar qualquer coisa que o descarte.
20. Depois de um force-push ruim, pare de fazer push, ache o valor remoto anterior (clones de colegas, interface da hospedagem, `git reflog` de quem fez o push) e restaure com um push confirmado.

## Anti-padrões
- `git add -A && git commit -m "wip"` na `main`.
- `--force` "porque o push foi rejeitado"; faça fetch e integre.
- `git reset --hard` para "limpar" com trabalho não commitado presente.
- Apagar uma branch para arrumar a lista antes de conferir se está mesclada.
- Mega-commits misturando refatoração, funcionalidade e formatação.
- Tratar o hook como única proteção e rodar comandos destrutivos por outros shells.

## Handoffs
- Para `github`: PRs, issues, rulesets, branches protegidas, CI.
- Para `verificar`: antes de todo merge ou push.
- Para `desembaracar`: branch e tags de base para a refatoração.
- Para `lancar`: tags e releases que vão para produção.
- De `aplicar`, `tdd`: cadência de commits após cada etapa verde.
- Hooks: `git-guard` (comandos que reescrevem histórico; desligado por padrão, ligado com `FORJA_GIT_GUARD=on` ou no perfil `strict`) e `bash-guard` (sempre ligado: comandos de shell destrutivos perguntam; `git commit` com segredo no diff preparado é bloqueado; restos de depuração e assuntos fora do Conventional Commits são apontados). Conjunto de regras `common/git-workflow.md` (skill `regras`).

## Fontes
- [Git: git-push](https://git-scm.com/docs/git-push) — `--force` vs `--force-with-lease`, forma explícita de esperado, ressalva do fetch em segundo plano, `--force-if-includes`.
- [Git: git-reflog](https://git-scm.com/docs/git-reflog) — recuperação após reset ou rebase; expiração padrão de 90 e 30 dias; reflogs são locais.
- [Referência de hooks do Claude Code](https://code.claude.com/docs/en/hooks) — entrada do PreToolUse (`tool_input.command`), saída com `permissionDecision`, locais de configuração, comportamento do shell no Windows. Questão em aberto: o `ask` foi conferido só contra o formato documentado.
- [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/) — estrutura da mensagem, `feat`/`fix`, `!` e `BREAKING CHANGE`.
- [mattpocock/skills: git-guardrails-claude-code](https://github.com/mattpocock/skills) (MIT; clone local) — ideia do hook e lista de comandos; reescrito como o script Node `hooks/git-guard.mjs`.
- [ECC: safety-guard](https://github.com/affaan-m/ECC) (MIT; clone local) — padrões vigiados do modo cuidadoso; distinção entre consultivo e imposto.
- [addyosmani/agent-skills: git-workflow-and-versioning](https://github.com/addyosmani/agent-skills) (MIT; clone local) — pontos de salvamento, commits atômicos, worktrees.
- [Superpowers: finishing-a-development-branch](https://github.com/obra/superpowers) (MIT; clone local) — finalização com três opções e confirmação da branch base.

---

## Referência: hook do git-seguro (o git-guard do plugin)

Leia quando o usuário pedir para ligar (`ligar`) ou desligar (`desligar`) a guarda, mudar a lista vigiada ou testá-la.

O hook vem com o plugin: `hooks/hooks.json` registra um hook `PreToolUse` na ferramenta `Bash` que roda `hooks/git-guard.mjs` (Node; sem bash nem jq, então funciona no Windows). **Fica desligado por padrão**: o script sai na hora, a menos que a variável de ambiente `FORJA_GIT_GUARD` seja `on`. Ligado, ele nunca bloqueia direto: responde `ask`, então o Claude Code mostra o pedido de permissão com o motivo e o usuário decide.

### Ligar / desligar

Mostre a mudança e depois mescle isto no arquivo de configuração escolhido sem sobrescrever outras chaves. `ligar` define o valor como `on`; `desligar` remove a chave (ou define `off`).

```json
{
  "env": { "FORJA_GIT_GUARD": "on" }
}
```

Escopos: `~/.claude/settings.json` (todos os projetos), `.claude/settings.json` (este projeto, versionado), `.claude/settings.local.json` (este projeto, só o usuário). Reinicie a sessão depois de mudar.

### O que ele pergunta

Force push (`--force`, `--force-with-lease`, `-f`), apagar branch remota, push direto para `main`/`master`, `reset --hard`, `clean -f`, `checkout .`, `restore .`, `branch -D`, `rebase`, `commit --amend`, `filter-branch`/`filter-repo`, `stash drop/clear`, `--no-verify`, `reflog expire`, `gc --prune=now`. Comandos encadeados com `&&`, `||`, `;` ou pipes são verificados parte por parte. A lista está em `hooks/git-guard.mjs`; edite o array `rules` para mudá-la.

### Teste (mostre a saída ao usuário)

```bash
printf '{"tool_name":"Bash","tool_input":{"command":"git push --force origin main"}}' | FORJA_GIT_GUARD=on node hooks/git-guard.mjs   # imprime uma decisão "ask"
printf '{"tool_name":"Bash","tool_input":{"command":"git status"}}' | FORJA_GIT_GUARD=on node hooks/git-guard.mjs                    # não imprime nada, saída 0
printf '{"tool_name":"Bash","tool_input":{"command":"git push -f"}}' | node hooks/git-guard.mjs                                       # desligado: não imprime nada
```

### Limites

- Ele só vê comandos executados pela ferramenta Bash; outros shells, botões da IDE e scripts não são cobertos.
- Um hook que falha não bloqueia por padrão. Trate-o como cinto de segurança: as regras do SKILL.md valem mesmo com o hook desligado.
- Questão em aberto: o comportamento exato de `permissionDecision: "ask"` em cada cliente (terminal, app desktop) foi conferido só com o formato documentado; se algum cliente o ignorar, use um hook de projeto que saia com código 2 para bloquear.
- Windows: os comandos de hook rodam pelo Git Bash quando instalado, senão pelo PowerShell; `node` precisa estar no PATH.
