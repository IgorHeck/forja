> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/github/SKILL.md`; este texto nunca é carregado pelo Claude.

# Padrão GitHub

Este departamento define um único padrão para o que entra e acontece no GitHub (issues, branches, commits, pull requests, releases, CI) e configura o repositório para que o próprio GitHub cobre esse padrão, sem depender de memória. O resultado garantido: toda mudança percorre issue, branch curta, Conventional Commit, PR com verificações verdes, squash merge, PR de release automático, release com tag, e os workflows que fazem isso são seguros por padrão.

## Quando usar
- Configurar um repositório novo, ou levar um existente ao padrão (`configurar`, `auditar`).
- Escrever uma issue, nome de branch, título e descrição de PR, ou revisar a próxima versão (`issue`, `branch`, `pr`, `release`).
- Criar ou endurecer um workflow do GitHub Actions a partir do catálogo (`ci <tipo>`).
- Limpar branches já mescladas (`limpar`).

**Não serve para:** comandos git perigosos na máquina local, como force-push, reset, clean (`git-seguro`); decidir como dividir um plano em issues (`virar-issues`, que usa o formato de issue definido aqui); o checklist de pré-deploy, rollback e janelas de manutenção (`lancar`); repositórios e convenções Betha/BFC (o plugin separado `betha`).

## Modos
- **build** — executa um subcomando: cria os arquivos de `.github/`, labels, workflows, texto de issue/PR; mudanças de configuração são mostradas antes e aplicadas só após confirmação
- **review** — (`auditar`) compara um repositório existente com este padrão; a saída segue o Review Report de `../diretor/references/contract.md`
- **plan** — como chefe de padrões de repositório e CI de um projeto novo; a saída segue o Department Plan do mesmo contrato

## Princípios
1. Cobrar por máquina, não por memória: regra que o GitHub, um workflow ou um bot não verifica será esquecida.
2. O título do PR é o commit: com squash merge, o título vira o único commit na `main`, e a ferramenta de release o lê para calcular versão e changelog.
3. Pequeno e de vida curta: PRs pequenos, branches apagadas após o merge, uma preocupação por issue.
4. Workflows são código de produção com privilégios de produção: privilégio mínimo, dependências fixadas, entrada não confiável nunca em scripts.
5. Se o repositório já tem padrão próprio, siga-o e relate as diferenças em vez de impor este.
6. Nada é criado, editado ou publicado no GitHub sem mostrar e receber um sim.

## Fluxo (build)
1. Leia o Perfil do Projeto e inspecione o repositório: `.github/`, `git log --oneline -20`, branch padrão, modelos existentes, `gh auth status` e se o plano suporta rulesets.
2. Escolha o subcomando pelo argumento (veja "Subcomandos"). Sem argumento, rode `auditar` e proponha a próxima peça que falta.
3. Se o repositório já tem convenção própria (estilo de commit, nomes de branch, labels), siga-a e liste só as diferenças.
4. Gere arquivos a partir de `references/repo-files.md` e workflows a partir de `references/workflow-catalog.md`, adaptando nomes, caminhos, versão do Node e gerenciador de pacotes ao projeto.
5. Resolva os SHAs das actions no momento da geração (Regra 27) e rode `actionlint` em todo workflow escrito.
6. Mostre tudo ao usuário: arquivos a criar, comandos `gh` para configurações e labels. Aplique só depois de um sim. Sem `gh`, escreva os arquivos e uma lista passo a passo para o usuário.
7. Relate o que foi criado, o que precisa de configuração manual na interface do GitHub e as verificações a marcar como obrigatórias depois que rodarem uma vez.

## Subcomandos
| Subcomando | O que faz |
| --- | --- |
| `configurar` | Preparo único do repositório: arquivos de `.github/`, labels, milestones e as configurações das Regras 17-21 mostradas (ou aplicadas com `gh` após confirmação) |
| `issue` | Escreve uma boa issue a partir de uma conversa, bug ou plano usando os formulários; cria após confirmação. Sem critério de aceite, sem issue |
| `branch` | Cria uma branch com nome derivado da issue (`feat/123-agendamento-online`), ou `mudanca/<nome>` para uma mudança do fluxo forja |
| `pr` | Escreve título e descrição do PR a partir do diff e abre como rascunho após confirmação; para uma mudança, preenche a seção "Mudança" a partir da proposta, do impacto e da verificação |
| `release` | Mostra o que entra na próxima versão (o PR do release-please) e revisa o changelog gerado; o texto para clientes vem das propostas das mudanças arquivadas (`notas-cliente`) |
| `ci [tipo]` | Cria ou ajusta um workflow do catálogo com as regras de segurança aplicadas |
| `limpar` | Lista branches locais e remotas já mescladas e apaga após confirmação; nunca uma branch com commits que não estão na `main` |
| `auditar` | Compara o repositório com este padrão e lista o que falta (modo review) |

## Regras

### Commits, branches e pull requests
1. Use Conventional Commits 1.0.0 em mensagens de commit e títulos de PR: `tipo(escopo): descrição`. Tipos permitidos: `feat`, `fix`, `docs`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`. `fix` gera versão patch, `feat` versão minor, e uma mudança que quebra (um `!` antes dos dois-pontos, ou rodapé `BREAKING CHANGE:` em maiúsculas) gera versão major.
2. Escreva a descrição em minúsculas e no imperativo, sem ponto final, com menos de cerca de 72 caracteres; o porquê vai no corpo. O escopo é a área (`agenda`, `auth`, `api`). Exemplo: `feat(agenda): permite reagendar pelo WhatsApp`.
3. Nomeie branches `tipo/numero-da-issue-descricao-curta` (`fix/87-horario-duplicado`), em minúsculas com hifens, de vida curta (dias, não semanas). Nunca faça commit direto na `main`.
4. Faça merge apenas com squash, com o título do PR como mensagem do commit e o corpo do PR como corpo do commit. Isso mantém o histórico linear e uma entrada por mudança.
5. Todo PR liga uma issue (`Closes #123`), é pequeno o bastante para revisar de uma vez, é aberto cedo como rascunho e preenche o modelo (o quê, por quê, como testar, prints, checklist de testes, docs, sem segredos).
6. PR sem issue ligada recebe aviso, não bloqueio; título de PR fora da convenção é bloqueado pelo workflow `pr-title`, porque os releases dependem dele.
7. Nunca coloque segredos, dados pessoais de pacientes ou clientes, nem dumps de produção em commits, issues, texto de PR ou logs.

### Issues, labels e milestones
8. Use formulários de issue (`.github/ISSUE_TEMPLATE/*.yml`) para bug, funcionalidade e tarefa, e desligue issues em branco no `config.yml` (`blank_issues_enabled: false`) com links de contato para dúvidas e relatos de segurança. `name`, `description` e `body` são chaves obrigatórias; labels listadas num formulário só são aplicadas se já existirem, então crie as labels antes.
9. Toda issue tem: o problema ou objetivo, critérios de aceite (frases verificáveis), o que está fora do escopo, prioridade e área. `issue` se recusa a criar uma sem critérios de aceite.
10. Labels usam prefixos: `tipo:bug|feature|tarefa|docs`, `prio:alta|media|baixa`, `area:<módulo>`, `status:bloqueado|precisa-info`. Mantenha o conjunto pequeno; crie com `gh label create`.
11. Milestones correspondem a versões ou metas de entrega (`v1.0 MVP`, `Piloto clínica X`), com data; toda issue aberta num milestone está no escopo ou é movida para fora explicitamente.
12. Dê às issues títulos de resultado ("Paciente consegue reagendar online"), não de tarefa ("Criar endpoint").

### Releases
13. Use release-please para versões, changelog, tags e GitHub Releases: um workflow com `googleapis/release-please-action` (v4) mais `release-please-config.json` e `.release-please-manifest.json`. Ele mantém um PR de release atualizado; mesclar esse PR atualiza o changelog e os arquivos de versão, cria a tag no commit e cria o GitHub Release. Commits `fix` e `feat` (e `deps`) geram release; `chore` e `build` não.
14. Por padrão o release-please abre seu PR com o `GITHUB_TOKEN` embutido, e PRs criados assim não disparam outros workflows, então as verificações obrigatórias nunca rodam nele. Use um token de GitHub App ou um PAT de escopo restrito guardado como segredo no passo do release-please, ou o PR de release não consegue cumprir as verificações obrigatórias. Decisão do usuário.
15. As notas de versão para clientes são outro produto: o CHANGELOG é técnico; entregue os itens visíveis ao usuário a `notas-cliente`. Para bibliotecas com vários pacotes, changesets é a alternativa (o better-auth usa changesets, não release-please); este padrão mantém o release-please para aplicações.
16. Faça deploy a partir de uma release publicada ou de uma tag, por um ambiente protegido (`lancar` é dono do plano), nunca de uma branch sem revisão.

### Configurações do repositório (`configurar`)
17. Ligue "Automatically delete head branches" (Settings, General, Pull Requests). Só administradores podem definir; em PRs vindos de forks o GitHub confere a configuração no fork, então a branch lá não é apagada sozinha a menos que a opção esteja ligada no fork.
18. Permita apenas squash merge (desative merge commit e rebase merge) e defina a mensagem padrão do commit como título e corpo do PR.
19. Proteja a `main` com um ruleset: exigir pull request, exigir verificações de status (os nomes estáveis dos jobs de `ci`, `pr-title`, `actions-security`), exigir histórico linear, bloquear force push e exclusão, opcionalmente exigir commits assinados. Adicione as verificações obrigatórias só depois de rodarem uma vez, ou nenhum PR consegue ser mesclado.
20. Rulesets estão disponíveis em repositórios públicos no plano gratuito; repositórios privados exigem GitHub Pro, Team ou Enterprise Cloud. Se o plano não tem rulesets, use a proteção de branch clássica com as mesmas configurações e avise. Revisores obrigatórios de ambiente só existem em repositórios públicos nos planos Free/Pro/Team; repositórios privados exigem Enterprise (confirme antes de prometer portões de aprovação).
21. Ligue alertas e atualizações de segurança do Dependabot, secret scanning e push protection onde o plano permitir (gratuito em repositórios públicos; em privados depende do plano, pergunta em aberto a confirmar em Settings, Advanced Security do repositório).

### Arquivos em `.github/` e na raiz do repositório
22. `CODEOWNERS` atribui revisores por caminho (`/prisma/ @dono`, `/.github/ @dono`); combine com um ruleset que exige revisão do dono do código em caminhos sensíveis só quando houver mais de um mantenedor.
23. `SECURITY.md` diz como relatar uma vulnerabilidade de forma privada (e-mail ou relato privado do GitHub), o prazo esperado de resposta e as versões suportadas. `CONTRIBUTING.md` aponta este padrão em 10 linhas.
24. `dependabot.yml` (versão 2) cobre cada ecossistema em uso (`npm`, `docker`, `github-actions`), semanalmente, com `groups` para atualizações minor e patch, um `cooldown` para versões recém-lançadas e `commit-message.prefix` como `chore(deps)` para que os títulos sigam Conventional Commits.
25. Mantenha o modelo de PR e os formulários de issue em português quando equipe e clientes trabalham em português; mantenha os tipos de commit em inglês porque as ferramentas os leem.

### Segurança de workflows (vale para todo workflow)
26. Defina `permissions: {}` no topo do arquivo e conceda a cada job só o que precisa (`contents: read` é o mínimo usual). A permissão padrão do token nas configurações também deve ser somente leitura.
27. Fixe toda action de terceiros no SHA completo de 40 caracteres do commit, com a versão em comentário no fim (`uses: dono/action@<sha> # v4.1.0`); verifique que o SHA pertence ao repositório da própria action, não a um fork. Deixe o Dependabot atualizá-los. Resolva uma tag em SHA com `gh api repos/<dono>/<repo>/commits/<tag> --jq .sha` e confira de novo. Nunca escreva um SHA de memória.
28. Nunca interpole valores não confiáveis (`github.event.pull_request.title`, `head_ref`, corpo da issue, mensagens de commit) em scripts `run:`; passe-os por `env:` e use a variável (`"$PR_TITLE"`).
29. Não use `pull_request_target` nem `workflow_run` com checkout de código do PR; eles rodam com acesso de escrita e segredos. Se o workflow só precisa ler o título do PR, use `pull_request`.
30. Use `actions/checkout` com `persist-credentials: false`, a menos que o job faça push. Dê a todo job `timeout-minutes` e use `concurrency` (cancele execuções antigas de PR, nunca cancele execuções de release ou deploy).
31. Segredos só nos jobs e ambientes que precisam; deploy de produção por ambiente protegido com revisores obrigatórios. Nunca use runners self-hosted em repositórios públicos.
32. Valide toda mudança de workflow com `actionlint` e audite com `zizmor` (workflow `actions-security`). O actionlint confere sintaxe, tipos de expressões e shellcheck nos scripts `run:`; o zizmor encontra injeção de template, permissões excessivas e referências não fixadas.
33. Faça cache de dependências com o cache embutido da action de setup, com chaves de cache vindas do hash do lockfile; nunca faça cache de segredos nem de arquivos `.env`. Rode jobs de PR vindos de forks sem segredos.

### Catálogo de CI
34. Ofereça o catálogo de `references/workflow-catalog.md` em vez de escrever do zero: `quality` (lint e tipos), `unit`, `build`, `e2e`, `migration-check`, `docker-scan`, `dependency-review`, `secret-scan`, `release`, `preview`, `scheduled`, `docs-links`, mais `pr-title`, `codeql`, `actions-security`. Os jobs de build de front-end e back-end ficam no `ci.yml` do próprio projeto; o catálogo acrescenta o que está em volta.
35. Verificações obrigatórias precisam de nomes de job estáveis; renomear um job derruba a exigência em silêncio. Use um job-resumo (`ci-ok`) que dá `needs` nos outros como a única verificação obrigatória.
36. Algumas ferramentas exigem plano: a revisão de dependências em repositórios privados exige GitHub Advanced Security; o CodeQL em repositórios privados exige code security habilitado; o gitleaks-action exige uma chave de licença gratuita em repositórios de organização. Confirme antes de adicioná-las a um repositório privado.

### Mudanças do fluxo forja (`forja/changes/<nome>/`)
37. Uma mudança viaja numa branch chamada `mudanca/<nome>` (kebab-case, verbo primeiro, o nome da pasta). Ela substitui o padrão `tipo/número-descrição` para esse trabalho; os commits nela continuam Conventional Commits, um por grupo de tarefas (feitos pelo `aplicar`).
38. O corpo do PR leva a seção "Mudança: forja/changes/<nome>/" do modelo: link para o `proposal.md` com o porquê em uma frase, resumo de 2 a 4 linhas do impacto vindo do `impact.md` (áreas, maior severidade, migrações) e a evidência de verificação (o placar do `verificar` em modo mudança ou a saída do comando). O título do PR continua `tipo(escopo): descrição`, porque o squash merge o transforma no commit que o release-please lê.
39. Faça merge só depois de o `verificar` em modo mudança não relatar item CRÍTICO (avisos listados no PR) e de as checagens obrigatórias estarem verdes. O arquivamento (`arquivar`) acontece depois do merge, ou no mesmo PR quando o usuário quer `forja/specs/` e os docs atualizados por ele; nunca deixe uma mudança mesclada sem arquivar por muito tempo.
40. As issues de uma mudança vêm do `virar-issues` (uma por grupo de tarefas, labels da Regra 10, link de volta para a pasta da mudança); o PR as fecha (`Closes #n`).
41. As notas de versão para clientes partem do "Por quê / O que muda" das propostas das mudanças da release (arquivadas em `forja/changes/arquivo/`), escritas pelo `notas-cliente`; o CHANGELOG técnico continua sendo saída do release-please.
42. Os arquivos de `forja/changes/` são commitados junto com o código (são as razões dele), nunca com segredos nem dados reais de pacientes; revise-os no PR como código.

## Checklist de revisão
| # | Verificação | Como verificar | Gravidade se falhar |
| --- | --- | --- | --- |
| 1 | `main` protegida por ruleset ou proteção de branch: PR obrigatório, verificações obrigatórias, sem force push | `gh api repos/{o}/{r}/rulesets` e `.../branches/main/protection` | crítica |
| 2 | Só squash merge é permitido; branches de PR são apagadas automaticamente | `gh repo view --json squashMergeAllowed,mergeCommitAllowed,rebaseMergeAllowed,deleteBranchOnMerge` | média |
| 3 | Títulos de PR são validados contra Conventional Commits | Procurar o workflow `pr-title` e sua verificação obrigatória | alta |
| 4 | Releases vêm do release-please (ou de uma alternativa documentada), com CHANGELOG e tags | Procurar workflow, config e manifest; comparar tags com releases | média |
| 5 | O PR de release consegue rodar as verificações obrigatórias (token de App ou PAT) | PR de release aberto: as verificações rodam? | média |
| 6 | Workflows definem `permissions` no topo e por job | Buscar `permissions:` em `.github/workflows/*.yml` | alta |
| 7 | Actions de terceiros fixadas em SHAs completos | Buscar linhas `uses:` sem ref de 40 hex | alta |
| 8 | Nenhum `${{ github.event.* }}` não confiável dentro de `run:` | Buscar expressões de evento em blocos `run:`; rodar zizmor | crítica |
| 9 | Nenhum `pull_request_target` que faça checkout de código do PR | Buscar gatilhos e refs de checkout | crítica |
| 10 | `actionlint` e `zizmor` rodam em mudanças de workflow | Procurar o workflow `actions-security` | média |
| 11 | Formulários de issue existem e issues em branco estão desligadas | Listar `.github/ISSUE_TEMPLATE/` e `config.yml` | baixa |
| 12 | Existe modelo de PR com o checklist e a seção "Mudança" | Procurar `pull_request_template.md` | baixa |
| 13 | Labels com prefixo existem e combinam com os formulários | `gh label list` | baixa |
| 14 | `dependabot.yml` cobre npm, docker e github-actions | Ler o arquivo contra o repositório | média |
| 15 | CodeQL (ou SAST equivalente) roda em PR, main e semanalmente | Procurar `codeql.yml`; checar suporte do plano | média |
| 16 | Secret scanning com push protection ligado, e existe uma varredura de segredos no CI | Configurações do repositório; workflow secret-scan | alta |
| 17 | `CODEOWNERS` e `SECURITY.md` existem e estão atuais | Ler os arquivos | média |
| 18 | Todo job tem `timeout-minutes`; workflows de PR usam `concurrency` | Buscar nos workflows | baixa |
| 19 | O deploy de produção usa ambiente protegido | Ler o workflow de deploy e as configurações do ambiente | alta |
| 20 | Há poucas branches antigas já mescladas | Contagem de `git branch -r --merged origin/main` | baixa |
| 21 | A permissão padrão do `GITHUB_TOKEN` nas configurações é somente leitura | `gh api repos/{o}/{r}/actions/permissions/workflow` | média |
| 22 | PRs de uma mudança usam a branch `mudanca/<nome>`, linkam `forja/changes/<nome>/` e mostram evidência de verificação | Abrir o último PR de mudança | baixa |

## Plano: o que este departamento entrega
- **foundation:** `configurar` completo (configurações, ruleset, labels, formulários, modelo de PR, CODEOWNERS, SECURITY.md, Dependabot); workflows `quality`, `unit`, `build`, `pr-title`, `actions-security`, `secret-scan`; o agregado `ci-ok` como verificação obrigatória.
- **mvp:** `migration-check`, `e2e` nos fluxos críticos, `dependency-review`, `codeql`, `release` com release-please, `docker-scan` e deploy por ambiente protegido (com `lancar`), `docs-links` (com `documentar`).
- **growth:** ambientes de `preview`, jobs de manutenção `scheduled`, merge queue se o volume de PRs pedir, métricas de workflow (duração, instabilidade), commits e releases assinados, limpeza de issues inativas.

Decisões que o usuário costuma ter de tomar: visibilidade e plano do repositório (rulesets e vários recursos de segurança dependem disso); GitHub App ou PAT para o release-please (recomendo App, tokens de vida curta); se modelos de PR e formulários ficam em português (recomendo sim); se exige commits assinados (recomendo depois); quem são os donos do código. Depende de `git-seguro` (segurança local), `virar-issues` (formato de issue), `lancar` (deploy e ambientes), `documentar` (workflow de docs), `segredos-config` (tratamento de segredos), `atualizar-dependencias` (política do Dependabot).

## Anti-padrões
- Merge commits e branches de longa vida; use squash e apague.
- Verificações obrigatórias adicionadas antes de existirem; adicione após a primeira execução verde.
- Tags `@v4` em actions de terceiros; fixe o SHA e comente a versão.
- `pull_request_target` "para o token funcionar em forks"; use `pull_request` e nenhum segredo.
- Colocar o título do PR num passo de shell (`echo ${{ github.event.pull_request.title }}`); passe por `env:`.
- Um `ci.yml` de 400 linhas que faz tudo; divida por preocupação e agregue com `ci-ok`.
- Release com tags e aumentos de versão editados à mão; deixe o release-please cuidar.
- Issues como "corrigir o bug"; sem critério de aceite, sem issue.
- Declarar um recurso do GitHub como disponível sem checar o plano; confira a documentação e a página de configurações.

## Passagens de bastão
- Para `lancar`: o workflow de release e deploy, ambientes protegidos e a release com tag que ele publica.
- Para `notas-cliente`: os itens visíveis ao usuário do CHANGELOG.
- Para `documentar`: o workflow `docs-links` e a regra "a documentação muda no mesmo PR".
- Para `virar-issues`: os campos do formulário de issue e as labels.
- Para e de `aplicar` e `arquivar`: a branch `mudanca/<nome>`, commits por grupo de tarefas, a seção do PR, merge depois do `verificar`, depois arquivar.
- Para `git-seguro`: segurança local (force-push, reset, clean).
- Para `atualizar-dependencias`: agrupamento do Dependabot e política de revisão.
- Para `segredos-config` e `seguranca`: segredos em workflows, secret scanning, decisões de endurecimento.
- Para `testar-webapp`, `tdd` e `migracoes-banco`: os comandos de teste e migração que os workflows executam.

## Fontes
- [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/) — formato da mensagem, mapeamento fix/feat/breaking para SemVer.
- [release-please](https://github.com/googleapis/release-please) e [release-please-action](https://github.com/googleapis/release-please-action) — PR de release, tipos que geram release, arquivos de manifest, permissões, a ressalva do GITHUB_TOKEN, recomendação de squash merge.
- [Documentação do GitHub: sobre rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets) e [regras disponíveis](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets) — disponibilidade por plano (gratuito para públicos, Pro/Team/Enterprise para privados) e os nomes das regras.
- [Documentação do GitHub: exclusão automática de branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-the-automatic-deletion-of-branches) — onde fica a opção, só administrador, comportamento em forks.
- [OpenSpec: docs/opsx.md](https://github.com/Fission-AI/OpenSpec/blob/main/docs/opsx.md) (MIT, Fission AI; lido) — uma pasta por mudança, aplicar e depois arquivar; a convenção de branch e PR é própria do forja.
- [Documentação do GitHub: sintaxe dos formulários de issue](https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/syntax-for-issue-forms) — chaves obrigatórias, labels precisam existir, pasta.
- [Documentação do GitHub: endurecimento de segurança do GitHub Actions](https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions) — injeção de script, fixar SHA, privilégio mínimo, pull_request_target.
- [Referência de opções do Dependabot](https://docs.github.com/en/code-security/dependabot/working-with-dependabot/dependabot-options-reference) — groups, cooldown, prefixo de commit, ecossistemas.
- [zizmor](https://github.com/zizmorcore/zizmor), [actionlint](https://github.com/rhysd/actionlint), [dependency-review-action](https://github.com/actions/dependency-review-action), [Trivy action](https://github.com/aquasecurity/trivy-action), [lychee-action](https://github.com/lycheeverse/lychee-action), [gitleaks-action](https://github.com/gitleaks/gitleaks-action) — o que cada ferramenta verifica e sua exigência de plano ou licença.
- [Documentação do GitHub: personalizando o code scanning (CodeQL)](https://docs.github.com/en/code-security/code-scanning/creating-an-advanced-setup-for-code-scanning/customizing-your-advanced-setup-for-code-scanning) — identificadores de linguagem (`javascript-typescript`, `actions`) e agenda semanal.
- Workflows reais lidos para padrões (MIT, parafraseados, não copiados): morluto/rea (config do release-please, modelo de PR, config do actionlint), better-auth/better-auth (workflows de zizmor e título de PR; ele usa changesets para releases), github/spec-kit (formulários de issue, `config.yml`, CodeQL, Dependabot). Também adaptados: `git-workflow-and-versioning` e `ci-cd-and-automation` (addyosmani/agent-skills), `github-ops` e `git-workflow` (affaan-m/ECC), `triage` e `to-issues` (mattpocock/skills). As skills do better-auth não foram usadas (sem licença); as da trailofbits não foram usadas.

---

# Referências (tradução de `references/workflow-catalog.md`)

## Catálogo de workflows de CI

Ler quando: executar `ci <tipo>` ou montar a base de um repositório. Os modelos são pontos de partida para um projeto Node/TypeScript + PostgreSQL + Prisma + Docker com pnpm; adapte nomes, caminhos e versões.

Convenções usadas em todos os modelos:
- `<SHA>` significa: resolva o SHA completo de 40 caracteres da tag da action no momento da geração (`gh api repos/<dono>/<repo>/commits/<tag> --jq .sha`), coloque-o no lugar e mantenha a versão como comentário no fim (`# v4.1.0`). Nunca invente um SHA. O Dependabot (ecossistema `github-actions`) os mantém atualizados.
- `permissions: {}` no topo; cada job lista o que precisa.
- Todo job tem `timeout-minutes`. Workflows de PR têm `concurrency` com cancel-in-progress.
- Os nomes dos jobs de verificação obrigatória ficam estáveis. O job agregado `ci-ok` é a única verificação obrigatória.
- Valores não confiáveis passam por `env:`, nunca direto em `run:`.

| Arquivo | Roda em | Precisa de plano ou segredo |
| --- | --- | --- |
| `ci.yml` (quality, unit, build, migration-check, ci-ok) | PR, push na main | nada |
| `e2e.yml` | PR para main | nada |
| `docker-scan.yml` | PR que mexe em arquivos Docker, push na main | nada |
| `dependency-review.yml` | PR que mexe em manifests | repositório público, ou Advanced Security em privado |
| `secret-scan.yml` | PR, push, diário | chave de licença do gitleaks-action em repositórios de organização |
| `pr-title.yml` | PR aberto/editado | nada |
| `actions-security.yml` | PR que mexe em `.github/` | nada |
| `codeql.yml` | PR, main, semanal | repositório privado precisa de code security habilitado (confirmar) |
| `release.yml` | push na main | token de GitHub App ou PAT recomendado |
| `preview.yml` | PR | segredo específico da hospedagem |
| `scheduled.yml` | cron semanal | nada |
| `docs-links.yml` | PR que mexe em `docs/` | nada |

### ci.yml: lint e tipos, unitários, build, verificação de migração, agregado

```yaml
name: CI
on:
  pull_request:
  push:
    branches: [main]
permissions: {}
concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}

jobs:
  quality:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@<SHA> # vX
        with:
          persist-credentials: false
      - uses: pnpm/action-setup@<SHA> # vX
      - uses: actions/setup-node@<SHA> # vX
        with:
          node-version-file: .nvmrc
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm lint
      - run: pnpm typecheck

  unit:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@<SHA> # vX
        with:
          persist-credentials: false
      - uses: pnpm/action-setup@<SHA> # vX
      - uses: actions/setup-node@<SHA> # vX
        with:
          node-version-file: .nvmrc
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm test

  build:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@<SHA> # vX
        with:
          persist-credentials: false
      - uses: pnpm/action-setup@<SHA> # vX
      - uses: actions/setup-node@<SHA> # vX
        with:
          node-version-file: .nvmrc
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm build

  migration-check:
    # Falha quando o schema.prisma mudou sem migração, e aplica todas as migrações num banco vazio.
    runs-on: ubuntu-latest
    timeout-minutes: 10
    permissions:
      contents: read
    services:
      postgres:
        image: postgres:17
        env:
          POSTGRES_PASSWORD: postgres
        ports: ["5432:5432"]
        options: >-
          --health-cmd "pg_isready -U postgres" --health-interval 5s
          --health-timeout 5s --health-retries 10
    env:
      DATABASE_URL: postgresql://postgres:postgres@localhost:5432/ci
    steps:
      - uses: actions/checkout@<SHA> # vX
        with:
          persist-credentials: false
      - uses: pnpm/action-setup@<SHA> # vX
      - uses: actions/setup-node@<SHA> # vX
        with:
          node-version-file: .nvmrc
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm prisma migrate deploy
      # Código de saída 2 = o banco migrado difere do schema.prisma (falta uma migração). Flags do Prisma 7+.
      - run: pnpm prisma migrate diff --exit-code --from-config-datasource --to-schema prisma/schema.prisma

  ci-ok:
    # A única verificação de status obrigatória.
    if: always()
    needs: [quality, unit, build, migration-check]
    runs-on: ubuntu-latest
    timeout-minutes: 2
    permissions: {}
    steps:
      - name: Todos os jobs obrigatórios passaram
        env:
          RESULTS: ${{ join(needs.*.result, ',') }}
        run: |
          echo "results: $RESULTS"
          case ",$RESULTS," in *,failure,*|*,cancelled,*|*,skipped,*) exit 1 ;; esac
```

Notas: `--from-config-datasource` e `--to-schema` são as flags do Prisma 7+ (a referência da CLI diz que `--from-url` e `--from-schema-datasource` foram removidas na v7); em um Prisma mais antigo, use as flags da referência da CLI dessa versão. Fixe a imagem do Postgres na versão major de produção.

### e2e.yml: Playwright nos fluxos críticos

```yaml
name: E2E
on:
  pull_request:
    branches: [main]
permissions: {}
concurrency:
  group: e2e-${{ github.ref }}
  cancel-in-progress: true
jobs:
  e2e:
    runs-on: ubuntu-latest
    timeout-minutes: 25
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@<SHA> # vX
        with:
          persist-credentials: false
      - uses: pnpm/action-setup@<SHA> # vX
      - uses: actions/setup-node@<SHA> # vX
        with:
          node-version-file: .nvmrc
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm exec playwright install --with-deps chromium
      - run: pnpm test:e2e
      - uses: actions/upload-artifact@<SHA> # vX
        if: failure()
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 7
```

Limite-se aos fluxos críticos (login, criar/ler o registro central, pagamento em modo de teste). Adicione `e2e` ao `needs` do `ci-ok` quando estiver estável.

### docker-scan.yml: construir e varrer a imagem

```yaml
name: Docker scan
on:
  pull_request:
    paths: ["Dockerfile", ".dockerignore", "package.json", "pnpm-lock.yaml"]
  push:
    branches: [main]
permissions: {}
jobs:
  scan:
    runs-on: ubuntu-latest
    timeout-minutes: 20
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@<SHA> # vX
        with:
          persist-credentials: false
      - run: docker build -t app:${{ github.sha }} .
      - uses: aquasecurity/trivy-action@<SHA> # vX
        with:
          image-ref: app:${{ github.sha }}
          format: table
          exit-code: "1"
          ignore-unfixed: true
          vuln-type: os,library
          severity: CRITICAL,HIGH
```

Use `.trivyignore` com motivo e data de validade para achados aceitos. Rode como não-root no Dockerfile e mantenha segredos fora das camadas da imagem (`containers-ambientes`).

### dependency-review.yml

```yaml
name: Dependency review
on:
  pull_request:
    paths: ["package.json", "pnpm-lock.yaml", "Dockerfile"]
permissions: {}
jobs:
  review:
    runs-on: ubuntu-latest
    timeout-minutes: 5
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@<SHA> # vX
        with:
          persist-credentials: false
      - uses: actions/dependency-review-action@<SHA> # vX
        with:
          fail-on-severity: high
          # allow-licenses: MIT, Apache-2.0, BSD-2-Clause, BSD-3-Clause, ISC   (decidir com o usuário; exclusivo com deny-licenses)
```

Repositórios privados precisam do GitHub Advanced Security para esta action. Adicione `pull-requests: write` mais `comment-summary-in-pr: on-failure` só se quiser um comentário no PR.

### secret-scan.yml

```yaml
name: Secret scan
on:
  pull_request:
  push:
    branches: [main]
  schedule:
    - cron: "17 4 * * *"
permissions: {}
jobs:
  gitleaks:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    permissions:
      contents: read
      pull-requests: read
    steps:
      - uses: actions/checkout@<SHA> # vX
        with:
          fetch-depth: 0
          persist-credentials: false
      - uses: gitleaks/gitleaks-action@<SHA> # vX
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          GITLEAKS_LICENSE: ${{ secrets.GITLEAKS_LICENSE }} # necessária só em repositórios de organização
          GITLEAKS_ENABLE_COMMENTS: "false"
```

Isto complementa, não substitui, o secret scanning do GitHub com push protection. Um segredo vazado é primeiro rotacionado e só depois removido do histórico (`segredos-config`).

### pr-title.yml: verificação de Conventional Commits

```yaml
name: PR title
on:
  pull_request:
    types: [opened, edited, reopened, synchronize]
permissions: {}
jobs:
  validate:
    runs-on: ubuntu-latest
    timeout-minutes: 3
    permissions:
      pull-requests: read
    steps:
      - uses: amannn/action-semantic-pull-request@<SHA> # vX
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
        with:
          types: |
            feat
            fix
            docs
            refactor
            perf
            test
            build
            ci
            chore
            revert
          subjectPattern: ^(?![A-Z]).+$
          subjectPatternError: The subject "{subject}" must not start with an uppercase letter.
```

Usa `pull_request`, não `pull_request_target`, porque só lê o título. PRs de forks recebem token somente leitura, o que basta para esta verificação; confirme na primeira execução. Alguns repositórios usam `pull_request_target` com esta action para postar comentários; esse gatilho exige cuidado (sem checkout de código do PR).

### actions-security.yml: actionlint e zizmor

```yaml
name: Actions security
on:
  pull_request:
    paths: [".github/workflows/**", ".github/actions/**", ".github/zizmor.yml"]
  push:
    branches: [main]
    paths: [".github/workflows/**", ".github/actions/**", ".github/zizmor.yml"]
permissions: {}
jobs:
  actionlint:
    runs-on: ubuntu-latest
    timeout-minutes: 5
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@<SHA> # vX
        with:
          persist-credentials: false
      - name: Run actionlint
        run: |
          bash <(curl -fsSL https://raw.githubusercontent.com/rhysd/actionlint/<TAG>/scripts/download-actionlint.bash) <VERSION>
          ./actionlint -color
        # Prefira um binário de release fixado com checksum, ou uma imagem de contêiner fixada, a executar um script baixado. Decidir com o usuário.
  zizmor:
    if: github.event_name == 'push' || !github.event.pull_request.head.repo.fork
    runs-on: ubuntu-latest
    timeout-minutes: 10
    permissions:
      contents: read
      actions: read
      security-events: write
    steps:
      - uses: actions/checkout@<SHA> # vX
        with:
          persist-credentials: false
      - uses: zizmorcore/zizmor-action@<SHA> # vX
```

`security-events: write` permite ao zizmor enviar SARIF ao code scanning (exige code scanning disponível no plano). Sem isso, rode o zizmor pela CLI e falhe nos achados. As duas ferramentas são estáticas, então não precisam de segredos.

### codeql.yml

```yaml
name: CodeQL
on:
  pull_request:
    branches: [main]
  push:
    branches: [main]
  schedule:
    - cron: "31 5 * * 1"
permissions: {}
jobs:
  analyze:
    runs-on: ubuntu-latest
    timeout-minutes: 30
    permissions:
      contents: read
      security-events: write
    strategy:
      fail-fast: false
      matrix:
        language: [javascript-typescript, actions]
    steps:
      - uses: actions/checkout@<SHA> # vX
        with:
          persist-credentials: false
      - uses: github/codeql-action/init@<SHA> # vX
        with:
          languages: ${{ matrix.language }}
          build-mode: none
      - uses: github/codeql-action/analyze@<SHA> # vX
        with:
          category: /language:${{ matrix.language }}
```

A agenda só roda a partir da branch padrão. Em repositórios privados, confirme que o code scanning está disponível no plano.

### release.yml: release-please

```yaml
name: Release
on:
  push:
    branches: [main]
permissions: {}
jobs:
  release-please:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    permissions:
      contents: write
      pull-requests: write
      issues: write
    outputs:
      release_created: ${{ steps.rp.outputs.release_created }}
      tag_name: ${{ steps.rp.outputs.tag_name }}
    steps:
      - id: rp
        uses: googleapis/release-please-action@<SHA> # v4
        with:
          # Um token de GitHub App ou PAT de escopo restrito aqui permite que as verificações obrigatórias rodem no PR de release.
          token: ${{ secrets.RELEASE_PLEASE_TOKEN }}
          config-file: release-please-config.json
          manifest-file: .release-please-manifest.json
```

`release-please-config.json`:

```json
{
  "$schema": "https://raw.githubusercontent.com/googleapis/release-please/main/schemas/config.json",
  "packages": {
    ".": {
      "release-type": "node",
      "changelog-sections": [
        { "type": "feat", "section": "Features" },
        { "type": "fix", "section": "Bug Fixes" },
        { "type": "perf", "section": "Performance" },
        { "type": "docs", "section": "Documentation" },
        { "type": "chore", "section": "Chores", "hidden": true }
      ]
    }
  }
}
```

`.release-please-manifest.json`: `{ ".": "0.1.0" }` (a versão atual). Um job de deploy pode ter `needs: release-please` e rodar `if: needs.release-please.outputs.release_created == 'true'` contra um ambiente `production` protegido (veja `lancar`).

### preview.yml: deploy de preview por PR (modelo, depende da hospedagem)

```yaml
name: Preview
on:
  pull_request:
    types: [opened, synchronize, reopened, closed]
permissions: {}
concurrency:
  group: preview-${{ github.event.pull_request.number }}
  cancel-in-progress: true
jobs:
  deploy:
    if: github.event.action != 'closed' && github.event.pull_request.head.repo.full_name == github.repository
    runs-on: ubuntu-latest
    timeout-minutes: 15
    environment: preview
    permissions:
      contents: read
      pull-requests: write
    steps:
      - uses: actions/checkout@<SHA> # vX
        with:
          persist-credentials: false
      # Substitua pelo passo de deploy da hospedagem (Vercel, Fly, Cloud Run...). Use só banco de preview e credenciais de teste.
      - run: echo "deploy preview for PR $PR_NUMBER"
        env:
          PR_NUMBER: ${{ github.event.pull_request.number }}
```

Só para PRs do próprio repositório (forks não recebem segredos). Previews usam chaves de sandbox e um banco de teste populado sem dados reais de pacientes. Um job para `closed` deve derrubar o preview.

### scheduled.yml: manutenção semanal

```yaml
name: Scheduled maintenance
on:
  schedule:
    - cron: "43 6 * * 1"
  workflow_dispatch:
permissions: {}
jobs:
  audit:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@<SHA> # vX
        with:
          persist-credentials: false
      - uses: pnpm/action-setup@<SHA> # vX
      - uses: actions/setup-node@<SHA> # vX
        with:
          node-version-file: .nvmrc
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm audit --audit-level high
  stale:
    runs-on: ubuntu-latest
    timeout-minutes: 5
    permissions:
      issues: write
      pull-requests: write
    steps:
      - uses: actions/stale@<SHA> # vX
        with:
          days-before-stale: 60
          days-before-close: 14
          exempt-issue-labels: "prio:alta,status:bloqueado"
```

O job stale é opcional. Workflows agendados só rodam a partir da branch padrão e o GitHub pode pausá-los em repositórios inativos.

### docs-links.yml: verificação de links e formato do Markdown (combina com `documentar`)

```yaml
name: Docs
on:
  pull_request:
    paths: ["docs/**", "README.md", "**/*.md"]
permissions: {}
concurrency:
  group: docs-${{ github.ref }}
  cancel-in-progress: true
jobs:
  links:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@<SHA> # vX
        with:
          persist-credentials: false
      - uses: lycheeverse/lychee-action@<SHA> # v2
        with:
          args: --no-progress --root-dir "$(pwd)" --cache --max-cache-age 1d './docs/**/*.md' './README.md'
          fail: true
```

Adicione um `.lycheeignore` para localhost e URLs privadas. Rode um linter de Markdown (por exemplo markdownlint-cli2) como segundo passo se o usuário quiser verificar formato; confirme a ferramenta antes de adicionar.

---

# Referências (tradução de `references/repo-files.md`)

## Arquivos e configurações do repositório

Ler quando: executar `configurar`, `issue`, `pr` ou `auditar`. Tudo aqui é mostrado ao usuário antes de ser escrito ou aplicado. Os comandos usam `gh` (GitHub CLI); sem ele, dê ao usuário os mesmos passos pela interface web.

### 1. Configurações com `gh` (mostrar primeiro, aplicar após confirmação)

```bash
# Métodos de merge e exclusão automática da branch do PR
gh repo edit --enable-squash-merge --squash-merge-commit-message pr-title-description --enable-merge-commit=false --enable-rebase-merge=false --delete-branch-on-merge
# Conferir o resultado
gh repo view --json squashMergeAllowed,mergeCommitAllowed,rebaseMergeAllowed,deleteBranchOnMerge
# Permissão padrão do token de workflow como somente leitura
gh api -X PUT repos/{owner}/{repo}/actions/permissions/workflow -f default_workflow_permissions=read -F can_approve_pull_request_reviews=false
```

As flags acima existem no `gh repo edit` (conferido com `gh repo edit --help`); `pr-title-description` faz o título do PR ser o assunto do commit e o corpo do PR ser o corpo do commit. Confira de novo com `--help` na versão do usuário.

### 2. Ruleset para `main` (repositório público no plano gratuito, ou privado em Pro/Team/Enterprise)

Crie com `gh api -X POST repos/{owner}/{repo}/rulesets --input ruleset.json` depois que o usuário confirmar o JSON. Os nomes dos campos vêm da documentação REST "Create a repository ruleset".

```json
{
  "name": "protect-main",
  "target": "branch",
  "enforcement": "active",
  "bypass_actors": [],
  "conditions": { "ref_name": { "include": ["~DEFAULT_BRANCH"], "exclude": [] } },
  "rules": [
    {
      "type": "pull_request",
      "parameters": {
        "dismiss_stale_reviews_on_push": true,
        "require_code_owner_review": false,
        "require_last_push_approval": false,
        "required_approving_review_count": 0,
        "required_review_thread_resolution": true
      }
    },
    {
      "type": "required_status_checks",
      "parameters": {
        "strict_required_status_checks_policy": true,
        "required_status_checks": [{ "context": "ci-ok" }, { "context": "validate" }]
      }
    },
    { "type": "required_linear_history" },
    { "type": "non_fast_forward" },
    { "type": "deletion" }
  ]
}
```

Notas: um mantenedor solo não consegue aprovar o próprio PR, então use `required_approving_review_count: 0` até existir uma segunda pessoa; depois suba para 1 e ative `require_code_owner_review`. Os valores de `context` das verificações são os nomes dos jobs (o job `validate` do `pr-title.yml`, o job `ci-ok`); adicione-os só depois de rodarem uma vez. Se o plano não tem rulesets, configure a proteção de branch clássica com a mesma intenção.

### 3. Labels

```bash
gh label create "tipo:bug"       --color D73A4A --description "Algo não funciona como deveria"
gh label create "tipo:feature"   --color 0E8A16 --description "Funcionalidade nova"
gh label create "tipo:tarefa"    --color 1D76DB --description "Trabalho técnico ou operacional"
gh label create "tipo:docs"      --color 0075CA --description "Documentação"
gh label create "prio:alta"      --color B60205
gh label create "prio:media"     --color FBCA04
gh label create "prio:baixa"     --color C5DEF5
gh label create "area:agenda"    --color 5319E7   # uma por módulo do produto
gh label create "status:bloqueado"     --color 000000
gh label create "status:precisa-info"  --color D4C5F9
```

### 4. Formulários de issue (`.github/ISSUE_TEMPLATE/`)

`config.yml`:

```yaml
blank_issues_enabled: false
contact_links:
  - name: Dúvida ou conversa
    url: https://github.com/<owner>/<repo>/discussions
    about: Perguntas gerais e ideias
  - name: Vulnerabilidade de segurança
    url: https://github.com/<owner>/<repo>/security/advisories/new
    about: Relate de forma privada, não abra issue pública
```

`bug.yml`:

```yaml
name: Bug
description: Algo não funciona como deveria
title: "fix: "
labels: ["tipo:bug"]
body:
  - type: textarea
    id: problema
    attributes:
      label: O que acontece
      description: Descreva o problema e o que era esperado. Não inclua dados reais de pacientes ou clientes.
    validations:
      required: true
  - type: textarea
    id: passos
    attributes:
      label: Passos para reproduzir
      placeholder: |
        1. Abrir ...
        2. Clicar em ...
        3. Ver o erro
    validations:
      required: true
  - type: textarea
    id: criterio
    attributes:
      label: Critério de aceite
      description: Frases verificáveis que provam que o bug foi resolvido.
    validations:
      required: true
  - type: dropdown
    id: prioridade
    attributes:
      label: Prioridade
      options: [Alta, Média, Baixa]
    validations:
      required: true
  - type: input
    id: area
    attributes:
      label: Área ou módulo
      placeholder: agenda, financeiro, prontuário...
  - type: textarea
    id: ambiente
    attributes:
      label: Ambiente
      description: Navegador, versão do sistema, produção ou homologação.
```

`feature.yml` (mesmo padrão): título `"feat: "`, label `tipo:feature`; campos `problema` ("Qual problema ou objetivo?"), `proposta` ("Como deve funcionar?"), `criterio` (obrigatório), `fora-do-escopo` ("O que não entra?"), `prioridade` (dropdown), `area`.

`tarefa.yml` (mesmo padrão): título `"chore: "`, label `tipo:tarefa`; campos `objetivo`, `criterio` (obrigatório), `fora-do-escopo`, `prioridade`, `area`.

### 5. Modelo de pull request (`.github/pull_request_template.md`)

```markdown
<!-- Título do PR no padrão: tipo(escopo): descrição. Ex.: feat(agenda): permite reagendar pelo WhatsApp -->

## Mudança (forja)
<!-- Só quando o PR vem de uma mudança do forja. Apague a seção caso contrário. -->
Mudança: forja/changes/<nome>/
- Proposta: <link para proposal.md, 1 frase de "Por quê">
- Impacto: <resumo de 2 a 4 linhas das áreas impactadas e dos riscos de impact.md>
- Verificação: <saída ou resumo do `verificar` em modo mudança: tarefas N/N, 0 críticos>

## O quê
<!-- O que muda, em 1 a 3 frases. -->

## Por quê
<!-- O problema ou objetivo. Closes #123 -->

## Como testar
<!-- Passos para verificar. -->

## Evidência
<!-- Prints ou GIFs para mudanças de tela. -->

## Checklist
- [ ] Testes novos ou ajustados e passando
- [ ] Documentação atualizada no mesmo PR (docs/, README), ou será sincronizada por `arquivar` (mudança do forja)
- [ ] Sem segredos, tokens ou dados reais de pacientes
- [ ] Migração segue expandir/contrair (se houver)
- [ ] Sem mudança que quebra a API, ou marcada com `!` no título
```

### 6. CODEOWNERS (`.github/CODEOWNERS`)

```text
# O último padrão que casar vence. Troque por usuários ou times reais.
*                   @<owner>
/prisma/            @<owner>
/.github/           @<owner>
/docs/decisoes/     @<owner>
```

### 7. SECURITY.md

```markdown
# Política de segurança

## Como relatar uma vulnerabilidade
Não abra issue pública. Use o relato privado do GitHub (aba Security, "Report a vulnerability") ou escreva para <e-mail de segurança>.
Inclua: o que encontrou, passos para reproduzir e o impacto. Nunca inclua dados reais de pacientes.

## O que esperar
- Confirmação de recebimento em até <N> dias úteis.
- Avaliação e plano de correção em até <N> dias úteis.
- Aviso quando a correção for publicada.

## Versões com correção de segurança
<Somente a versão mais recente / lista de versões>
```

### 8. dependabot.yml

```yaml
version: 2
updates:
  - package-ecosystem: npm
    directory: /
    schedule:
      interval: weekly
    cooldown:
      default-days: 7
    groups:
      minor-and-patch:
        update-types: [minor, patch]
    commit-message:
      prefix: "chore(deps)"
  - package-ecosystem: github-actions
    directory: /
    schedule:
      interval: weekly
    groups:
      actions:
        update-types: [minor, patch]
    commit-message:
      prefix: "ci(deps)"
  - package-ecosystem: docker
    directory: /
    schedule:
      interval: weekly
    commit-message:
      prefix: "build(deps)"
```

Atualizações de segurança de pacotes vulneráveis ignoram o `cooldown`. Saltos major chegam como PRs individuais para revisão. Ajuste `directory` em monorepos (`directories` aceita uma lista).

### 9. CONTRIBUTING.md (curto)

Dez linhas: o caminho de uma mudança (issue, nome da branch, Conventional Commit, PR com modelo, verificações verdes, squash), a lista de tipos com um exemplo, como rodar os testes localmente, link para `docs/README.md`, link para o SECURITY.md.

### 10. Configuração do actionlint (`.github/actionlint.yaml`)

Só é necessária para rótulos de runners self-hosted ou variáveis de configuração. Não crie quando tudo roda em runners hospedados pelo GitHub.
