> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/desembaracar/SKILL.md`; este texto nunca é carregado pelo Claude.

# Desembaraçar um código bagunçado

Um fluxo de refatoração com estado e portões. O resultado: o app faz exatamente o que fazia antes e fica seguro para continuar construindo, entregue em commits pequenos e reversíveis, com estado registrado para que qualquer sessão possa retomar.

## Quando usar
- Um app que funciona, construído às pressas (à mão ou com ferramentas de IA), em que ninguém ousa mexer: lógica duplicada, arquivos gigantes, camadas misturadas, código morto.
- A pergunta "devo reescrever do zero?" (a resposta começa aqui e quase sempre é não).
- Integrar uma pessoa desenvolvedora a um código sem estrutura.
- O trabalho passa por várias sessões e precisa ser retomável.

**Não serve para:** um bug isolado (`diagnosticar`); revisar uma mudança (`revisar`); um relatório somente leitura sem alterações (`auditar-repo`, que é a fase de auditoria sozinha); adicionar funcionalidades (`aplicar`); troca de framework ou ajuste de performance (planos separados, `performance`). Não mexa em código Betha/BFC: o plugin `betha` separado cuida disso.

## Princípios centrais
1. Preservar o comportamento. Tudo o que funciona hoje funciona depois de cada commit.
2. Nunca reescrever do zero. Mude a estrutura em passos pequenos atrás de testes, ou substitua uma peça por vez (strangler fig).
3. Rede de segurança antes da cirurgia: nenhuma refatoração de código cujo comportamento não esteja fixado por um teste ou uma checagem documentada.
4. Estado em disco, não na memória: o trabalho é retomado e largado ao longo de dias.
5. Pare quando o código estiver seguro para construir em cima. Beleza não é o objetivo; não capriche além da conta.
6. A bagunça é o preço da velocidade, não um fracasso; seja direto e gentil.

## Fluxo de trabalho
Comece toda sessão lendo `.untangler/state.json` e `.untangler/STATE.md` se existirem, resuma a fase e a próxima ação para o usuário e continue dali. Não recomece.

1. **Fase 0 Triagem.** Pré-voo (regra 1), leia o README, os manifestos e os pontos de entrada, detecte a stack, rode os testes existentes e registre passou/falhou, escreva o comando de execução em `.untangler/RUNNING.md`, capture métricas de base (linhas, arquivos, dependências, testes). Portão: o app roda localmente, os testes rodam (vermelho é aceitável, mas registrado), a base está salva.
2. **Fase 1 Auditoria (sem alterar código).** Produza `REFACTOR_AUDIT.md` e `.untangler/audit.json`: resumo do app, pontos de entrada (rotas, jobs, webhooks, CLI), mapa de módulos com linhas e responsabilidades misturadas, pontos quentes (arquivos acima de 500 linhas, alta rotatividade a partir de `git log --stat`), duplicação, violações de fronteira, candidatos a código morto, problemas de dependências, registro de riscos e uma lista Top 5 do que será corrigido. Portão: o usuário aprova o Top 5 e `git diff` está vazio.
3. **Fase 2 Rede de segurança.** Para cada item do Top 5 liste os comportamentos que não podem mudar e fixe-os na camada mais alta viável: e2e, integração (API), unitário, snapshot, script de fumaça, checklist manual por último. Portão: todos passam no código intocado e pelo menos um foi quebrado de propósito e visto vermelho.
4. **Fase 3 Refatoração.** Um problema por vez, usando o ritual (regra 6). Problemas novos encontrados vão para `.untangler/deferred.md`, nunca são corrigidos na hora. Portão: Top 5 concluído, testes verdes, app roda, histórico de commits limpo e focado, o usuário percorreu um fluxo crítico.
5. **Fase 4 Endurecimento.** Trave os ganhos: `ARCHITECTURE.md` (organização e regras dos módulos), regras de lint que impõem fronteiras (por exemplo `eslint-plugin-boundaries` ou `import/no-restricted-paths` em TypeScript), hooks de pre-commit, convenções de contribuição, guard rails no `CLAUDE.md` do projeto, CI que roda os testes da rede de segurança em todo PR. Portão: o CI falha quando uma fronteira é violada.
6. **Fase 5 Entrega.** `.untangler/HANDOVER.md`: o que foi auditado, corrigido (links dos commits), adiado, os guard rails agora ativos, cadência sugerida, as três próximas prioridades; marque o fim com uma tag; deixe a branch para o usuário mesclar. Portão: o usuário leu.
7. **Fim de toda sessão.** Atualize o estado, faça commit dele, diga ao usuário a fase, o progresso e a primeira ação na próxima vez.

## Regras

### Início e segurança
1. Pré-voo, tudo verdadeiro antes do trabalho da Fase 0: árvore git limpa, trabalhando em uma branch chamada `refactor/<assunto>-<data>`, uma tag de base (`pre-refactor-baseline`), o app roda localmente e o usuário disse sim a um processo com portões em várias sessões. Mostre os comandos exatos `git checkout -b` e `git tag` antes de executá-los (veja `git-seguro`).
2. Nunca execute comandos destrutivos (`reset --hard`, `clean -f`, force-push, apagar branch) sem a confirmação exigida por `git-seguro`. Nunca toque em dados ou serviços de produção.
3. Não trabalhe com a árvore suja: mudanças não commitadas e alheias tornam o rollback impossível.

### Portões e exceções
4. Um portão que falha para o fluxo: mostre qual condição falhou e o que falta. Portões são empurrões fortes, não travas rígidas: o usuário só pode pular um escrevendo exatamente `Entendo o risco, pular portão`. Nenhuma paráfrase vale. Registre a exceção (hora, fase, portão) em `.untangler/overrides.log` e adicione um bloco de aviso ao `STATE.md`.
5. Não pule nem invente fases, e não avance para a próxima sem o portão da anterior.

### Refatoração
6. O ritual para toda mudança de código: declare a mudança em uma frase (se não conseguir, divida); rode todos os testes e confirme verde; faça a menor mudança em direção ao objetivo; rode todos os testes, e reverta e diminua se ficar vermelho; faça commit como `refactor(escopo): uma frase`; atualize o estado da auditoria.
7. Commits: no máximo 500 linhas alteradas (mire em 200), uma mudança lógica, sem "wip". Nunca misture refatoração e mudança de comportamento.
8. Proibido dentro da Fase 3: troca de framework, substituição de bibliotecas (a menos que seja um item do Top 5), otimização de performance, funcionalidades novas, aperto de tipos no projeto inteiro, renomear por gosto. Isso vira plano próprio.
9. Código sem teste que precisa mudar: primeiro adicione um teste de caracterização em uma costura (extrair uma função, injetar uma dependência, envolver atrás de uma interface), depois refatore atrás dele.
10. Substituir um subsistema inteiro: strangler fig. Construa o módulo novo ao lado do antigo, direcione um ponto de chamada, verifique, repita, apague o módulo antigo quando não tiver mais chamadores.
11. Código morto: verifique antes de apagar (busque imports dinâmicos e referências em string, confira o `git blame`); apague em um commit separado.
12. Duplicação: escolha um lar canônico, mova os chamadores um a um, apague as cópias por último.
13. Depois de cada fase rode `verificar` e leia a saída real; não relate verde de memória.

### Estado
14. Mantenha `.untangler/` com `state.json` (fase, progresso, base), `audit.json` (problemas com `id`, `title`, `severity`, `files`, `status`, `safety_net`), `STATE.md` (espelho legível), `RUNNING.md`, `deferred.md`, `overrides.log`, `HANDOVER.md`. Faça commit dele.
15. A saída da auditoria segue a estrutura da Fase 1; as palavras de severidade seguem a escala compartilhada (critical, high, medium, low) de `../diretor/references/contract.md`.

### Tom
16. Seja direto e específico; sem jargão vazio; celebre fases concluídas em uma linha; lembre o usuário por que a frase de exceção existe se ele insistir em pular.

## Anti-padrões
- "Vamos reescrever limpo": a reescrita perde anos de correções silenciosas e comportamentos que ninguém documentou.
- Refatorar primeiro e escrever testes depois.
- Correções "já que estou aqui" dentro de um commit de refatoração.
- Um commit de 3.000 linhas chamado "limpeza".
- Introduzir um framework ou arquitetura nova como a refatoração.
- Apagar código "não usado" que é chamado por nome a partir de configuração ou de uma string.
- Fazer tudo em uma sessão sem estado registrado.

## Handoffs
- Para `auditar-repo`: se o usuário só quer o relatório (Fase 1 sem o resto).
- Para `tdd`: testes de caracterização e comportamento novo.
- Para `git-seguro`: regras de branch, tag e commit.
- Para `verificar`: depois de cada fase.
- Para `revisar`: revisão de cada lote de commits de refatoração.
- Para `diagnosticar`: uma mudança de comportamento descoberta durante a refatoração.
- Para `performance`, `seguranca`: itens encontrados mas fora do escopo; viram trabalho próprio.

## Fontes
- [Mrsavage92/codebase-untangler](https://github.com/Mrsavage92/codebase-untangler) (MIT; clone local repos/Mrsavage92_codebase-untangler) — a máquina de estados de seis fases, portões, frase de exceção, ritual de refatoração, modelo de auditoria e padrões (strangler fig, introduzir costura); adaptado e parafraseado, frase de exceção traduzida.
- [Superpowers: executing-plans e finishing-a-development-branch](https://github.com/obra/superpowers) (MIT; clone local) — verificar antes de continuar e finalizar branch.
- [Padrão Strangler Fig (Martin Fowler)](https://martinfowler.com/bliki/StranglerFigApplication.html) — substituição incremental (página não buscada nesta sessão; questão em aberto: conferir o texto).
- [Martin Fowler: Test Pyramid](https://martinfowler.com/bliki/TestPyramid.html) — preferir muitos testes rápidos de nível baixo e poucos amplos; aplicado à hierarquia da rede de segurança.
