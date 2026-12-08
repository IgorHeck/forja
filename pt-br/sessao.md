> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/sessao/SKILL.md`; este texto nunca é carregado pelo Claude.

# Higiene de sessão

Um chat não é memória. Esta ferramenta tira o que importa da conversa e coloca em arquivos pequenos, para que uma sessão nova (ou outra pessoa) continue sem reexplicar, e mantém a janela de contexto limpa durante o trabalho.

## Quando usar
- Parar por hoje, trocar de máquina ou passar o trabalho a outra pessoa: salvar.
- Começar uma sessão em um trabalho que já começou: retomar.
- A conversa está longa, as respostas estão vagas ou lentas, ou uma tarefa terminou e outra começa: decidir entre `/compact`, `/clear` e uma nota de passagem.
- Tocar duas frentes de trabalho em paralelo: worktrees.

**Não serve para:** o arquivo de marcos e status do projeto (`progresso-marcos`), o registro de um problema resolvido para buscas futuras (`aprender`), uma retrospectiva da equipe (`retrospectiva`).

## Princípios centrais
1. **Duas camadas de memória.** O estado durável do projeto (marcos, decisões, próximas ações) fica em `docs/progresso.md`; o "onde eu estava nesta sessão", que é volátil, fica em `.forja/sessao.md`. Não misture.
2. **Escreva o que os arquivos não dizem.** Não copie especificações, planos, issues, ADRs, commits ou diffs para a nota; aponte para eles por caminho ou URL.
3. **As falhas são a parte valiosa.** O que não funcionou e por quê evita que a próxima sessão repita o erro.
4. **Evidência, ou não está "pronto".** Uma coisa só entra como funcionando com prova (teste, saída de comando, URL).
5. **Retire dados sensíveis.** Uma nota de sessão pode vazar; nunca inclua segredos, tokens ou dados pessoais.
6. **Compacte nas fronteiras, não no meio de um raciocínio.**

## Fluxo de trabalho

### Salvar (`salvar`, o padrão)
1. **Reunir fatos** de `git status`, `git diff --stat`, `git log --oneline -n 10`, do último resultado de teste ou build e da conversa. Resultado: nenhuma afirmação sem fonte.
2. **Conferir o arquivo durável.** Se `docs/progresso.md` existe, atualize primeiro o `Now`, as próximas ações e as decisões dele (veja `progresso-marcos`); a nota da sessão acrescenta só o que é específico da sessão. Resultado: nenhum status duplicado.
3. **Escrever `.forja/sessao.md`** com o modelo da Regra 4. Resultado: o arquivo existe e tem menos de cerca de 100 linhas.
4. **Retirar sensíveis e mostrar.** Procure segredos (Regra 7), mostre o arquivo ao usuário e pergunte se algo está errado ou faltando. Resultado: o usuário confirmou.
5. **Oferecer o próximo passo:** dar um `/rename` na sessão e fechar; ou `/clear` e começar a próxima tarefa com a nota.

### Retomar (`retomar`)
1. **Ler** `docs/progresso.md` e `.forja/sessao.md` por inteiro. Se nenhum existir, diga isso e pare; não reconstrua de memória.
2. **Verificar o estado** contra a nota: `git status`, branch atual, último commit, rodar o comando de reprodução listado. Resultado: uma linha de diferença entre o que a nota diz e o que é verdade.
3. **Repetir de volta** em quatro linhas: objetivo, estado, a primeira próxima ação e qualquer coisa que mudou desde que a nota foi escrita. Espere o ok do usuário antes de editar.
4. **Continuar** a partir da primeira próxima ação; pule as abordagens listadas em "Não funcionou" a menos que haja um motivo novo.

### Decisões de contexto
Use a Regra 10 para escolher entre `/compact`, `/clear`, `--continue` e uma sessão nova.

## Regras

### A nota
1. Local: `.forja/sessao.md` na raiz do repositório (crie `.forja/` se preciso). Mantenha um único arquivo atual; os antigos vão para `.forja/arquivo/AAAA-MM-DD.md` ou são apagados.
2. Coloque `.forja/` no `.gitignore`, a menos que o usuário queira a nota compartilhada; a nota contém trabalho em andamento e opiniões.
3. Em uma passagem para outra pessoa ou agente, nomeie o destinatário na primeira linha ("Para: próxima sessão do Claude / Maria").
4. Modelo (não omita nada; escreva "nenhum" quando vazio):

```markdown
# Nota de sessão — AAAA-MM-DD HH:MM
Projeto: <nome> | Branch: <branch> | Último commit: <sha curto>
Objetivo deste trecho: <uma frase>

## Feito (com evidência)
- <o quê> — prova: <teste/comando/URL>

## Não funcionou (e por quê)
- <abordagem> — falhou porque: <erro exato ou motivo>

## Decisões (com o porquê)
- <decisão> — porque <motivo>; alternativa descartada: <x>

## Em aberto / ainda não tentado
- <ideia ou pergunta>

## Arquivos tocados
| Arquivo | Estado | Observação |
| --- | --- | --- |
| caminho | pronto / em andamento / quebrado | ... |

## Reproduzir o estado
<comandos exatos: instalar, ambiente necessário (só nomes, nunca valores), migrar, iniciar, o teste que falha>

## Próxima ação (a primeira coisa a fazer)
1. <verbo no início, concreta, com caminho>

## Skills sugeridas para a próxima sessão
- <skills do forja a chamar primeiro>
```

5. Referencie artefatos, não os copie: "plano: `specs/x/plano.md`", "issue: #123". A nota é o que os artefatos não contêm.
6. Decisões sempre levam o motivo. Uma decisão sem o porquê é rediscutida.
7. Retire sensíveis antes de salvar: chaves de API, tokens, senhas, strings de conexão, cookies, nomes de pacientes ou clientes, CPF, e-mails. Escreva o nome da variável, nunca o valor. Procure com `grep -nEi "(key|token|secret|senha|password|cpf|bearer)"` na nota e corrija o que aparecer.
8. Nunca coloque a nota em um lugar que seja publicado (uma pasta de docs pública, um pacote).

### Gestão de contexto (Claude Code)
9. `/context` mostra o que enche a janela; `/compact [instruções]` troca o histórico por um resumo e pode receber o que manter ("mantenha o teste que falha e as decisões de schema"); `/clear` começa vazio e deixa a sessão anterior recuperável com `/resume`. O `CLAUDE.md` e as regras do projeto são recarregados, então regras pertencem a eles, não ao chat.
10. Escolha:
    - Mesma tarefa, conversa longa, ainda coerente: `/compact` com instruções de foco, em uma fronteira (depois da exploração e antes da implementação, depois de um marco passar nas verificações, antes de trocar de subproblema).
    - Tarefa nova e sem relação: `/clear`, depois de salvar uma nota se o trabalho antigo está inacabado.
    - Contexto poluído por tentativas falhas ou respostas se desviando: salve, depois `/clear` e retome pela nota; um resumo compactado pode levar a confusão junto.
    - Continuação no dia seguinte: `claude --continue` (a sessão mais recente neste diretório) ou `claude --resume <nome>`; use uma nota de qualquer forma quando a sessão nova não deva herdar a transcrição antiga.
11. Não compacte no meio de uma operação de vários passos (uma migração, uma refatoração com renomeação pela metade). Termine ou crie um ponto de controle antes.
12. Dê nome às sessões a que vai voltar: `claude -n <nome>` ao iniciar ou `/rename <nome>`; retome com `claude --resume <nome>` ou `/resume <nome>`. Uma sessão sem nome só é achada pelo título gerado ou pelo seletor.
13. Faça a leitura pesada em um subagente (o `explorador`), para que só os achados entrem no contexto principal.
14. Automação opcional: hooks podem lembrar de compactar em um limite de contexto; isso é uma configuração que o usuário instala, não algo que esta ferramenta muda em silêncio.

### Trabalho em paralelo
15. Para duas tarefas independentes ao mesmo tempo, use um worktree por tarefa: `claude --worktree <nome>` cria `.claude/worktrees/<nome>/` em uma branch `worktree-<nome>`; coloque `.claude/worktrees/` no `.gitignore`. Cada worktree é um checkout novo: instale as dependências nele e liste os arquivos não versionados necessários (como `.env`) em um arquivo `.worktreeinclude`.
16. Antes de sair de uma sessão em worktree, faça commit ou copie o que precisa. Sair e escolher remover apaga o diretório do worktree e a sua branch, com o trabalho dentro; mostre ao usuário o que seria perdido e peça confirmação antes.
17. Nunca rode duas sessões no mesmo diretório de trabalho editando os mesmos arquivos; retome a mesma sessão em dois terminais só com `--fork-session`.
18. Cada worktree precisa da sua própria nota de sessão; nomeie-a pela branch.

## Anti-padrões
- Salvar um resumo da transcrição: ele repete o chat e omite as falhas.
- Uma nota que diz "corrigi o bug" sem prova nem commit.
- Manter o status em `.forja/sessao.md` em vez de `docs/progresso.md`.
- Colar o conteúdo do `.env` "para a próxima sessão conseguir rodar".
- Compactar automaticamente no meio de uma refatoração e perder a lista dos arquivos que faltam renomear.
- Retomar confiando na nota sem conferir o `git status`.

## Encaminhamentos
- `progresso-marcos`: marcos, bloqueios e decisões duráveis; atualize a cada salvamento.
- `aprender`: quando a sessão resolveu algo que vale buscar depois.
- `git-seguro`: commits e pushes antes de sair.
- `aplicar`, `verificar`: a próxima ação costuma ser o próximo item do plano, conferido antes de marcar.
- `documentar`: quando as decisões da nota merecem um ADR.
- Hooks: `session-start` lembra a próxima sessão de que existe `.forja/sessao.md` (e lista as mudanças ativas); `pre-compact` grava `.forja/compactacao.md` com branch, commits, arquivos alterados e mudanças ativas antes de toda compactação, e diz ao resumidor o que manter. Os dois ficam em `hooks/` e podem ser desligados (`FORJA_DISABLED_HOOKS`).

## Fontes
- [Manage sessions (documentação do Claude Code)](https://code.claude.com/docs/en/sessions) — `--continue`, `--resume`, `/resume`, `/rename`, `/clear`, `/compact [instruções]`, `/context`, `--fork-session`.
- [Run parallel sessions with worktrees (documentação do Claude Code)](https://code.claude.com/docs/en/worktrees) — `--worktree`, local e nome da branch, pergunta ao sair, `.worktreeinclude`.
- [comandos save-session e resume-session (affaan-m/ECC, MIT)](https://github.com/affaan-m/ECC) — a ideia de registrar o que funcionou com evidência, o que falhou e por quê, ideias não tentadas, estado dos arquivos e verificar antes de retomar; e a skill strategic-compact (compactar nas fronteiras das tarefas, não de forma arbitrária).
- [skill handoff (mattpocock/skills, MIT)](https://github.com/mattpocock/skills/tree/main/skills/productivity/handoff) — não duplicar outros artefatos, referenciá-los; retirar dados sensíveis; seção de skills sugeridas.
- [using-git-worktrees (obra/superpowers, MIT)](https://github.com/obra/superpowers/tree/main/skills/using-git-worktrees) — detectar o isolamento existente primeiro, ignorar a pasta do worktree, preparar o projeto em cada worktree.
