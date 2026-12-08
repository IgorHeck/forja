> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/infra-como-codigo/SKILL.md`; este texto nunca é carregado pelo Claude.

**Descrição:** Infraestrutura como código. Descreve a infraestrutura de nuvem em código versionado com Terraform/OpenTofu (ou Pulumi): state remoto com lock, módulos, um state por ambiente, plan no CI e apply com aprovação, detecção de drift, tags obrigatórias, IAM de privilégio mínimo, importação de recursos criados no console e estimativa de custo em pull requests (Infracost). Neutra quanto ao provedor, com exemplos em AWS. Gatilhos: terraform, opentofu, pulumi, infraestrutura como código, IaC, tfstate, state remoto, módulo terraform, terraform plan, drift, importar recurso, IAM mínimo, tags de custo, infracost, criar infra na nuvem. Não é para: Dockerfiles e compose (containers-ambientes), armazenamento de segredos (segredos-config), análise de fatura (custos-cloud).

# Infraestrutura como código

Este departamento cuida de como a infraestrutura de nuvem é definida, alterada e auditada: toda rede, banco, bucket, fila, registro DNS e permissão é descrita em código versionado, revisada em pull request, planejada pelo CI e aplicada por um pipeline automatizado e aprovado. O resultado é que qualquer ambiente pode ser recriado a partir do repositório e nenhuma mudança em produção existe apenas na memória de alguém ou no histórico de um navegador.

## Quando usar
- Provisionar um sistema novo (banco, armazenamento, rede, plataforma de containers, DNS, IAM).
- Substituir recursos criados à mão no console por código (importando-os).
- Revisar código Terraform/OpenTofu/Pulumi, organização do state, plan/apply no CI ou escopo de IAM.
- Montar infraestrutura separada de dev/staging/produção.
- Adicionar estimativas de custo, tags ou detecção de drift.

**Não é para:** imagens da aplicação e compose (`containers-ambientes`); gestão de variáveis e segredos em runtime (`segredos-config`); analisar a fatura e reduzir gastos (`custos-cloud`); desenho de pipeline de CI além das etapas de infra (`github`); controles de rede e conformidade (`seguranca-conformidade`).

## Modos
- **build** — produz a estrutura de módulos/raízes, configuração de backend, fixação de provedores e versões, workflows de plan/apply no CI, padrão de tags, papéis IAM e um runbook
- **review** — audita um repositório de IaC existente ou uma conta de nuvem sem gestão por código; a saída segue o Review Report de `../diretor/references/contract.md`
- **plan** — como chefe de infraestrutura de um projeto novo; a saída segue o Department Plan do mesmo contrato

## Princípios centrais
1. **O código é a fonte da verdade.** Se não está no repositório, não existe; mudanças no console são drift e são revertidas ou importadas.
2. **Revise o plan, não só o código.** O plan mostra o que realmente vai mudar; pessoas o aprovam antes do apply.
3. **O state é dado crítico.** Pode conter segredos e liga o código aos recursos reais: guarde-o remoto, com lock, criptografado, com acesso restrito e com backup.
4. **Isole o raio de impacto.** States, credenciais e aprovações separados por ambiente e por componente.
5. **Módulos pequenos e componíveis.** Módulos representam um conceito de arquitetura, não um invólucro de um único recurso.
6. **Privilégio mínimo em todo lugar.** O pipeline, as pessoas e as cargas de trabalho recebem só as permissões de que precisam.

## Fluxo de trabalho (build)
1. Ler o Project Profile (provedor de nuvem, tamanho do time, ambientes, conformidade). Resultado: escolha de provedor e ferramenta (Terraform vs OpenTofu vs Pulumi) registrada em `docs/adr/`.
2. Preparar o state remoto: bucket ou equivalente com versionamento, criptografia e lock, criado uma vez (à mão ou por uma configuração mínima de bootstrap); o resto, por código. Resultado: `terraform init` usa o backend remoto.
3. Organizar o repositório (ver Regras: estrutura). Resultado: `envs/staging` e `envs/production` rodam plan sem erros, com backends diferentes.
4. Escrever módulos só para conceitos repetidos; o resto fica na configuração raiz. Resultado: nenhum módulo envolve um único recurso.
5. Adicionar bases de tags, nomenclatura e IAM. Resultado: todo recurso leva as tags obrigatórias.
6. Montar o CI: format, validate, lint, plan no PR com comentário, estimativa de custo; apply no merge na main atrás de aprovação do environment. Resultado: um PR mostra o plan e a variação de custo.
7. Adicionar detecção de drift agendada. Resultado: um job noturno reporta diferenças no plan.
8. Se já existem recursos, importá-los (ver Regras: importação) antes de alterar qualquer coisa. Resultado: `plan` não mostra mudanças após a importação.
9. Escrever `docs/infra.md` com como planejar localmente, como aplicar, procedimento de emergência (break-glass) e recuperação do state. Resultado: uma pessoa nova consegue seguir.
10. Rodar o Review checklist sobre a própria saída e reportar usando o resumo de build.

## Regras

### Escolha de ferramenta e versões
1. Escolha uma ferramenta por repositório. Terraform e OpenTofu compartilham a linguagem HCL e os conceitos de state remoto; escolha OpenTofu se a licença de código aberto importa, Terraform se o HCP Terraform for desejado, Pulumi se o time preferir uma linguagem de uso geral (TypeScript combina com esta stack). Registre a escolha em um ADR.
2. Sempre fixe a versão da ferramenta (`required_version`, ou um arquivo `.terraform-version` / `.opentofu-version`) e as versões dos provedores (`required_providers` com restrição `~>`), e versione o arquivo de lock `.terraform.lock.hcl`.
3. Sempre rode `fmt -check`, `validate` e um linter (`tflint`) no CI.

### State
4. Nunca mantenha o state local nem no git. Use um backend remoto com suporte a lock (S3 com locking, Azure Blob, Google Cloud Storage ou o serviço hospedado do fornecedor), como Terraform e OpenTofu documentam.
5. Ative versionamento e criptografia em repouso no bucket do state, bloqueie acesso público e permita acesso apenas ao papel do pipeline e a um grupo pequeno de administradores; registre as leituras em log.
6. Trate o state e os arquivos de plan salvos como segredos: podem conter valores secretos em texto puro mesmo quando as variáveis são marcadas como `sensitive`. `sensitive = true` apenas oculta a saída. Prefira valores efêmeros e argumentos write-only, ou mantenha os segredos fora do Terraform e referencie-os a partir de um gerenciador de segredos (ver `segredos-config`).
7. Nunca rode `terraform state rm`, `state mv` ou `force-unlock` em produção sem mostrar o comando e o motivo ao usuário e obter confirmação explícita; faça backup do state antes.
8. Use `-lock-timeout=5m` no CI para que execuções concorrentes esperem em vez de falhar.

### Estrutura, ambientes e módulos
9. Use configurações raiz separadas (pastas) por ambiente, cada uma com seu backend, state e credenciais: `envs/dev`, `envs/staging`, `envs/production`, chamando módulos compartilhados em `modules/`. A própria documentação da HashiCorp diz que workspaces de CLI compartilham backend e credenciais e, portanto, não isolam dev de produção; use workspaces só para cópias efêmeras do mesmo ambiente (por exemplo, previews).
10. Divida sistemas grandes em vários states por ciclo de vida e responsabilidade (rede, dados, plataforma, aplicação), compartilhando valores por outputs e `terraform_remote_state` ou data sources. Mantenha cada state abaixo de ~200 recursos para que os plans fiquem rápidos e o raio de impacto, pequeno.
11. Escreva um módulo somente quando ele reunir recursos em um conceito arquitetural (por exemplo, "postgres com backups, alarmes e subnet group"). Nunca envolva um único recurso. Mantenha a árvore rasa: componha módulos pequenos em vez de aninhar muito.
12. Dê a todo módulo `variables` tipadas com `description`, `validation` quando útil, e `outputs` com descrições; fixe as origens dos módulos em uma versão ou commit (`?ref=v1.4.0`), nunca em um branch móvel.
13. Nunca fixe IDs de conta, regiões ou CIDRs dentro de módulos; passe-os como parâmetro.
14. Use blocos `moved` ao renomear ou reestruturar, para que recursos não sejam destruídos e recriados.
15. Proteja recursos com estado: `lifecycle { prevent_destroy = true }` em bancos e buckets de produção, além de proteção contra exclusão e backups no nível do provedor.

### Fluxo de mudança
16. Nunca altere a produção pelo console, pela CLI ou por scripts avulsos. O acesso de emergência ao console existe, é auditado, e toda mudança manual é refletida no código ou revertida em até um dia útil.
17. Em todo PR, rode `plan` para cada ambiente afetado e publique o resumo como comentário. Salve o plan (`-out=tfplan`) e aplique exatamente esse plan; nunca refaça o plan entre a aprovação e o apply.
18. Aplique em staging automaticamente no merge; aplique em produção somente após aprovação manual usando um environment protegido (environment do GitHub Actions com revisores obrigatórios, restrito à `main`).
19. Mostre o plan e obtenha confirmação explícita do usuário antes de rodar `apply` ou `destroy` em qualquer coisa real, destacando cada linha de `destroy` ou `replace`. Isso vale também para o Claude agindo como agente.
20. Mantenha um apply por vez por state (lock mais um grupo de `concurrency` no CI).
21. Use `terraform plan -detailed-exitcode` no job de drift: saída 0 sem mudanças, 2 com mudanças, 1 erro. Alerte em 2, de preferência com `-refresh-only` para ver mudanças feitas fora do Terraform. Rode ao menos diariamente em produção.
22. Resolva o drift deliberadamente: importe ou codifique a mudança do console, ou reaplique para revertê-la. Nunca o ignore em silêncio.

### Importação de recursos existentes
23. Importe antes de editar. Escreva um bloco `import { to = ..., id = ... }` (Terraform 1.5+ e OpenTofu), opcionalmente gere o corpo do recurso com `plan -generate-config-out=generated.tf` (experimental; sempre revise e limpe a saída), e itere até o `plan` não mostrar mudanças.
24. Importe em ordem de dependência (rede, depois dados, depois computação) e faça commit a cada etapa. Nunca importe e refatore no mesmo PR.
25. Não importe recursos que devem ser recriados (VPCs padrão, restos de teste); apague-os após confirmação.

### Tags e nomenclatura
26. Aplique tags obrigatórias em todo recurso por default tags no nível do provedor quando houver suporte (`default_tags` do provedor AWS): `project`, `env`, `owner` (time ou alias de e-mail), `cost-center`, `managed-by=terraform`, mais `tenant` quando houver recursos por tenant. Mesmas chaves, em minúsculas, em todo lugar. Elas alimentam a alocação de custos em `custos-cloud`.
27. Nomeie recursos como `<project>-<env>-<component>` (por exemplo `clinic-prod-db`). Nunca coloque segredos ou dados pessoais em nomes ou tags.
28. Faça cumprir as tags no CI (regra do `tflint`, política de tags do Infracost ou OPA/Conftest) para que recursos sem tag reprovem o PR.

### IAM e identidades
29. Rode o CI contra a nuvem com federação OIDC e credenciais de curta duração, nunca com chaves de acesso de longa duração guardadas como secrets (ver `segredos-config`). Restrinja a política de confiança ao repositório e ao environment (`repo:ORG/REPO:environment:production`).
30. Use papéis separados para plan (somente leitura) e apply (escrita), e papéis separados por ambiente. O job de plan do PR não deve ter permissões de escrita.
31. Dê às cargas de trabalho papéis próprios com somente as ações e recursos de que precisam; nenhum `"Action": "*"` ou `"Resource": "*"` exceto onde o serviço exigir, justificado em comentário. Revise permissões não usadas periodicamente com o analisador de acesso da nuvem.
32. Exija MFA das pessoas, use SSO com credenciais temporárias e retire o uso de root/owner do dia a dia; as credenciais root ficam em um cofre com MFA e alertas.
33. Crie as permissões do papel de apply a partir do que o código precisa e restrinja após o primeiro mês estável; `AdministratorAccess` amplo para o pipeline só é aceitável temporariamente e registrado como risco.

### Custo nos PRs
34. Adicione o Infracost (ou equivalente) ao workflow de PR para que cada PR de infra comente a variação mensal de custo e violações de política de tags ou FinOps. O Infracost analisa o código localmente e não precisa de credenciais da nuvem. Consulte a documentação da versão instalada da CLI para os comandos exatos, pois eles mudaram entre versões.
35. Reprove ou exija aprovação extra quando o aumento mensal estimado superar um limite combinado com o usuário (sugestão padrão: 20% ou um valor fixo).

### Notas sobre Pulumi
36. Se usar Pulumi, aplique as mesmas regras: backend remoto (Pulumi Cloud ou armazenamento de objetos), uma stack por ambiente, `pulumi preview` no PR, `pulumi up` com aprovação, segredos criptografados pelo provedor de segredos da stack, policy packs para tags e IAM.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Toda a infraestrutura de produção está definida em código | Comparar o inventário da nuvem (console ou listagem por CLI) com o repositório; listar recursos sem gestão | high |
| 2 | O state é remoto, criptografado, versionado e com lock | Ler o bloco `backend`; verificar configurações do bucket | critical |
| 3 | Nenhum `.tfstate` ou `.tfvars` com segredos versionado | `git ls-files` filtrado por arquivos tfstate e tfvars; varredura de segredos | critical |
| 4 | Versões da ferramenta e dos provedores fixadas; arquivo de lock versionado | Ler `versions.tf`, `.terraform.lock.hcl` | medium |
| 5 | Ambientes têm states, backends e credenciais separados | Ler a estrutura do repositório e as configs de backend | high |
| 6 | Workspaces não são usados para separar dev de produção | `grep -r "terraform.workspace"` | medium |
| 7 | O plan roda em todo PR e é visível no PR | Ler workflow de CI | high |
| 8 | O apply em produção exige aprovação e aplica o plan revisado | Ler workflow de CI e proteção do environment | critical |
| 9 | O CI autentica com OIDC; sem chaves de nuvem de longa duração nos secrets do CI | Ler `permissions: id-token` do workflow; listar os nomes dos secrets do repositório | high |
| 10 | A política de confiança OIDC restringe repositório, branch ou environment | Ler a condição `sub` da trust policy do IAM | high |
| 11 | O papel de plan é somente leitura e separado do papel de apply | Ler papéis IAM | medium |
| 12 | Sem IAM com curinga (`*` em ação e recurso) fora de casos justificados | `grep -rn '"\*"'` no código de IAM; analisador de acesso | high |
| 13 | Tags obrigatórias aplicadas por default tags e exigidas no CI | Ler bloco do provedor, regras de lint | medium |
| 14 | Módulos versionados, tipados e que não sejam invólucros de um recurso | Ler `modules/` e origens dos módulos | low |
| 15 | Recursos com estado têm `prevent_destroy`, proteção contra exclusão e backups | Ler recursos de banco e bucket | high |
| 16 | Existe detecção de drift agendada que alerta alguém | Ler workflow agendado | medium |
| 17 | Mudanças no console são raras, auditadas e refletidas no código | Verificar no log de auditoria da nuvem eventos de escrita no console por pessoas | medium |
| 18 | A estimativa de custo (Infracost) roda nos PRs | Ler workflow | low |
| 19 | Segredos não estão no código, nos defaults de variáveis nem nos artefatos de plan | Varredura de segredos; ler `variables.tf`; verificar retenção de artefatos `tfplan` no CI | critical |
| 20 | `docs/infra.md` cobre plan local, break-glass e recuperação do state | Ler o documento | low |
| 21 | Backup/restauração do state foi testado | Perguntar ao responsável; procurar evidência no runbook | medium |
| 22 | A conta root tem MFA e não é usada no dia a dia | Relatório de credenciais da nuvem | high |

## Plano: o que este departamento entrega
**Fundação:** decisão de ferramenta (ADR), state remoto com lock e criptografia, estrutura do repositório com raízes `staging` e `production`, padrão de tags e nomenclatura, papel OIDC para o CI com separação plan/apply, plan no PR e apply com aprovação no CI, `docs/infra.md`.
**MVP:** módulos para as peças repetidas (banco, serviço, bucket, DNS), papéis IAM por carga de trabalho, backups e `prevent_destroy` nos dados, Infracost nos PRs, importação de tudo que foi criado à mão.
**Crescimento:** detecção de drift agendada com alertas, policy-as-code (tags, buckets públicos, curingas de IAM), stacks de preview efêmeras, estrutura multi-conta (uma conta por ambiente), ensaio de recuperação de desastre a partir do código, registry de módulos ou repositório de módulos versionado.

Decisões que o usuário normalmente precisa tomar:
1. Terraform vs OpenTofu vs Pulumi — recomendação: OpenTofu ou Terraform para um time pequeno (maior ecossistema de módulos); Pulumi só se o time preferir fortemente TypeScript para infra.
2. Uma conta de nuvem vs uma por ambiente — recomendação: contas ou projetos separados para produção desde o início, se for barato, pois dão isolamento real.
3. Serviço gerenciado de state vs backend em bucket — recomendação: backend em bucket com lock, a opção mais barata que cumpre as regras.
4. Política de aprovação do apply: quem aprova produção — recomendação: um revisor nomeado diferente do autor do PR.

Dependências: `containers-ambientes` (imagem e requisitos de runtime), `segredos-config` (cofre de segredos e OIDC), `github` (executor do pipeline), `seguranca-conformidade` (rede, criptografia, logs de auditoria, backups), `custos-cloud` (tags, orçamentos).

## Antipadrões
- Clicar no console "só desta vez" — faça a mudança em código, ou reflita-a no código em até um dia.
- State local no notebook — state remoto com lock.
- Um state gigante para tudo — divida por ciclo de vida e responsabilidade.
- Workspaces como isolamento entre dev e produção — raízes, backends e credenciais separados.
- Módulos que envolvem um recurso, ou aninhados em cinco níveis — módulos rasos e componíveis.
- `apply` rodado do notebook com chaves de admin — pipeline com OIDC e aprovação.
- `AWS_ACCESS_KEY_ID` de longa duração nos secrets do CI — assumir papel via OIDC.
- Marcar uma variável como `sensitive` e achar que o state está seguro — ela ainda vai para o state; proteja o state ou evite o segredo.
- Refazer o plan depois da aprovação — aplique o plan salvo e revisado.
- Ignorar o drift porque "está funcionando" — detecte, depois importe ou reverta.

## Passagens de bastão
- `containers-ambientes`: recebe nome da imagem, portas, caminho de saúde e necessidades de recursos; fornece plataforma de runtime, registry e detalhes de rede.
- `segredos-config`: fornece o OIDC e os recursos do cofre de segredos; recebe os nomes de segredos e parâmetros de que as cargas de trabalho precisam.
- `github`: recebe as etapas de plan/apply e os portões de aprovação.
- `seguranca-conformidade`: recebe as decisões de IAM, criptografia e logs de auditoria.
- `custos-cloud`: recebe o esquema de tags, orçamentos e limites de estimativa.

## Fontes
- [Terraform: Remote state](https://developer.hashicorp.com/terraform/language/state/remote) — backends remotos, lock, decomposição por outputs compartilhados.
- [OpenTofu: Remote state](https://opentofu.org/docs/language/state/remote/) — mesmos conceitos para o OpenTofu.
- [Terraform: Workspaces (CLI)](https://developer.hashicorp.com/terraform/cli/workspaces) — backend e credenciais compartilhados; raízes separadas por ambiente recomendadas.
- [Terraform: Develop modules](https://developer.hashicorp.com/terraform/language/modules/develop) — quando escrever módulos, composição rasa.
- [HCP Terraform recommended practices](https://developer.hashicorp.com/terraform/cloud-docs/recommended-practices) — controle de versão e ausência de mudanças manuais como fundamentos.
- [Terraform: Import](https://developer.hashicorp.com/terraform/language/import) — blocos import e geração de configuração.
- [Terraform: plan command](https://developer.hashicorp.com/terraform/cli/commands/plan) — `-detailed-exitcode`, `-refresh-only`, `-out`, `-lock-timeout`, `-generate-config-out`.
- [Terraform: Manage sensitive data](https://developer.hashicorp.com/terraform/language/manage-sensitive-data) — segredos no state, limites do `sensitive`, valores efêmeros.
- [Terraform tutorial: GitHub Actions](https://developer.hashicorp.com/terraform/tutorials/automation/github-actions) — plan no PR com comentário, apply no merge.
- [GitHub: Manage environments](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments) — revisores obrigatórios, restrições de branch, secrets de environment.
- [GitHub: OIDC in AWS](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws) — `id-token: write`, condições de confiança em `sub` e `aud`.
- [AWS Well-Architected SEC02-BP05](https://docs.aws.amazon.com/wellarchitected/latest/framework/sec_identities_audit.html) — credenciais temporárias, revisões de privilégio mínimo, rotação.
- [Infracost docs](https://www.infracost.io/docs/) — estimativas de custo em PRs, análise local, políticas de tags.
